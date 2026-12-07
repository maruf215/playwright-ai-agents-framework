/**
 * Demo Bank — a tiny, self-contained app used as the system under test.
 * All data is synthetic. State is in memory and scoped per login session,
 * so parallel tests (and browsers) never interfere with each other.
 */
const express = require('express');
const crypto = require('crypto');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;

// ---- Synthetic seed data -------------------------------------------------
const USERS = {
  alice: {
    username: 'alice',
    password: 'Password123!',
    fullName: 'Alice Example',
    accounts: [
      { id: 'acc-1001', name: 'Everyday Checking', type: 'Checking', number: '1000200031234', balance: 2500.0 },
      { id: 'acc-1002', name: 'Rainy Day Savings', type: 'Savings', number: '1000200045678', balance: 10000.0 },
    ],
  },
  bob: {
    username: 'bob',
    password: 'Password456!',
    fullName: 'Bob Sample',
    accounts: [
      { id: 'acc-2001', name: 'Main Checking', type: 'Checking', number: '2000300014321', balance: 150.75 },
      { id: 'acc-2002', name: 'Holiday Savings', type: 'Savings', number: '2000300028765', balance: 800.0 },
    ],
  },
};

/** sid -> { username, accounts, transactions } */
const sessions = new Map();

const mask = (number) => `****${number.slice(-4)}`;
const publicAccount = (a) => ({ id: a.id, name: a.name, type: a.type, maskedNumber: mask(a.number), balance: a.balance });

function parseCookies(header = '') {
  return Object.fromEntries(
    header.split(';').map((c) => c.trim()).filter(Boolean).map((c) => {
      const i = c.indexOf('=');
      return [c.slice(0, i), decodeURIComponent(c.slice(i + 1))];
    })
  );
}

const app = express();
app.use(express.json());

app.use((req, _res, next) => {
  const sid = parseCookies(req.headers.cookie).sid;
  req.sid = sid;
  req.session = sid ? sessions.get(sid) : undefined;
  next();
});

function requireAuth(req, res, next) {
  if (!req.session) return res.status(401).json({ error: 'Not authenticated' });
  next();
}

// ---- Page routes ----------------------------------------------------------
const PUBLIC = path.join(__dirname, 'public');
const protectedPages = { '/dashboard': 'dashboard.html', '/account': 'account.html', '/transfer': 'transfer.html' };

app.get('/', (req, res) => res.redirect(req.session ? '/dashboard' : '/login'));
app.get('/login', (req, res) => (req.session ? res.redirect('/dashboard') : res.sendFile(path.join(PUBLIC, 'login.html'))));
for (const [route, file] of Object.entries(protectedPages)) {
  app.get(route, (req, res) => (req.session ? res.sendFile(path.join(PUBLIC, file)) : res.redirect('/login')));
}
app.use('/static', express.static(PUBLIC));

// ---- API ------------------------------------------------------------------
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.post('/api/login', (req, res) => {
  const { username = '', password = '' } = req.body || {};
  if (!username.trim() || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }
  const user = USERS[username.trim().toLowerCase()];
  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }
  const sid = crypto.randomBytes(16).toString('hex');
  sessions.set(sid, {
    username: user.username,
    fullName: user.fullName,
    accounts: user.accounts.map((a) => ({ ...a })),
    transactions: [],
  });
  res.setHeader('Set-Cookie', `sid=${sid}; HttpOnly; Path=/; SameSite=Lax`);
  res.json({ ok: true });
});

app.post('/api/logout', (req, res) => {
  if (req.sid) sessions.delete(req.sid);
  res.setHeader('Set-Cookie', 'sid=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');
  res.json({ ok: true });
});

app.get('/api/me', requireAuth, (req, res) => {
  res.json({ username: req.session.username, fullName: req.session.fullName });
});

app.get('/api/accounts', requireAuth, (req, res) => {
  res.json(req.session.accounts.map(publicAccount));
});

app.get('/api/accounts/:id', requireAuth, (req, res) => {
  const account = req.session.accounts.find((a) => a.id === req.params.id);
  if (!account) return res.status(404).json({ error: 'Account not found.' });
  const transactions = req.session.transactions.filter((t) => t.accountId === account.id);
  res.json({ ...publicAccount(account), transactions });
});

app.post('/api/transfers', requireAuth, (req, res) => {
  const { fromAccountId, toAccountId, amount, memo = '' } = req.body || {};
  const errors = {};
  const accounts = req.session.accounts;
  const from = accounts.find((a) => a.id === fromAccountId);
  const to = accounts.find((a) => a.id === toAccountId);
  const value = Number(amount);

  if (!from) errors.fromAccountId = 'Select an account to transfer from.';
  if (!to) errors.toAccountId = 'Select an account to transfer to.';
  if (from && to && from.id === to.id) errors.toAccountId = 'You cannot transfer to the same account.';
  if (amount === undefined || amount === null || String(amount).trim() === '' || Number.isNaN(value)) {
    errors.amount = 'Enter a valid amount.';
  } else if (value <= 0) {
    errors.amount = 'Amount must be greater than 0.';
  } else if (!/^\d+(\.\d{1,2})?$/.test(String(amount).trim())) {
    errors.amount = 'Amount can have at most 2 decimal places.';
  } else if (from && value > from.balance) {
    errors.amount = 'Insufficient funds.';
  }
  if (Object.keys(errors).length) return res.status(422).json({ errors });

  const cents = Math.round(value * 100);
  from.balance = (Math.round(from.balance * 100) - cents) / 100;
  to.balance = (Math.round(to.balance * 100) + cents) / 100;
  const reference = `TRF-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const date = new Date().toISOString();
  req.session.transactions.unshift(
    { reference, accountId: from.id, date, description: memo || `Transfer to ${mask(to.number)}`, amount: -value },
    { reference, accountId: to.id, date, description: memo || `Transfer from ${mask(from.number)}`, amount: value }
  );
  res.status(201).json({ reference, amount: value, from: publicAccount(from), to: publicAccount(to) });
});

app.listen(PORT, () => console.log(`Demo Bank running at http://localhost:${PORT}`));
