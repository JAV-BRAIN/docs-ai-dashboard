// ─── i18n ────────────────────────────────────────────────────
const translations = {
  en: {
    navScan:         'Scan',
    logout:          'Log out',
    scanTitle:       'Scan a document',
    scanSub:         'Upload a .txt, .md or .docx file and get an AI summary.',
    modelLabel:      'Model',
    documentLabel:   'Document',
    summarizeBtn:    'Summarize',
    summarizingBtn:  'Summarizing…',
    summaryTitle:    'Summary',
    chatTitle:       'Ask about this document',
    chatHint:        'Scan a document first, then ask me anything about it.',
    chatPlaceholder: 'Ask a question about the document…',
    sendBtn:         'Send',
    chooseFile:      'Please choose a document to scan.',
    serverError:     'Could not reach the server. Please try again.',
    thinkingMsg:     'Thinking…',
    somethingWrong:  'Something went wrong. Please try again.',
  },
  es: {
    navScan:         'Escanear',
    logout:          'Salir',
    scanTitle:       'Escanear un documento',
    scanSub:         'Subí un .txt, .md o .docx y obtené un resumen con IA.',
    modelLabel:      'Modelo',
    documentLabel:   'Documento',
    summarizeBtn:    'Resumir',
    summarizingBtn:  'Resumiendo…',
    summaryTitle:    'Resumen',
    chatTitle:       'Preguntá sobre este documento',
    chatHint:        'Primero escaneá un documento y luego haceme preguntas sobre él.',
    chatPlaceholder: 'Hacé una pregunta sobre el documento…',
    sendBtn:         'Enviar',
    chooseFile:      'Por favor elegí un documento para escanear.',
    serverError:     'No se pudo conectar al servidor. Intentá de nuevo.',
    thinkingMsg:     'Pensando…',
    somethingWrong:  'Algo salió mal. Intentá de nuevo.',
  },
};

let lang = localStorage.getItem('docai-lang') || 'en';

function t(key) {
  return translations[lang][key] ?? translations.en[key] ?? key;
}

function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.documentElement.lang = lang;
}

// ─── DOM refs ─────────────────────────────────────────────────
const userEmail    = document.getElementById('user-email');
const logoutBtn    = document.getElementById('logout');
const langToggle   = document.getElementById('lang-toggle');

const scanForm     = document.getElementById('scan-form');
const modelSelect  = document.getElementById('model');
const fileInput    = document.getElementById('document');
const scanError    = document.getElementById('scan-error');
const scanSubmit   = document.getElementById('scan-submit');
const scanResult   = document.getElementById('scan-result');
const scanMeta     = document.getElementById('scan-meta');
const summaryText  = document.getElementById('summary-text');

const chatMessages = document.getElementById('chat-messages');
const chatForm     = document.getElementById('chat-form');
const chatInput    = document.getElementById('chat-input');
const chatSubmit   = document.getElementById('chat-submit');

// ─── State ───────────────────────────────────────────────────
let documentText = '';
let chatHistory  = [];
let chatModel    = '';

// ─── Language toggle ─────────────────────────────────────────
langToggle.textContent = lang === 'en' ? 'ES' : 'EN';

langToggle.addEventListener('click', () => {
  lang = lang === 'en' ? 'es' : 'en';
  localStorage.setItem('docai-lang', lang);
  langToggle.textContent = lang === 'en' ? 'ES' : 'EN';
  applyTranslations();
});

// ─── Auth ────────────────────────────────────────────────────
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

// ─── Models ──────────────────────────────────────────────────
async function loadModels() {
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
  } catch { /* endpoint unreachable — select stays empty */ }
}

// ─── Scan ────────────────────────────────────────────────────
function showScanError(msg) {
  scanError.textContent = msg;
  scanError.classList.add('visible');
}

function clearScanError() {
  scanError.textContent = '';
  scanError.classList.remove('visible');
}

scanForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearScanError();

  const file = fileInput.files[0];
  if (!file) { showScanError(t('chooseFile')); return; }

  const formData = new FormData();
  formData.append('document', file);
  formData.append('model', modelSelect.value);

  scanSubmit.disabled = true;
  scanSubmit.textContent = t('summarizingBtn');
  scanResult.hidden = true;

  try {
    const res = await fetch('/api/scan', { method: 'POST', body: formData });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      showScanError(data.error || t('somethingWrong'));
      return;
    }

    summaryText.textContent = data.summary;
    scanMeta.textContent = `${data.filename} · ${data.model} · ${data.charCount.toLocaleString()} chars`;
    scanResult.hidden = false;

    documentText = data.documentText ?? '';
    chatModel    = data.model;
    chatHistory  = [];
    clearChatMessages();
    enableChat();
  } catch {
    showScanError(t('serverError'));
  } finally {
    scanSubmit.disabled = false;
    scanSubmit.textContent = t('summarizeBtn');
  }
});

// ─── Chat ────────────────────────────────────────────────────
function enableChat() {
  chatInput.disabled  = false;
  chatSubmit.disabled = false;
  chatInput.placeholder = t('chatPlaceholder');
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
  bubble.textContent = t('thinkingMsg');
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return bubble;
}

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const question = chatInput.value.trim();
  if (!question || !documentText) return;

  chatInput.value = '';
  chatInput.disabled  = true;
  chatSubmit.disabled = true;

  appendBubble('user', question);
  chatHistory.push({ role: 'user', content: question });

  const loadingBubble = appendLoadingBubble();

  try {
    const res = await fetch('/api/chat/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ documentText, messages: chatHistory, model: chatModel }),
    });

    const data = await res.json().catch(() => ({}));
    loadingBubble.remove();

    if (!res.ok) {
      const errBubble = appendBubble('assistant', data.error || t('somethingWrong'));
      errBubble.style.color = 'var(--danger)';
      chatHistory.pop();
      return;
    }

    appendBubble('assistant', data.answer);
    chatHistory.push({ role: 'assistant', content: data.answer });
  } catch {
    loadingBubble.remove();
    const errBubble = appendBubble('assistant', t('serverError'));
    errBubble.style.color = 'var(--danger)';
    chatHistory.pop();
  } finally {
    chatInput.disabled  = false;
    chatSubmit.disabled = false;
    chatInput.focus();
  }
});

// ─── Init ────────────────────────────────────────────────────
applyTranslations();
loadUser();
loadModels();
