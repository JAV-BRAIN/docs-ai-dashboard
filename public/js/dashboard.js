// ---------- DOM refs ----------
const userEmail = document.getElementById('user-email');
const logoutBtn = document.getElementById('logout');

const navScan = document.getElementById('nav-scan');
const emptyState = document.getElementById('empty-state');
const workspace = document.getElementById('workspace');

const scanForm = document.getElementById('scan-form');
const modelSelect = document.getElementById('model');
const fileInput = document.getElementById('document');
const scanError = document.getElementById('scan-error');
const scanSubmit = document.getElementById('scan-submit');
const scanResult = document.getElementById('scan-result');
const scanMeta = document.getElementById('scan-meta');
const summaryText = document.getElementById('summary-text');

const chatPanel = document.getElementById('chat-panel');
const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatSubmit = document.getElementById('chat-submit');

// ---------- State ----------
let modelsLoaded = false;
let documentText = '';         // full extracted text from the last scan
let chatHistory = [];          // { role, content }[]
let chatModel = '';

// ---------- Auth ----------
async function loadUser() {
  try {
    const res = await fetch('/api/auth/me');
    if (!res.ok) { window.location.href = '/'; return; }
    const { user } = await res.json();
    userEmail.textContent = user.email;
  } catch {
    window.location.href = '/';
  }
}

logoutBtn.addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' });
  window.location.href = '/';
});

// ---------- Scan ----------
async function loadModels() {
  if (modelsLoaded) return;
  try {
    const res = await fetch('/api/scan/models');
    if (!res.ok) return;
    const { models, default: def } = await res.json();
    modelSelect.innerHTML = '';
    for (const model of models) {
      const opt = document.createElement('option');
      opt.value = model;
      opt.textContent = model;
      if (model === def) opt.selected = true;
      modelSelect.appendChild(opt);
    }
    modelsLoaded = true;
  } catch { /* leave empty; submit will surface the error */ }
}

function showScanError(msg) {
  scanError.textContent = msg;
  scanError.classList.add('visible');
}

function clearScanError() {
  scanError.textContent = '';
  scanError.classList.remove('visible');
}

navScan.addEventListener('click', () => {
  emptyState.hidden = true;
  workspace.hidden = false;
  navScan.classList.add('active');
  loadModels();
});

scanForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearScanError();

  const file = fileInput.files[0];
  if (!file) { showScanError('Please choose a document to scan.'); return; }

  const formData = new FormData();
  formData.append('document', file);
  formData.append('model', modelSelect.value);

  scanSubmit.disabled = true;
  scanSubmit.textContent = 'Summarizing…';
  scanResult.hidden = true;

  try {
    const res = await fetch('/api/scan', { method: 'POST', body: formData });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      showScanError(data.error || 'Something went wrong. Please try again.');
      return;
    }

    summaryText.textContent = data.summary;
    scanMeta.textContent =
      `${data.filename} · ${data.model} · ${data.charCount.toLocaleString()} chars`;
    scanResult.hidden = false;

    // Activate chat with the extracted document text
    documentText = data.documentText ?? '';
    chatModel = data.model;
    chatHistory = [];
    clearChatMessages();
    enableChat();
  } catch {
    showScanError('Could not reach the server. Please try again.');
  } finally {
    scanSubmit.disabled = false;
    scanSubmit.textContent = 'Summarize';
  }
});

// ---------- Chat ----------
function enableChat() {
  chatInput.disabled = false;
  chatSubmit.disabled = false;
  chatInput.placeholder = 'Ask a question about the document…';
  chatInput.focus();
}

function clearChatMessages() {
  chatMessages.innerHTML = '';
}

function appendBubble(role, content) {
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${role}`;
  bubble.textContent = content;
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return bubble;
}

function appendLoadingBubble() {
  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble assistant loading';
  bubble.textContent = 'Thinking…';
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return bubble;
}

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const question = chatInput.value.trim();
  if (!question || !documentText) return;

  chatInput.value = '';
  chatInput.disabled = true;
  chatSubmit.disabled = true;

  appendBubble('user', question);
  chatHistory.push({ role: 'user', content: question });

  const loadingBubble = appendLoadingBubble();

  try {
    const res = await fetch('/api/chat/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        documentText,
        messages: chatHistory,
        model: chatModel
      })
    });

    const data = await res.json().catch(() => ({}));

    loadingBubble.remove();

    if (!res.ok) {
      const errorBubble = appendBubble('assistant', data.error || 'Something went wrong.');
      errorBubble.style.color = 'var(--danger)';
      // Remove the last user message from history so they can retry
      chatHistory.pop();
      return;
    }

    appendBubble('assistant', data.answer);
    chatHistory.push({ role: 'assistant', content: data.answer });
  } catch {
    loadingBubble.remove();
    const errorBubble = appendBubble('assistant', 'Could not reach the server. Please try again.');
    errorBubble.style.color = 'var(--danger)';
    chatHistory.pop();
  } finally {
    chatInput.disabled = false;
    chatSubmit.disabled = false;
    chatInput.focus();
  }
});

// ---------- Init ----------
loadUser();
