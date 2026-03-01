const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const session = require('express-session');
const bcrypt = require('bcrypt');

const app = express();
const PORT = 3000;
const USERS_FILE = path.join(__dirname, 'users.json');
const STATE_FILE = path.join(__dirname, 'userstates.json');

// persistent files are ignored by git

app.use(bodyParser.json());
app.use(session({
  secret: 'replace-with-a-secure-secret',
  resave: false,
  saveUninitialized: false,
}));

// simple middleware
app.use(bodyParser.json());

// serve static frontend files
app.use(express.static(path.join(__dirname)));

// middleware to require login for APIs
function requireLogin(req, res, next) {
  if (req.session && req.session.user) {
    next();
  } else {
    res.status(401).json({ error: 'not logged in' });
  }
}

// authentication endpoints
app.post('/signup', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'missing fields' });
  const data = readUsers();
  if (data.users[username]) return res.status(400).json({ error: 'user exists' });
  const hash = await bcrypt.hash(password, 10);
  data.users[username] = { passwordHash: hash };
  writeUsers(data);
  req.session.user = username;
  res.json({ ok: true });
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'missing fields' });
  const data = readUsers();
  const user = data.users[username];
  if (!user) return res.status(401).json({ error: 'invalid credentials' });
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) return res.status(401).json({ error: 'invalid credentials' });
  req.session.user = username;
  res.json({ ok: true });
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

app.get('/me', (req, res) => {
  if (req.session && req.session.user) {
    res.json({ username: req.session.user });
  } else {
    res.json({ username: null });
  }
});

// helper to read/write state
// load all user credentials
function readUsers() {
  try {
    if (fs.existsSync(USERS_FILE)) {
      return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('failed to read users', e);
  }
  return { users: {} };
}

function writeUsers(obj) {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(obj, null, 2));
  } catch (e) {
    console.error('failed to write users', e);
  }
}

// state is stored per username
function readState(username) {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, 'utf8');
      const all = JSON.parse(raw);
      return all[username] || {};
    }
  } catch (e) {
    console.error('failed to read state', e);
  }
  return {};
}

function writeState(username, obj) {
  try {
    let all = {};
    if (fs.existsSync(STATE_FILE)) {
      all = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    }
    all[username] = obj;
    fs.writeFileSync(STATE_FILE, JSON.stringify(all, null, 2));
  } catch (e) {
    console.error('failed to write state', e);
  }
}

app.get('/state', requireLogin, (req, res) => {
  const state = readState(req.session.user);
  res.json(state);
});

app.post('/state', requireLogin, (req, res) => {
  const newState = req.body || {};
  writeState(req.session.user, newState);
  res.json({ok:true});
});

app.listen(PORT, () => {
  console.log(`server listening on http://localhost:${PORT}`);
});
