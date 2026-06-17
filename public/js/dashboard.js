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
