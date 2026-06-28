const translations = {
  en: {
    welcomeTitle: 'Welcome back',
    welcomeSub:   'Sign in to your account',
    emailLabel:   'Email',
    passwordLabel: 'Password',
    signInBtn:    'Sign in',
    networkError: 'Network error. Please try again.',
  },
  es: {
    welcomeTitle: 'Bienvenido',
    welcomeSub:   'Iniciá sesión en tu cuenta',
    emailLabel:   'Email',
    passwordLabel: 'Contraseña',
    signInBtn:    'Iniciar sesión',
    networkError: 'Error de red. Intentá de nuevo.',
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
  document.documentElement.lang = lang;
}

const langToggle = document.getElementById('lang-toggle');
langToggle.textContent = lang === 'en' ? 'ES' : 'EN';

langToggle.addEventListener('click', () => {
  lang = lang === 'en' ? 'es' : 'en';
  localStorage.setItem('docai-lang', lang);
  langToggle.textContent = lang === 'en' ? 'ES' : 'EN';
  applyTranslations();
});

const form      = document.getElementById('login-form');
const errorBox  = document.getElementById('error');
const submitBtn = document.getElementById('submit');

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.add('visible');
}

function clearError() {
  errorBox.textContent = '';
  errorBox.classList.remove('visible');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearError();
  submitBtn.disabled = true;

  const email    = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      showError(data.error ?? 'Login failed');
      return;
    }

    window.location.href = '/dashboard';
  } catch {
    showError(t('networkError'));
  } finally {
    submitBtn.disabled = false;
  }
});

applyTranslations();
