const userEmail = document.getElementById('user-email');
const logoutBtn = document.getElementById('logout');

const navScan = document.getElementById('nav-scan');
const emptyState = document.getElementById('empty-state');
const scanPanel = document.getElementById('scan-panel');
const scanForm = document.getElementById('scan-form');
const modelSelect = document.getElementById('model');
const fileInput = document.getElementById('document');
const scanError = document.getElementById('scan-error');
const scanSubmit = document.getElementById('scan-submit');
const scanResult = document.getElementById('scan-result');
const scanMeta = document.getElementById('scan-meta');
const summaryText = document.getElementById('summary-text');

// ---------- Chat ----------
let currentDocumentText = null;
const messages = [];
const chatPanel = document.getElementById('chat-panel');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');
const sendBtn = document.getElementById('send-btn');

// Load the current user. If the session is invalid, go back to login.
async function loadUser() {
  try {
    const res = await fetch('/api/auth/me');
    if (!res.ok) {
      window.location.href = '/';
      return;
    }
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
let modelsLoaded = false;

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
  } catch {
    // Leave the select empty; the submit will surface a clear error.
  }
}

function showError(message) {
  scanError.textContent = message;
  scanError.classList.add('visible');
}

function clearError() {
  scanError.textContent = '';
  scanError.classList.remove('visible');
}

navScan.addEventListener('click', () => {
  emptyState.hidden = true;
  scanPanel.hidden = false;
  navScan.classList.add('active');
  loadModels();
});

scanForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearError();

  const file = fileInput.files[0];
  if (!file) {
    showError('Please choose a document to scan.');
    return;
  }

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
      showError(data.error || 'Something went wrong. Please try again.');
      return;
    }

    summaryText.textContent = data.summary;
    scanMeta.textContent = `${data.filename} · ${data.model} · ${data.charCount.toLocaleString()} chars`;
    scanResult.hidden = false;

    // Enable grounded chat on the freshly scanned document.
    currentDocumentText = data.text;
    messages.length = 0;
    chatMessages.innerHTML = '';
    chatPanel.hidden = false;
  } catch {
    showError('Could not reach the server. Please try again.');
  } finally {
    scanSubmit.disabled = false;
    scanSubmit.textContent = 'Summarize';
  }
});

function appendMessage(role, content) {
  const div = document.createElement('div');
  div.className = `chat-message ${role}`;
  div.textContent = content;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return div;
}

function appendTypingIndicator() {
  const div = document.createElement('div');
  div.className = 'chat-message assistant typing-indicator';
  div.innerHTML = '<span></span><span></span><span></span>';
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return div;
}

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentDocumentText) {
    showError('Please scan a document first before chatting.');
    return;
  }
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = '';
  sendBtn.disabled = true;
  messages.push({ role: 'user', content: text });
  appendMessage('user', text);
  const thinking = appendTypingIndicator();
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ documentText: currentDocumentText, messages, model: 'gpt-4o' })
    });
    if (!res.ok) throw new Error('Request failed');
    const { reply } = await res.json();
    thinking.className = 'chat-message assistant';
    thinking.textContent = reply;
    messages.push({ role: 'assistant', content: reply });
  } catch {
    thinking.className = 'chat-message error';
    thinking.textContent = 'Error connecting to AI. Please try again.';
    messages.pop();
  } finally {
    sendBtn.disabled = false;
    chatInput.focus();
  }
});

chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    chatForm.requestSubmit();
  }
});

loadUser();
