// Likeness: a private, self-hosted avatar & sticker server.
// Zero npm dependencies. Requires Node.js >= 22.13 (built-in node:sqlite).
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { renderAvatar, sanitizeAvatar, randomAvatar, STICKERS } from './shared/avatar.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '0.0.0.0';
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT, 'data'));
const COOKIE_SECURE = process.env.COOKIE_SECURE || 'auto'; // 'true' | 'false' | 'auto'
const TRUST_PROXY = process.env.TRUST_PROXY === 'true';
const SESSION_DAYS = Number(process.env.SESSION_DAYS || 30);
const COOKIE = 'lk_session';

fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'likeness.db'));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    display_name TEXT NOT NULL,
    pass_hash TEXT NOT NULL,
    is_admin INTEGER NOT NULL DEFAULT 0,
    avatar TEXT NOT NULL,
    share_enabled INTEGER NOT NULL DEFAULT 0,
    share_token TEXT NOT NULL UNIQUE,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS renders (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    png BLOB NOT NULL,
    PRIMARY KEY (user_id, name)
  );
  CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
`);

const q = {
  userCount: db.prepare('SELECT COUNT(*) AS n FROM users'),
  userById: db.prepare('SELECT * FROM users WHERE id = ?'),
  userByName: db.prepare('SELECT * FROM users WHERE username = ?'),
  userByShare: db.prepare('SELECT * FROM users WHERE share_token = ? AND share_enabled = 1'),
  insertUser: db.prepare('INSERT INTO users (username, display_name, pass_hash, is_admin, avatar, share_token, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'),
  team: db.prepare('SELECT id, username, display_name, avatar FROM users ORDER BY display_name COLLATE NOCASE'),
  adminList: db.prepare('SELECT id, username, display_name, is_admin, share_enabled, created_at FROM users ORDER BY created_at'),
  adminCount: db.prepare('SELECT COUNT(*) AS n FROM users WHERE is_admin = 1'),
  setAvatar: db.prepare('UPDATE users SET avatar = ? WHERE id = ?'),
  setName: db.prepare('UPDATE users SET display_name = ? WHERE id = ?'),
  setPass: db.prepare('UPDATE users SET pass_hash = ? WHERE id = ?'),
  setAdmin: db.prepare('UPDATE users SET is_admin = ? WHERE id = ?'),
  setShare: db.prepare('UPDATE users SET share_enabled = ? WHERE id = ?'),
  setShareToken: db.prepare('UPDATE users SET share_token = ? WHERE id = ?'),
  deleteUser: db.prepare('DELETE FROM users WHERE id = ?'),
  insertSession: db.prepare('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)'),
  session: db.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ? AND s.expires_at > ?'),
  deleteSession: db.prepare('DELETE FROM sessions WHERE id = ?'),
  deleteUserSessions: db.prepare('DELETE FROM sessions WHERE user_id = ?'),
  deleteOtherSessions: db.prepare('DELETE FROM sessions WHERE user_id = ? AND id != ?'),
  purgeSessions: db.prepare('DELETE FROM sessions WHERE expires_at <= ?'),
  putRender: db.prepare('INSERT OR REPLACE INTO renders (user_id, name, png) VALUES (?, ?, ?)'),
  getRender: db.prepare('SELECT png FROM renders WHERE user_id = ? AND name = ?'),
  clearRenders: db.prepare('DELETE FROM renders WHERE user_id = ?'),
  getSetting: db.prepare('SELECT value FROM settings WHERE key = ?'),
  putSetting: db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)'),
};

// ---------- helpers ----------
const token = (bytes = 24) => crypto.randomBytes(bytes).toString('base64url');
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const now = () => Date.now();

function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}
function verifyPassword(pw, stored) {
  const [alg, saltHex, hashHex] = String(stored).split('$');
  if (alg !== 'scrypt') return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = crypto.scryptSync(pw, Buffer.from(saltHex, 'hex'), expected.length, { N: 16384, r: 8, p: 1 });
  return crypto.timingSafeEqual(expected, actual);
}
const DUMMY_HASH = hashPassword(token()); // equalises timing for unknown usernames

function inviteCode() {
  let row = q.getSetting.get('invite_code');
  if (!row) {
    q.putSetting.run('invite_code', process.env.INVITE_CODE || token(9));
    row = q.getSetting.get('invite_code');
  }
  return row.value;
}

// When the database has no users, the first account needs a one-time setup code
// printed to the server log, so nobody on the network can race you to admin.
let setupCode = null;
function ensureSetupCode() {
  if (q.userCount.get().n === 0 && !setupCode) {
    setupCode = token(9);
    console.log(`\n  No accounts yet. Create the first (admin) account with setup code:  ${setupCode}\n`);
  }
}

const limits = new Map();
function rateLimited(key, max = 10, windowMs = 15 * 60_000) {
  const t = now();
  const e = limits.get(key);
  if (!e || e.reset < t) { limits.set(key, { count: 1, reset: t + windowMs }); return false; }
  e.count += 1;
  return e.count > max;
}

function clientIp(req) {
  if (TRUST_PROXY && req.headers['x-forwarded-for']) return String(req.headers['x-forwarded-for']).split(',')[0].trim();
  return req.socket.remoteAddress || 'unknown';
}
function isHttps(req) {
  if (req.socket.encrypted) return true;
  return TRUST_PROXY && String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https';
}

function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
function sessionCookie(req, value, maxAge) {
  const secure = COOKIE_SECURE === 'true' || (COOKIE_SECURE === 'auto' && isHttps(req));
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
}

const BASE_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=(), browsing-topics=()',
};
const PAGE_CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";

function send(res, status, body, headers = {}) {
  res.writeHead(status, { ...BASE_HEADERS, ...headers });
  res.end(body);
}
function json(res, status, data, headers = {}) {
  send(res, status, JSON.stringify(data), { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
}
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

function readJson(req, limit = 64 * 1024) {
  return new Promise((resolve, reject) => {
    const type = String(req.headers['content-type'] || '');
    if (!type.startsWith('application/json')) return reject(new HttpError(415, 'Expected application/json'));
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(new HttpError(413, 'Request too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); }
      catch { reject(new HttpError(400, 'Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function currentUser(req) {
  const t = parseCookies(req)[COOKIE];
  if (!t) return null;
  const user = q.session.get(sha256(t), now());
  return user ? { ...user, sessionId: sha256(t) } : null;
}
function requireUser(req) {
  const u = currentUser(req);
  if (!u) throw new HttpError(401, 'Not signed in');
  return u;
}
function requireAdmin(req) {
  const u = requireUser(req);
  if (!u.is_admin) throw new HttpError(403, 'Admins only');
  return u;
}

function publicUser(u) {
  return {
    id: u.id, username: u.username, displayName: u.display_name, isAdmin: !!u.is_admin,
    avatar: JSON.parse(u.avatar), shareEnabled: !!u.share_enabled, shareToken: u.share_token,
  };
}

function createSession(req, res, userId) {
  const t = token(32);
  q.insertSession.run(sha256(t), userId, now() + SESSION_DAYS * 86400_000);
  return sessionCookie(req, t, SESSION_DAYS * 86400);
}

const USERNAME = /^[a-z0-9._-]{2,32}$/i;
function cleanName(s) {
  const v = String(s || '').replace(/[\u0000-\u001f\u007f]/g, '').trim();
  if (v.length < 1 || v.length > 48) throw new HttpError(400, 'Display name must be 1-48 characters');
  return v;
}
function checkPassword(pw) {
  if (typeof pw !== 'string' || pw.length < 10 || pw.length > 200) throw new HttpError(400, 'Password must be at least 10 characters');
}

// ---------- routes ----------
const routes = [];
const route = (method, pattern, handler) => {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
  routes.push({ method, re, keys, handler });
};

route('GET', '/api/status', (req, res) => {
  ensureSetupCode();
  json(res, 200, { needsSetup: q.userCount.get().n === 0 });
});

route('POST', '/api/signup', async (req, res) => {
  if (rateLimited('signup:' + clientIp(req), 10)) throw new HttpError(429, 'Too many attempts, try again later');
  const b = await readJson(req);
  const username = String(b.username || '').trim();
  if (!USERNAME.test(username)) throw new HttpError(400, 'Username must be 2-32 letters, numbers, dots, dashes or underscores');
  const displayName = cleanName(b.displayName || username);
  checkPassword(b.password);
  const first = q.userCount.get().n === 0;
  const code = String(b.inviteCode || '');
  const valid = first ? (setupCode && code === setupCode) : code === inviteCode();
  if (!valid) throw new HttpError(403, first ? 'Invalid setup code (see the server log)' : 'Invalid invite code');
  if (q.userByName.get(username)) throw new HttpError(409, 'That username is taken');
  const r = q.insertUser.run(username, displayName, hashPassword(b.password), first ? 1 : 0,
    JSON.stringify(sanitizeAvatar(randomAvatar())), token(18), now());
  if (first) { setupCode = null; inviteCode(); }
  const cookie = createSession(req, res, Number(r.lastInsertRowid));
  json(res, 201, { user: publicUser(q.userById.get(r.lastInsertRowid)) }, { 'Set-Cookie': cookie });
});

route('POST', '/api/login', async (req, res) => {
  const b = await readJson(req);
  const username = String(b.username || '').trim();
  if (rateLimited('login:' + clientIp(req), 20) || rateLimited('login-user:' + username.toLowerCase(), 10)) {
    throw new HttpError(429, 'Too many attempts, try again later');
  }
  const u = q.userByName.get(username);
  const ok = verifyPassword(String(b.password || ''), u ? u.pass_hash : DUMMY_HASH);
  if (!u || !ok) throw new HttpError(401, 'Wrong username or password');
  json(res, 200, { user: publicUser(u) }, { 'Set-Cookie': createSession(req, res, u.id) });
});

route('POST', '/api/logout', (req, res) => {
  const u = currentUser(req);
  if (u) q.deleteSession.run(u.sessionId);
  json(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '', 0) });
});

route('GET', '/api/me', (req, res) => json(res, 200, { user: publicUser(requireUser(req)) }));

// Saves the avatar plus optional PNG renders (made in the browser) used by share links.
route('PUT', '/api/me/avatar', async (req, res) => {
  const u = requireUser(req);
  const b = await readJson(req, 12 * 1024 * 1024);
  const avatar = sanitizeAvatar(b.avatar);
  q.setAvatar.run(JSON.stringify(avatar), u.id);
  q.clearRenders.run(u.id);
  const allowed = new Set(['avatar', ...STICKERS.map((s) => s.id)]);
  const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const [name, dataUrl] of Object.entries(b.renders || {})) {
    if (!allowed.has(name) || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/png;base64,')) continue;
    const png = Buffer.from(dataUrl.slice(22), 'base64');
    if (png.length > 400_000 || !png.subarray(0, 8).equals(PNG_MAGIC)) continue;
    q.putRender.run(u.id, name, png);
  }
  json(res, 200, { user: publicUser(q.userById.get(u.id)) });
});

route('PUT', '/api/me/profile', async (req, res) => {
  const u = requireUser(req);
  const b = await readJson(req);
  q.setName.run(cleanName(b.displayName), u.id);
  json(res, 200, { user: publicUser(q.userById.get(u.id)) });
});

route('PUT', '/api/me/password', async (req, res) => {
  const u = requireUser(req);
  if (rateLimited('pw:' + u.id, 10)) throw new HttpError(429, 'Too many attempts, try again later');
  const b = await readJson(req);
  if (!verifyPassword(String(b.current || ''), u.pass_hash)) throw new HttpError(403, 'Current password is wrong');
  checkPassword(b.next);
  q.setPass.run(hashPassword(b.next), u.id);
  q.deleteOtherSessions.run(u.id, u.sessionId);
  json(res, 200, { ok: true });
});

route('PUT', '/api/me/sharing', async (req, res) => {
  const u = requireUser(req);
  const b = await readJson(req);
  q.setShare.run(b.enabled ? 1 : 0, u.id);
  json(res, 200, { user: publicUser(q.userById.get(u.id)) });
});

route('POST', '/api/me/sharing/rotate', (req, res) => {
  const u = requireUser(req);
  q.setShareToken.run(token(18), u.id);
  json(res, 200, { user: publicUser(q.userById.get(u.id)) });
});

route('GET', '/api/me/export', (req, res) => {
  const u = requireUser(req);
  const data = { exportedAt: new Date().toISOString(), username: u.username, displayName: u.display_name,
    isAdmin: !!u.is_admin, createdAt: new Date(u.created_at).toISOString(), avatar: JSON.parse(u.avatar),
    shareLinksEnabled: !!u.share_enabled };
  send(res, 200, JSON.stringify(data, null, 2), {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
    'Content-Disposition': `attachment; filename="likeness-${u.username}.json"`,
  });
});

route('DELETE', '/api/me', async (req, res) => {
  const u = requireUser(req);
  const b = await readJson(req);
  if (!verifyPassword(String(b.password || ''), u.pass_hash)) throw new HttpError(403, 'Password is wrong');
  if (u.is_admin && q.adminCount.get().n === 1 && q.userCount.get().n > 1) throw new HttpError(409, 'Make someone else an admin first');
  q.deleteUser.run(u.id);
  ensureSetupCode();
  json(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '', 0) });
});

route('GET', '/api/team', (req, res) => {
  requireUser(req);
  json(res, 200, { team: q.team.all().map((t) => ({ id: t.id, username: t.username, displayName: t.display_name, avatar: JSON.parse(t.avatar) })) });
});

route('GET', '/api/admin/users', (req, res) => {
  requireAdmin(req);
  json(res, 200, {
    inviteCode: inviteCode(),
    users: q.adminList.all().map((u) => ({ id: u.id, username: u.username, displayName: u.display_name,
      isAdmin: !!u.is_admin, shareEnabled: !!u.share_enabled, createdAt: u.created_at })),
  });
});

route('POST', '/api/admin/invite/rotate', (req, res) => {
  requireAdmin(req);
  q.putSetting.run('invite_code', token(9));
  json(res, 200, { inviteCode: inviteCode() });
});

route('PATCH', '/api/admin/users/:id', async (req, res, p) => {
  const me = requireAdmin(req);
  const b = await readJson(req);
  const target = q.userById.get(Number(p.id));
  if (!target) throw new HttpError(404, 'No such user');
  if (typeof b.isAdmin === 'boolean') {
    if (!b.isAdmin && target.is_admin && q.adminCount.get().n === 1) throw new HttpError(409, 'There must be at least one admin');
    q.setAdmin.run(b.isAdmin ? 1 : 0, target.id);
  }
  if (b.resetPassword) {
    if (target.id === me.id) throw new HttpError(400, 'Use Settings to change your own password');
    const temp = token(12);
    q.setPass.run(hashPassword(temp), target.id);
    q.deleteUserSessions.run(target.id);
    return json(res, 200, { tempPassword: temp });
  }
  json(res, 200, { ok: true });
});

route('DELETE', '/api/admin/users/:id', (req, res, p) => {
  const me = requireAdmin(req);
  const id = Number(p.id);
  if (id === me.id) throw new HttpError(400, 'Delete your own account from Settings');
  q.deleteUser.run(id);
  json(res, 200, { ok: true });
});

// Public share links (opt-in per user, revocable by rotating the token).
// /s/<token>/avatar.svg  /s/<token>/<sticker>.png  /s/<token>/custom.svg?e=happy&p=coffee&c=Hello
route('GET', '/s/:token/:file', (req, res, p, url) => {
  const u = q.userByShare.get(p.token);
  const m = /^([a-z0-9-]+)\.(svg|png)$/.exec(p.file);
  if (!u || !m) throw new HttpError(404, 'Not found');
  const [, name, ext] = m;
  const shareHeaders = { 'Cache-Control': 'public, max-age=300', 'Access-Control-Allow-Origin': '*', 'Cross-Origin-Resource-Policy': 'cross-origin' };
  if (ext === 'png') {
    const row = q.getRender.get(u.id, name);
    if (!row) throw new HttpError(404, 'Not rendered yet: open Likeness and save your avatar');
    return send(res, 200, Buffer.from(row.png), { 'Content-Type': 'image/png', ...shareHeaders });
  }
  const avatar = JSON.parse(u.avatar);
  let opts;
  if (name === 'avatar') opts = { expression: 'happy' };
  else if (name === 'custom') {
    const e = url.searchParams.get('e'), pr = url.searchParams.get('p');
    // renderAvatar validates every option against its allow-list, so these can be passed straight through.
    const sp = url.searchParams;
    opts = { body: sp.get('b'), pose: sp.get('pose'), expression: e || 'happy', prop: pr || 'none',
      filter: sp.get('f') ?? undefined, costume: sp.get('k') ?? undefined, caption: (sp.get('c') || '').slice(0, 40) };
  } else {
    const s = STICKERS.find((x) => x.id === name);
    if (!s) throw new HttpError(404, 'Not found');
    opts = s;
  }
  send(res, 200, renderAvatar(avatar, { ...opts, size: 320 }), {
    'Content-Type': 'image/svg+xml; charset=utf-8',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
    ...shareHeaders,
  });
});

// ---------- static files ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
const STATIC_DIRS = { '/shared/': path.join(ROOT, 'shared'), '/': path.join(ROOT, 'public') };

function serveStatic(req, res, pathname) {
  for (const [prefix, dir] of Object.entries(STATIC_DIRS)) {
    if (!pathname.startsWith(prefix)) continue;
    let rel = pathname.slice(prefix.length) || 'index.html';
    const file = path.join(dir, path.normalize('/' + rel));
    if (!file.startsWith(dir + path.sep)) return false;
    let stat;
    try { stat = fs.statSync(file); } catch { continue; }
    if (!stat.isFile()) continue;
    send(res, 200, fs.readFileSync(file), {
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'Content-Security-Policy': PAGE_CSP,
    });
    return true;
  }
  return false;
}

// ---------- server ----------
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    // CSRF defence in depth: SameSite=Strict cookies + JSON-only bodies + same-origin check.
    if (!['GET', 'HEAD'].includes(req.method)) {
      const origin = req.headers.origin;
      let originHost = null;
      try { originHost = origin ? new URL(origin).host : null; } catch { originHost = 'invalid'; }
      if (origin && originHost !== req.headers.host) throw new HttpError(403, 'Cross-origin request blocked');
      if (req.headers['sec-fetch-site'] === 'cross-site') throw new HttpError(403, 'Cross-site request blocked');
    }
    for (const r of routes) {
      if (r.method !== req.method) continue;
      const m = r.re.exec(url.pathname);
      if (!m) continue;
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      return await r.handler(req, res, params, url);
    }
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/s/')) throw new HttpError(404, 'Not found');
    if (req.method === 'GET' && serveStatic(req, res, url.pathname)) return;
    if (req.method === 'GET' && !path.extname(url.pathname)) return serveStatic(req, res, '/index.html') || send(res, 404, 'Not found');
    throw new HttpError(404, 'Not found');
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    if (status === 500) console.error(err);
    if (!res.headersSent) json(res, status, { error: status === 500 ? 'Server error' : err.message });
  }
});

setInterval(() => q.purgeSessions.run(now()), 3600_000).unref();
q.purgeSessions.run(now());
inviteCode();
ensureSetupCode();
server.listen(PORT, HOST, () => console.log(`Likeness listening on http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}  (data: ${DATA_DIR})`));
