// Shared helpers for the Demo Bank pages.
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const formatMoney = (n) => currency.format(n);

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    ...options,
  });
  if (res.status === 401) {
    window.location.href = '/login';
    throw new Error('Not authenticated');
  }
  const body = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, body };
}

async function initHeader() {
  const { body } = await api('/api/me');
  const el = document.querySelector('[data-testid="user-name"]');
  if (el) el.textContent = body.fullName;
  const logout = document.querySelector('[data-testid="logout-button"]');
  if (logout) {
    logout.addEventListener('click', async () => {
      await api('/api/logout', { method: 'POST' });
      window.location.href = '/login?loggedOut=1';
    });
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
