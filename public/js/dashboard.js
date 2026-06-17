const userEmail = document.getElementById('user-email');
const logoutBtn = document.getElementById('logout');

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

loadUser();

// --- Chat ---
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');
const sendBtn = document.getElementById('send-btn');

const messages = [];

function appendMessage(role, content) {
  const div = document.createElement('div');
  div.className = `message ${role}`;
  div.textContent = content;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return div;
}

function appendTypingIndicator() {
  const div = document.createElement('div');
  div.className = 'message assistant typing-indicator';
  div.innerHTML = '<span></span><span></span><span></span>';
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return div;
}

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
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
      body: JSON.stringify({ messages }),
    });

    if (!res.ok) throw new Error('Request failed');
    const { reply } = await res.json();

    thinking.className = 'message assistant';
    thinking.textContent = reply;
    messages.push({ role: 'assistant', content: reply });
  } catch {
    thinking.className = 'message error';
    thinking.innerHTML = '';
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
