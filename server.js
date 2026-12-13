// Likeness: a private, self-hosted avatar & sticker server.
// Zero npm dependencies. Requires Node.js >= 22.13 (built-in node:sqlite).
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { renderAvatar, sanitizeAvatar, randomAvatar, sanitizeStickerOpts, isLogo, STICKERS } from './shared/avatar.js';
import { createOidc, OidcError } from './lib/oidc.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const env = process.env;
const PORT = Number(env.PORT || 8080);
const HOST = env.HOST || '0.0.0.0';
const DATA_DIR = path.resolve(env.DATA_DIR || path.join(ROOT, 'data'));
const COOKIE_SECURE = env.COOKIE_SECURE || 'auto'; // 'true' | 'false' | 'auto'
const TRUST_PROXY = env.TRUST_PROXY === 'true';
const SESSION_DAYS = Number(env.SESSION_DAYS || 30);
const PUBLIC_URL = (env.PUBLIC_URL || '').replace(/\/+$/, '');
const PASSWORD_LOGIN = env.DISABLE_PASSWORD_LOGIN !== 'true';
const NO_INDEX = env.NO_INDEX === 'true'; // ask search engines to stay away entirely (internal instances)
const COOKIE = 'lk_session';
const OIDC_COOKIE = 'lk_oidc';

// ---------- database ----------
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
  CREATE TABLE IF NOT EXISTS custom_stickers (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    opts TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS looks (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    avatar TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS invites (
    id INTEGER PRIMARY KEY,
    token TEXT NOT NULL UNIQUE,
    label TEXT NOT NULL DEFAULT '',
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at INTEGER NOT NULL,
    expires_at INTEGER,
    max_uses INTEGER,
    uses INTEGER NOT NULL DEFAULT 0,
    revoked INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS audit (
    id INTEGER PRIMARY KEY,
    at INTEGER NOT NULL,
    actor_id INTEGER,
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    detail TEXT NOT NULL DEFAULT ''
  );
`);
// Columns added after the first release.
{
  const cols = new Set(db.prepare('PRAGMA table_info(users)').all().map((c) => c.name));
  const add = (name, def) => { if (!cols.has(name)) db.exec(`ALTER TABLE users ADD COLUMN ${name} ${def}`); };
  add('prefs', "TEXT NOT NULL DEFAULT '{}'");
  add('oidc_sub', 'TEXT');
  add('costume_until', 'INTEGER');
  add('renders_stale', 'INTEGER NOT NULL DEFAULT 0');
  add('chat_handle', 'TEXT');
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS users_oidc_sub ON users(oidc_sub) WHERE oidc_sub IS NOT NULL');
  db.exec('CREATE INDEX IF NOT EXISTS users_chat_handle ON users(chat_handle COLLATE NOCASE)');
}

const q = {
  userCount: db.prepare('SELECT COUNT(*) AS n FROM users'),
  userById: db.prepare('SELECT * FROM users WHERE id = ?'),
  userByName: db.prepare('SELECT * FROM users WHERE username = ?'),
  userByShare: db.prepare('SELECT * FROM users WHERE share_token = ? AND share_enabled = 1'),
  userBySub: db.prepare('SELECT * FROM users WHERE oidc_sub = ?'),
  userByChat: db.prepare('SELECT * FROM users WHERE chat_handle = ? COLLATE NOCASE OR (chat_handle IS NULL AND username = ?) ORDER BY chat_handle IS NULL LIMIT 1'),
  // New accounts start with onboarded:false so the web app shows the quick-start wizard once.
  insertUser: db.prepare(`INSERT INTO users (username, display_name, pass_hash, is_admin, avatar, share_token, created_at, oidc_sub, prefs) VALUES (?, ?, ?, ?, ?, ?, ?, ?, '{"onboarded":false}')`),
  team: db.prepare('SELECT id, username, display_name, avatar, created_at FROM users ORDER BY display_name COLLATE NOCASE'),
  adminList: db.prepare('SELECT id, username, display_name, is_admin, share_enabled, created_at, oidc_sub FROM users ORDER BY created_at'),
  adminCount: db.prepare('SELECT COUNT(*) AS n FROM users WHERE is_admin = 1'),
  expiredCostumes: db.prepare('SELECT id, avatar FROM users WHERE costume_until IS NOT NULL AND costume_until <= ?'),
  setAvatar: db.prepare('UPDATE users SET avatar = ?, costume_until = ?, renders_stale = ? WHERE id = ?'),
  setName: db.prepare('UPDATE users SET display_name = ? WHERE id = ?'),
  setChat: db.prepare('UPDATE users SET chat_handle = ? WHERE id = ?'),
  setPass: db.prepare('UPDATE users SET pass_hash = ? WHERE id = ?'),
  setAdmin: db.prepare('UPDATE users SET is_admin = ? WHERE id = ?'),
  setShare: db.prepare('UPDATE users SET share_enabled = ? WHERE id = ?'),
  setShareToken: db.prepare('UPDATE users SET share_token = ? WHERE id = ?'),
  setPrefs: db.prepare('UPDATE users SET prefs = ? WHERE id = ?'),
  setSub: db.prepare('UPDATE users SET oidc_sub = ? WHERE id = ?'),
  setStale: db.prepare('UPDATE users SET renders_stale = ? WHERE id = ?'),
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
  customList: db.prepare('SELECT id, name, opts, created_at FROM custom_stickers WHERE user_id = ? ORDER BY created_at DESC'),
  customCount: db.prepare('SELECT COUNT(*) AS n FROM custom_stickers WHERE user_id = ?'),
  customInsert: db.prepare('INSERT INTO custom_stickers (user_id, name, opts, created_at) VALUES (?, ?, ?, ?)'),
  customUpdate: db.prepare('UPDATE custom_stickers SET name = ?, opts = ? WHERE id = ? AND user_id = ?'),
  customDelete: db.prepare('DELETE FROM custom_stickers WHERE id = ? AND user_id = ?'),
  customGet: db.prepare('SELECT * FROM custom_stickers WHERE id = ? AND user_id = ?'),
  lookList: db.prepare('SELECT id, name, avatar, created_at FROM looks WHERE user_id = ? ORDER BY created_at'),
  lookCount: db.prepare('SELECT COUNT(*) AS n FROM looks WHERE user_id = ?'),
  lookInsert: db.prepare('INSERT INTO looks (user_id, name, avatar, created_at) VALUES (?, ?, ?, ?)'),
  lookUpdate: db.prepare('UPDATE looks SET name = ?, avatar = ? WHERE id = ? AND user_id = ?'),
  lookDelete: db.prepare('DELETE FROM looks WHERE id = ? AND user_id = ?'),
  lookGet: db.prepare('SELECT * FROM looks WHERE id = ? AND user_id = ?'),
  inviteList: db.prepare('SELECT i.*, u.username AS creator FROM invites i LEFT JOIN users u ON u.id = i.created_by WHERE i.revoked = 0 ORDER BY i.created_at DESC'),
  inviteInsert: db.prepare('INSERT INTO invites (token, label, created_by, created_at, expires_at, max_uses) VALUES (?, ?, ?, ?, ?, ?)'),
  inviteByToken: db.prepare('SELECT * FROM invites WHERE token = ? AND revoked = 0'),
  inviteUse: db.prepare('UPDATE invites SET uses = uses + 1 WHERE id = ?'),
  inviteRevoke: db.prepare('UPDATE invites SET revoked = 1 WHERE id = ?'),
  inviteGet: db.prepare('SELECT * FROM invites WHERE id = ?'),
  auditInsert: db.prepare('INSERT INTO audit (at, actor_id, actor, action, detail) VALUES (?, ?, ?, ?, ?)'),
  auditList: db.prepare('SELECT * FROM audit ORDER BY id DESC LIMIT ?'),
  auditPurge: db.prepare('DELETE FROM audit WHERE at < ?'),
};

// ---------- helpers ----------
const token = (bytes = 24) => crypto.randomBytes(bytes).toString('base64url');
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const now = () => Date.now();
const safeEqual = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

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

function setting(key, dflt) {
  const row = q.getSetting.get(key);
  return row ? row.value : dflt;
}
function inviteCode() {
  let row = q.getSetting.get('invite_code');
  if (!row) {
    q.putSetting.run('invite_code', env.INVITE_CODE || token(9));
    row = q.getSetting.get('invite_code');
  }
  return row.value;
}
const sharedCodeEnabled = () => setting('shared_code_enabled', '1') === '1';

function audit(actor, action, detail = '') {
  q.auditInsert.run(now(), actor?.id ?? null, actor ? actor.username : 'system', action, String(detail).slice(0, 500));
}

// Team-wide stickers, colours and logo, set by admins.
const TEAM_DEFAULT = { stickers: [], colors: [], logo: null };
function teamConfig() {
  try { return { ...TEAM_DEFAULT, ...JSON.parse(setting('team_config', '{}')) }; } catch { return { ...TEAM_DEFAULT }; }
}
const teamStickerIds = () => teamConfig().stickers.map((s) => s.id);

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
    if (i > 0) {
      try { out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); } catch { /* ignore malformed */ }
    }
  }
  return out;
}
function cookie(req, name, value, maxAge, { sameSite = 'Strict', path: p = '/' } = {}) {
  const secure = COOKIE_SECURE === 'true' || (COOKIE_SECURE === 'auto' && isHttps(req));
  return `${name}=${value}; Path=${p}; HttpOnly; SameSite=${sameSite}; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
}
const sessionCookie = (req, value, maxAge) => cookie(req, COOKIE, value, maxAge);

const BASE_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=(), browsing-topics=()',
  ...(NO_INDEX ? { 'X-Robots-Tag': 'noindex, nofollow' } : {}),
};
const PAGE_CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";

function send(res, status, body, headers = {}) {
  res.writeHead(status, { ...BASE_HEADERS, ...headers });
  res.end(body);
}
function json(res, status, data, headers = {}) {
  send(res, status, JSON.stringify(data), { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
}
function redirect(res, location, headers = {}) {
  send(res, 302, '', { Location: location, 'Cache-Control': 'no-store', ...headers });
}
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(new HttpError(413, 'Request too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
async function readJson(req, limit = 64 * 1024) {
  const type = String(req.headers['content-type'] || '');
  if (!type.startsWith('application/json')) throw new HttpError(415, 'Expected application/json');
  const raw = await readBody(req, limit);
  try { return raw.length ? JSON.parse(raw.toString('utf8')) : {}; } catch { throw new HttpError(400, 'Invalid JSON'); }
}

// Costumes and filters can be set to switch off on a date. Sweep expired ones.
function expireCostumes() {
  for (const row of q.expiredCostumes.all(now())) {
    const avatar = { ...JSON.parse(row.avatar), costume: 'none', filter: 'none' };
    q.setAvatar.run(JSON.stringify(sanitizeAvatar(avatar)), null, 1, row.id);
  }
}

function currentUser(req) {
  const t = parseCookies(req)[COOKIE];
  if (!t) return null;
  let user = q.session.get(sha256(t), now());
  if (user && user.costume_until && user.costume_until <= now()) {
    expireCostumes();
    user = q.session.get(sha256(t), now());
  }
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

function parsePrefs(s) {
  // onboarded is only false for accounts created since the quick-start wizard existed.
  try { const p = JSON.parse(s || '{}'); return { favorites: p.favorites || [], recents: p.recents || [], onboarded: p.onboarded !== false }; } catch { return { favorites: [], recents: [], onboarded: true }; }
}
function publicUser(u) {
  return {
    id: u.id, username: u.username, displayName: u.display_name, isAdmin: !!u.is_admin,
    avatar: JSON.parse(u.avatar), shareEnabled: !!u.share_enabled, shareToken: u.share_token,
    prefs: parsePrefs(u.prefs), costumeUntil: u.costume_until || null, rendersStale: !!u.renders_stale,
    chatHandle: u.chat_handle || '', hasSso: !!u.oidc_sub, createdAt: u.created_at,
  };
}
const freshUser = (id) => publicUser(q.userById.get(id));

function createSession(req, userId) {
  const t = token(32);
  q.insertSession.run(sha256(t), userId, now() + SESSION_DAYS * 86400_000);
  return sessionCookie(req, t, SESSION_DAYS * 86400);
}

const USERNAME = /^[a-z0-9._-]{2,32}$/i;
function cleanName(s, what = 'Display name', max = 48) {
  const v = String(s || '').replace(/[\u0000-\u001f\u007f]/g, '').trim();
  if (v.length < 1 || v.length > max) throw new HttpError(400, `${what} must be 1-${max} characters`);
  return v;
}
function checkPassword(pw) {
  if (typeof pw !== 'string' || pw.length < 10 || pw.length > 200) throw new HttpError(400, 'Password must be at least 10 characters');
}
const ID_RE = /^[a-z0-9-]{1,64}$/;
const HEX = /^#[0-9a-f]{6}$/i;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function storeRenders(userId, renders) {
  const allowed = new Set(['avatar', ...STICKERS.map((s) => s.id), ...teamStickerIds()]);
  q.clearRenders.run(userId);
  let n = 0;
  for (const [name, dataUrl] of Object.entries(renders || {})) {
    if (!allowed.has(name) || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/png;base64,')) continue;
    const png = Buffer.from(dataUrl.slice(22), 'base64');
    if (png.length > 400_000 || !png.subarray(0, 8).equals(PNG_MAGIC)) continue;
    q.putRender.run(userId, name, png);
    n++;
  }
  return n;
}

// ---------- SSO (optional) ----------
const OIDC_ENABLED = !!(env.OIDC_ISSUER && env.OIDC_CLIENT_ID);
const OIDC_REDIRECT = env.OIDC_REDIRECT_URI || (PUBLIC_URL ? `${PUBLIC_URL}/auth/oidc/callback` : '');
const OIDC_ADMIN_GROUP = env.OIDC_ADMIN_GROUP || '';
const oidc = OIDC_ENABLED ? createOidc({
  issuer: env.OIDC_ISSUER, clientId: env.OIDC_CLIENT_ID, clientSecret: env.OIDC_CLIENT_SECRET || '',
  redirectUri: OIDC_REDIRECT, scopes: env.OIDC_SCOPES || 'openid profile email',
}) : null;
if (OIDC_ENABLED && !OIDC_REDIRECT) console.warn('OIDC is configured but PUBLIC_URL (or OIDC_REDIRECT_URI) is not set; SSO will not work.');
const pendingLogins = new Map(); // state -> { nonce, verifier, linkUserId, exp }

function usernameFromClaims(c) {
  let base = String(c.preferred_username || (c.email || '').split('@')[0] || c.name || 'user')
    .toLowerCase().replace(/[^a-z0-9._-]+/g, '.').replace(/^[._-]+|[._-]+$/g, '').slice(0, 28);
  if (base.length < 2) base = 'user';
  let name = base;
  for (let i = 2; q.userByName.get(name); i++) name = `${base}${i}`;
  return name;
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
  json(res, 200, {
    needsSetup: q.userCount.get().n === 0,
    sso: OIDC_ENABLED ? { label: env.OIDC_LABEL || 'Sign in with SSO' } : null,
    passwordLogin: PASSWORD_LOGIN,
  });
});

function checkInvite(code) {
  if (sharedCodeEnabled() && safeEqual(code, inviteCode())) return { ok: true };
  const inv = q.inviteByToken.get(code);
  if (!inv) return { ok: false };
  if (inv.expires_at && inv.expires_at < now()) return { ok: false, why: 'This invite link has expired' };
  if (inv.max_uses && inv.uses >= inv.max_uses) return { ok: false, why: 'This invite link has been used up' };
  return { ok: true, invite: inv };
}

route('POST', '/api/signup', async (req, res) => {
  if (rateLimited('signup:' + clientIp(req), 10)) throw new HttpError(429, 'Too many attempts, try again later');
  const b = await readJson(req);
  const first = q.userCount.get().n === 0;
  if (!PASSWORD_LOGIN && !first) throw new HttpError(403, 'Sign up with SSO instead');
  const username = String(b.username || '').trim();
  if (!USERNAME.test(username)) throw new HttpError(400, 'Username must be 2-32 letters, numbers, dots, dashes or underscores');
  const displayName = cleanName(b.displayName || username);
  checkPassword(b.password);
  const code = String(b.inviteCode || '').trim();
  let invite = null;
  if (first) {
    if (!setupCode || !safeEqual(code, setupCode)) throw new HttpError(403, 'Invalid setup code (see the server log)');
  } else {
    const r = checkInvite(code);
    if (!r.ok) throw new HttpError(403, r.why || 'Invalid invite code');
    invite = r.invite;
  }
  if (q.userByName.get(username)) throw new HttpError(409, 'That username is taken');
  const r = q.insertUser.run(username, displayName, hashPassword(b.password), first ? 1 : 0,
    JSON.stringify(sanitizeAvatar(randomAvatar())), token(18), now(), null);
  if (invite) q.inviteUse.run(invite.id);
  const user = q.userById.get(r.lastInsertRowid);
  audit(user, 'user.signup', invite ? `invite #${invite.id}${invite.label ? ` (${invite.label})` : ''}` : first ? 'first admin' : 'shared invite code');
  if (first) { setupCode = null; inviteCode(); }
  json(res, 201, { user: publicUser(user) }, { 'Set-Cookie': createSession(req, user.id) });
});

route('POST', '/api/login', async (req, res) => {
  if (!PASSWORD_LOGIN) throw new HttpError(403, 'Password sign-in is disabled. Use SSO.');
  const b = await readJson(req);
  const username = String(b.username || '').trim();
  if (rateLimited('login:' + clientIp(req), 20) || rateLimited('login-user:' + username.toLowerCase(), 10)) {
    throw new HttpError(429, 'Too many attempts, try again later');
  }
  const u = q.userByName.get(username);
  const ok = verifyPassword(String(b.password || ''), u ? u.pass_hash : DUMMY_HASH);
  if (!u || !ok) throw new HttpError(401, 'Wrong username or password');
  json(res, 200, { user: publicUser(u) }, { 'Set-Cookie': createSession(req, u.id) });
});

route('POST', '/api/logout', (req, res) => {
  const u = currentUser(req);
  if (u) q.deleteSession.run(u.sessionId);
  json(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '', 0) });
});

route('GET', '/api/me', (req, res) => json(res, 200, { user: publicUser(requireUser(req)) }));

// Team-wide settings everyone needs: team stickers, colours, logo, and which integrations are on.
route('GET', '/api/config', (req, res) => {
  requireUser(req);
  json(res, 200, {
    team: teamConfig(),
    sso: OIDC_ENABLED,
    chat: { slack: !!env.SLACK_SIGNING_SECRET, mattermost: !!env.MATTERMOST_TOKEN, publicUrl: PUBLIC_URL },
  });
});

// Saves the avatar plus optional PNG renders (made in the browser) used by share links.
route('PUT', '/api/me/avatar', async (req, res) => {
  const u = requireUser(req);
  const b = await readJson(req, 24 * 1024 * 1024);
  const avatar = sanitizeAvatar(b.avatar);
  let until = null;
  if (b.costumeUntil != null && (avatar.costume !== 'none' || avatar.filter !== 'none')) {
    until = Number(b.costumeUntil);
    if (!Number.isFinite(until) || until < now() || until > now() + 366 * 86400_000) throw new HttpError(400, 'Pick a switch-off date within the next year');
  }
  const hasRenders = b.renders && typeof b.renders === 'object';
  q.setAvatar.run(JSON.stringify(avatar), until, hasRenders ? 0 : 1, u.id);
  if (hasRenders) storeRenders(u.id, b.renders);
  else q.clearRenders.run(u.id);
  json(res, 200, { user: freshUser(u.id) });
});

// Upload share-link PNGs separately (after turning sharing on, or when renders went stale).
route('PUT', '/api/me/renders', async (req, res) => {
  const u = requireUser(req);
  const b = await readJson(req, 24 * 1024 * 1024);
  const n = storeRenders(u.id, b.renders);
  q.setStale.run(0, u.id);
  json(res, 200, { stored: n, user: freshUser(u.id) });
});

route('PUT', '/api/me/profile', async (req, res) => {
  const u = requireUser(req);
  const b = await readJson(req);
  if (b.displayName !== undefined) q.setName.run(cleanName(b.displayName), u.id);
  if (b.chatHandle !== undefined) {
    const h = String(b.chatHandle || '').trim().replace(/^@/, '');
    if (h && !/^[a-z0-9._-]{1,64}$/i.test(h)) throw new HttpError(400, 'Chat username can only contain letters, numbers, dots, dashes and underscores');
    q.setChat.run(h || null, u.id);
  }
  json(res, 200, { user: freshUser(u.id) });
});

route('PUT', '/api/me/prefs', async (req, res) => {
  const u = requireUser(req);
  const b = await readJson(req);
  const list = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && ID_RE.test(x)))].slice(0, 60) : []);
  const old = parsePrefs(u.prefs);
  q.setPrefs.run(JSON.stringify({ favorites: list(b.favorites), recents: list(b.recents), onboarded: b.onboarded === undefined ? old.onboarded : b.onboarded !== false }), u.id);
  json(res, 200, { user: freshUser(u.id) });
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
  json(res, 200, { user: freshUser(u.id) });
});

route('POST', '/api/me/sharing/rotate', (req, res) => {
  const u = requireUser(req);
  q.setShareToken.run(token(18), u.id);
  json(res, 200, { user: freshUser(u.id) });
});

route('DELETE', '/api/me/sso', (req, res) => {
  const u = requireUser(req);
  if (!PASSWORD_LOGIN) throw new HttpError(400, 'SSO is the only way to sign in here');
  q.setSub.run(null, u.id);
  json(res, 200, { user: freshUser(u.id) });
});

// Saved custom stickers
const customOut = (r) => ({ id: r.id, name: r.name, opts: JSON.parse(r.opts), createdAt: r.created_at });
route('GET', '/api/me/stickers', (req, res) => {
  const u = requireUser(req);
  json(res, 200, { stickers: q.customList.all(u.id).map(customOut) });
});
route('POST', '/api/me/stickers', async (req, res) => {
  const u = requireUser(req);
  const b = await readJson(req);
  if (q.customCount.get(u.id).n >= 100) throw new HttpError(409, 'You can save up to 100 stickers');
  const r = q.customInsert.run(u.id, cleanName(b.name, 'Name', 40), JSON.stringify(sanitizeStickerOpts(b.opts)), now());
  json(res, 201, { sticker: customOut(q.customGet.get(r.lastInsertRowid, u.id)) });
});
route('PUT', '/api/me/stickers/:id', async (req, res, p) => {
  const u = requireUser(req);
  const b = await readJson(req);
  const row = q.customGet.get(Number(p.id), u.id);
  if (!row) throw new HttpError(404, 'No such sticker');
  q.customUpdate.run(b.name !== undefined ? cleanName(b.name, 'Name', 40) : row.name, b.opts !== undefined ? JSON.stringify(sanitizeStickerOpts(b.opts)) : row.opts, row.id, u.id);
  json(res, 200, { sticker: customOut(q.customGet.get(row.id, u.id)) });
});
route('DELETE', '/api/me/stickers/:id', (req, res, p) => {
  const u = requireUser(req);
  q.customDelete.run(Number(p.id), u.id);
  json(res, 200, { ok: true });
});

// Wardrobe: saved looks
const lookOut = (r) => ({ id: r.id, name: r.name, avatar: JSON.parse(r.avatar), createdAt: r.created_at });
route('GET', '/api/me/looks', (req, res) => {
  const u = requireUser(req);
  json(res, 200, { looks: q.lookList.all(u.id).map(lookOut) });
});
route('POST', '/api/me/looks', async (req, res) => {
  const u = requireUser(req);
  const b = await readJson(req);
  if (q.lookCount.get(u.id).n >= 20) throw new HttpError(409, 'You can save up to 20 looks');
  const r = q.lookInsert.run(u.id, cleanName(b.name, 'Name', 40), JSON.stringify(sanitizeAvatar(b.avatar)), now());
  json(res, 201, { look: lookOut(q.lookGet.get(r.lastInsertRowid, u.id)) });
});
route('PUT', '/api/me/looks/:id', async (req, res, p) => {
  const u = requireUser(req);
  const b = await readJson(req);
  const row = q.lookGet.get(Number(p.id), u.id);
  if (!row) throw new HttpError(404, 'No such look');
  q.lookUpdate.run(b.name !== undefined ? cleanName(b.name, 'Name', 40) : row.name, b.avatar !== undefined ? JSON.stringify(sanitizeAvatar(b.avatar)) : row.avatar, row.id, u.id);
  json(res, 200, { look: lookOut(q.lookGet.get(row.id, u.id)) });
});
route('DELETE', '/api/me/looks/:id', (req, res, p) => {
  const u = requireUser(req);
  q.lookDelete.run(Number(p.id), u.id);
  json(res, 200, { ok: true });
});

route('GET', '/api/me/export', (req, res) => {
  const u = requireUser(req);
  const data = {
    exportedAt: new Date().toISOString(), username: u.username, displayName: u.display_name,
    isAdmin: !!u.is_admin, createdAt: new Date(u.created_at).toISOString(), avatar: JSON.parse(u.avatar),
    costumeUntil: u.costume_until ? new Date(u.costume_until).toISOString() : null,
    shareLinksEnabled: !!u.share_enabled, chatUsername: u.chat_handle || null, ssoLinked: !!u.oidc_sub,
    preferences: parsePrefs(u.prefs),
    looks: q.lookList.all(u.id).map(lookOut),
    savedStickers: q.customList.all(u.id).map(customOut),
  };
  send(res, 200, JSON.stringify(data, null, 2), {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
    'Content-Disposition': `attachment; filename="likeness-${u.username}.json"`,
  });
});

route('DELETE', '/api/me', async (req, res) => {
  const u = requireUser(req);
  const b = await readJson(req);
  const confirmed = u.oidc_sub && !PASSWORD_LOGIN ? b.confirm === u.username : verifyPassword(String(b.password || ''), u.pass_hash);
  if (!confirmed) throw new HttpError(403, u.oidc_sub && !PASSWORD_LOGIN ? 'Type your username to confirm' : 'Password is wrong');
  if (u.is_admin && q.adminCount.get().n === 1 && q.userCount.get().n > 1) throw new HttpError(409, 'Make someone else an admin first');
  q.deleteUser.run(u.id);
  audit(null, 'user.delete-self', `@${u.username}`);
  ensureSetupCode();
  json(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '', 0) });
});

route('GET', '/api/team', (req, res) => {
  requireUser(req);
  expireCostumes();
  json(res, 200, { team: q.team.all().map((t) => ({ id: t.id, username: t.username, displayName: t.display_name, avatar: JSON.parse(t.avatar), createdAt: t.created_at })) });
});

// ---------- admin ----------
const inviteOut = (i) => ({
  id: i.id, token: i.token, label: i.label, createdBy: i.creator || null, createdAt: i.created_at,
  expiresAt: i.expires_at, maxUses: i.max_uses, uses: i.uses,
  active: (!i.expires_at || i.expires_at > now()) && (!i.max_uses || i.uses < i.max_uses),
});

route('GET', '/api/admin/users', (req, res) => {
  requireAdmin(req);
  json(res, 200, {
    inviteCode: inviteCode(),
    sharedCodeEnabled: sharedCodeEnabled(),
    invites: q.inviteList.all().map(inviteOut),
    users: q.adminList.all().map((u) => ({ id: u.id, username: u.username, displayName: u.display_name,
      isAdmin: !!u.is_admin, shareEnabled: !!u.share_enabled, createdAt: u.created_at, sso: !!u.oidc_sub })),
    integrations: {
      sso: OIDC_ENABLED ? { issuer: env.OIDC_ISSUER, redirectUri: OIDC_REDIRECT, adminGroup: OIDC_ADMIN_GROUP || null } : null,
      passwordLogin: PASSWORD_LOGIN,
      publicUrl: PUBLIC_URL || null,
      slack: !!env.SLACK_SIGNING_SECRET,
      mattermost: !!env.MATTERMOST_TOKEN,
    },
  });
});

route('POST', '/api/admin/invite/rotate', (req, res) => {
  const me = requireAdmin(req);
  q.putSetting.run('invite_code', token(9));
  audit(me, 'invite.rotate-code');
  json(res, 200, { inviteCode: inviteCode() });
});

route('PUT', '/api/admin/invite/shared', async (req, res) => {
  const me = requireAdmin(req);
  const b = await readJson(req);
  q.putSetting.run('shared_code_enabled', b.enabled ? '1' : '0');
  audit(me, 'invite.shared-code', b.enabled ? 'enabled' : 'disabled');
  json(res, 200, { sharedCodeEnabled: sharedCodeEnabled() });
});

route('POST', '/api/admin/invites', async (req, res) => {
  const me = requireAdmin(req);
  const b = await readJson(req);
  const days = b.days == null || b.days === '' ? null : Number(b.days);
  const maxUses = b.maxUses == null || b.maxUses === '' ? null : Number(b.maxUses);
  if (days != null && !(Number.isInteger(days) && days >= 1 && days <= 365)) throw new HttpError(400, 'Expiry must be 1-365 days');
  if (maxUses != null && !(Number.isInteger(maxUses) && maxUses >= 1 && maxUses <= 1000)) throw new HttpError(400, 'Uses must be 1-1000');
  const label = String(b.label || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 60);
  const r = q.inviteInsert.run(token(15), label, me.id, now(), days ? now() + days * 86400_000 : null, maxUses);
  audit(me, 'invite.create', `#${r.lastInsertRowid}${label ? ` (${label})` : ''}, ${maxUses ? `${maxUses} use(s)` : 'unlimited uses'}, ${days ? `${days} day(s)` : 'no expiry'}`);
  json(res, 201, { invite: inviteOut({ ...q.inviteGet.get(r.lastInsertRowid), creator: me.username }) });
});

route('DELETE', '/api/admin/invites/:id', (req, res, p) => {
  const me = requireAdmin(req);
  q.inviteRevoke.run(Number(p.id));
  audit(me, 'invite.revoke', `#${p.id}`);
  json(res, 200, { ok: true });
});

route('PATCH', '/api/admin/users/:id', async (req, res, p) => {
  const me = requireAdmin(req);
  const b = await readJson(req);
  const target = q.userById.get(Number(p.id));
  if (!target) throw new HttpError(404, 'No such user');
  if (typeof b.isAdmin === 'boolean') {
    if (!b.isAdmin && target.is_admin && q.adminCount.get().n === 1) throw new HttpError(409, 'There must be at least one admin');
    q.setAdmin.run(b.isAdmin ? 1 : 0, target.id);
    audit(me, b.isAdmin ? 'user.grant-admin' : 'user.revoke-admin', `@${target.username}`);
  }
  if (b.resetPassword) {
    if (target.id === me.id) throw new HttpError(400, 'Use Settings to change your own password');
    const temp = token(12);
    q.setPass.run(hashPassword(temp), target.id);
    q.deleteUserSessions.run(target.id);
    audit(me, 'user.reset-password', `@${target.username}`);
    return json(res, 200, { tempPassword: temp });
  }
  json(res, 200, { ok: true });
});

route('DELETE', '/api/admin/users/:id', (req, res, p) => {
  const me = requireAdmin(req);
  const id = Number(p.id);
  if (id === me.id) throw new HttpError(400, 'Delete your own account from Settings');
  const target = q.userById.get(id);
  q.deleteUser.run(id);
  if (target) audit(me, 'user.delete', `@${target.username}`);
  json(res, 200, { ok: true });
});

route('PUT', '/api/admin/team', async (req, res) => {
  const me = requireAdmin(req);
  const b = await readJson(req, 512 * 1024);
  const cur = teamConfig();
  const next = { ...cur };
  if (b.colors !== undefined) {
    if (!Array.isArray(b.colors)) throw new HttpError(400, 'Colours must be a list');
    next.colors = [...new Set(b.colors.filter((c) => typeof c === 'string' && HEX.test(c)).map((c) => c.toLowerCase()))].slice(0, 12);
  }
  if (b.logo !== undefined) {
    if (b.logo === null || b.logo === '') next.logo = null;
    else {
      if (!isLogo(b.logo)) throw new HttpError(400, 'Logo must be a PNG under 140 KB');
      const png = Buffer.from(b.logo.slice(22), 'base64');
      if (!png.subarray(0, 8).equals(PNG_MAGIC)) throw new HttpError(400, 'Logo must be a PNG');
      next.logo = b.logo;
    }
  }
  if (b.stickers !== undefined) {
    if (!Array.isArray(b.stickers)) throw new HttpError(400, 'Stickers must be a list');
    const seen = new Set();
    next.stickers = b.stickers.slice(0, 40).map((s, i) => {
      let id = String(s.id || '');
      if (!/^team-[a-z0-9-]{1,40}$/.test(id) || seen.has(id)) id = `team-${token(4).toLowerCase().replace(/[^a-z0-9]/g, '')}${i}`;
      seen.add(id);
      const opts = sanitizeStickerOpts(s);
      if (!opts.caption) throw new HttpError(400, 'Every team sticker needs a caption');
      return { id, ...opts };
    });
  }
  q.putSetting.run('team_config', JSON.stringify(next));
  audit(me, 'team.update', Object.keys(b).filter((k) => ['colors', 'logo', 'stickers'].includes(k)).join(', '));
  json(res, 200, { team: next });
});

route('GET', '/api/admin/audit', (req, res, p, url) => {
  requireAdmin(req);
  const limit = Math.min(1000, Math.max(1, Number(url.searchParams.get('limit')) || 200));
  json(res, 200, { entries: q.auditList.all(limit).map((e) => ({ id: e.id, at: e.at, actor: e.actor, action: e.action, detail: e.detail })) });
});

route('GET', '/api/admin/backup', (req, res) => {
  const me = requireAdmin(req);
  if (rateLimited('backup:' + me.id, 10, 60 * 60_000)) throw new HttpError(429, 'Too many backups, try again later');
  const file = path.join(os.tmpdir(), `likeness-backup-${token(8)}.db`);
  try {
    db.exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
    const data = fs.readFileSync(file);
    audit(me, 'backup.download', `${data.length} bytes`);
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    send(res, 200, data, {
      'Content-Type': 'application/vnd.sqlite3', 'Cache-Control': 'no-store',
      'Content-Disposition': `attachment; filename="likeness-backup-${stamp}.db"`,
    });
  } finally { fs.rmSync(file, { force: true }); }
});

// ---------- SSO routes ----------
route('GET', '/auth/oidc/start', async (req, res, p, url) => {
  if (!oidc || !OIDC_REDIRECT) throw new HttpError(404, 'SSO is not configured');
  if (rateLimited('oidc:' + clientIp(req), 30)) throw new HttpError(429, 'Too many attempts, try again later');
  const link = url.searchParams.get('link') === '1' ? currentUser(req) : null;
  const state = token(24), nonce = token(24), verifier = token(48);
  for (const [k, v] of pendingLogins) if (v.exp < now()) pendingLogins.delete(k);
  if (pendingLogins.size > 5000) throw new HttpError(503, 'Too many pending sign-ins, try again shortly');
  pendingLogins.set(state, { nonce, verifier, linkUserId: link?.id ?? null, exp: now() + 10 * 60_000 });
  const location = await oidc.authorizationUrl({ state, nonce, verifier });
  redirect(res, location, { 'Set-Cookie': cookie(req, OIDC_COOKIE, state, 600, { sameSite: 'Lax', path: '/auth/oidc' }) });
});

route('GET', '/auth/oidc/callback', async (req, res, p, url) => {
  if (!oidc) throw new HttpError(404, 'SSO is not configured');
  const clear = cookie(req, OIDC_COOKIE, '', 0, { sameSite: 'Lax', path: '/auth/oidc' });
  const fail = (msg) => redirect(res, `/#/login?sso_error=${encodeURIComponent(msg)}`, { 'Set-Cookie': clear });
  const state = url.searchParams.get('state') || '';
  const pending = pendingLogins.get(state);
  pendingLogins.delete(state);
  if (url.searchParams.get('error')) return fail(url.searchParams.get('error_description') || url.searchParams.get('error'));
  if (!pending || pending.exp < now() || !safeEqual(parseCookies(req)[OIDC_COOKIE] || '', state)) return fail('Sign-in expired, please try again');
  let claims;
  try {
    const tok = await oidc.exchange(url.searchParams.get('code') || '', pending.verifier);
    claims = await oidc.verifyIdToken(tok.id_token, pending.nonce);
  } catch (e) {
    console.error('SSO sign-in failed:', e.message);
    return fail(e instanceof OidcError ? e.message : 'Could not reach the identity provider');
  }
  const sub = `${claims.iss}|${claims.sub}`;
  const groups = Array.isArray(claims.groups) ? claims.groups.map(String) : [];
  const inAdminGroup = !!OIDC_ADMIN_GROUP && groups.includes(OIDC_ADMIN_GROUP);
  const existing = q.userBySub.get(sub);

  if (pending.linkUserId) {
    if (existing && existing.id !== pending.linkUserId) return fail('That SSO account is already linked to another Likeness user');
    q.setSub.run(sub, pending.linkUserId);
    audit(q.userById.get(pending.linkUserId), 'user.link-sso', claims.iss);
    return redirect(res, '/#/settings', { 'Set-Cookie': clear });
  }

  let user = existing;
  if (!user) {
    const first = q.userCount.get().n === 0;
    if (first && !inAdminGroup) return fail('Create the first admin account with the setup code before using SSO');
    const username = usernameFromClaims(claims);
    const displayName = String(claims.name || claims.preferred_username || username).replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 48) || username;
    const r = q.insertUser.run(username, displayName, hashPassword(token()), first || inAdminGroup ? 1 : 0,
      JSON.stringify(sanitizeAvatar(randomAvatar())), token(18), now(), sub);
    user = q.userById.get(r.lastInsertRowid);
    audit(user, 'user.signup', 'SSO');
    if (first) { setupCode = null; inviteCode(); }
  } else if (inAdminGroup && !user.is_admin) {
    q.setAdmin.run(1, user.id);
    audit(user, 'user.grant-admin', `via SSO group ${OIDC_ADMIN_GROUP}`);
  }
  redirect(res, '/#/stickers', { 'Set-Cookie': [clear, createSession(req, user.id)] });
});

// ---------- chat slash commands (Slack, Mattermost) ----------
function chatReply(userName, text) {
  const words = String(text || '').trim();
  const team = teamConfig();
  const all = [...STICKERS, ...team.stickers];
  const help = `Usage: \`/likeness <sticker>\`, e.g. \`/likeness thanks\` or \`/likeness ship-it\`. \`/likeness list\` shows every sticker.`;
  if (!words || words === 'help') return { ephemeral: true, text: help };
  if (words === 'list') return { ephemeral: true, text: 'Stickers: ' + all.map((s) => `\`${s.id}\``).join(', ') };
  const u = q.userByChat.get(userName, userName);
  if (!u) return { ephemeral: true, text: `No Likeness account matches "${userName}". Set your chat username in Likeness → Settings.` };
  if (!u.share_enabled) return { ephemeral: true, text: 'Turn on share links in Likeness → Settings so your stickers can be posted.' };
  if (!PUBLIC_URL) return { ephemeral: true, text: 'Ask your admin to set PUBLIC_URL on the Likeness server.' };
  const key = words.toLowerCase();
  const s = all.find((x) => x.id === key) || all.find((x) => x.caption.toLowerCase() === key) || all.find((x) => x.caption.toLowerCase().startsWith(key));
  if (!s) return { ephemeral: true, text: `No sticker called "${words}". ${help}` };
  if (!q.getRender.get(u.id, s.id)) return { ephemeral: true, text: 'Your stickers have not been rendered yet: open Likeness and save your avatar.' };
  return { ephemeral: false, image: `${PUBLIC_URL}/s/${u.share_token}/${s.id}.png`, alt: `${u.display_name}: ${s.caption}` };
}

route('POST', '/hooks/slack', async (req, res) => {
  const secret = env.SLACK_SIGNING_SECRET;
  if (!secret) throw new HttpError(404, 'Not found');
  if (rateLimited('hook:slack', 600, 60_000)) throw new HttpError(429, 'Slow down');
  const raw = (await readBody(req, 64 * 1024)).toString('utf8');
  const ts = String(req.headers['x-slack-request-timestamp'] || '');
  const sig = String(req.headers['x-slack-signature'] || '');
  if (!/^\d+$/.test(ts) || Math.abs(now() / 1000 - Number(ts)) > 300) throw new HttpError(401, 'Stale request');
  const expected = 'v0=' + crypto.createHmac('sha256', secret).update(`v0:${ts}:${raw}`).digest('hex');
  if (!safeEqual(sig, expected)) throw new HttpError(401, 'Bad signature');
  const f = new URLSearchParams(raw);
  const r = chatReply(f.get('user_name') || '', f.get('text') || '');
  if (r.ephemeral) return json(res, 200, { response_type: 'ephemeral', text: r.text });
  json(res, 200, { response_type: 'in_channel', text: r.alt, blocks: [{ type: 'image', image_url: r.image, alt_text: r.alt }] });
});

route('POST', '/hooks/mattermost', async (req, res) => {
  const expected = env.MATTERMOST_TOKEN;
  if (!expected) throw new HttpError(404, 'Not found');
  if (rateLimited('hook:mattermost', 600, 60_000)) throw new HttpError(429, 'Slow down');
  const raw = (await readBody(req, 64 * 1024)).toString('utf8');
  const f = new URLSearchParams(raw);
  const auth = String(req.headers.authorization || '').replace(/^Token\s+/i, '');
  if (!safeEqual(f.get('token') || auth, expected)) throw new HttpError(401, 'Bad token');
  const r = chatReply(f.get('user_name') || '', f.get('text') || '');
  if (r.ephemeral) return json(res, 200, { response_type: 'ephemeral', text: r.text });
  json(res, 200, { response_type: 'in_channel', text: '', attachments: [{ fallback: r.alt, image_url: r.image }] });
});

// Public share links (opt-in per user, revocable by rotating the token).
// /s/<token>/avatar.svg  /s/<token>/<sticker>.png  /s/<token>/custom.svg?e=happy&p=coffee&c=Hello
route('GET', '/s/:token/:file', (req, res, p, url) => {
  const u = q.userByShare.get(p.token);
  const m = /^([a-z0-9-]+)\.(svg|png)$/.exec(p.file);
  if (!u || !m) throw new HttpError(404, 'Not found');
  const [, name, ext] = m;
  const shareHeaders = { 'X-Robots-Tag': 'noindex', 'Cache-Control': 'public, max-age=300', 'Access-Control-Allow-Origin': '*', 'Cross-Origin-Resource-Policy': 'cross-origin' };
  if (ext === 'png') {
    const row = q.getRender.get(u.id, name);
    if (!row) throw new HttpError(404, 'Not rendered yet: open Likeness and save your avatar');
    return send(res, 200, Buffer.from(row.png), { 'Content-Type': 'image/png', ...shareHeaders });
  }
  const avatar = JSON.parse(u.avatar);
  const team = teamConfig();
  let opts;
  if (name === 'avatar') opts = { expression: 'happy' };
  else if (name === 'custom') {
    // renderAvatar validates every option against its allow-list, so these can be passed straight through.
    const sp = url.searchParams;
    const cc = sp.get('cc');
    opts = {
      body: sp.get('b'), pose: sp.get('pose'), expression: sp.get('e') || 'happy', prop: sp.get('p') || 'none',
      filter: sp.get('f') ?? undefined, costume: sp.get('k') ?? undefined, caption: (sp.get('c') || '').slice(0, 40),
      captionPos: sp.get('cp'), captionStyle: sp.get('cs'), captionSize: sp.get('cz'), captionColor: cc ? `#${cc}` : undefined,
    };
  } else {
    const s = STICKERS.find((x) => x.id === name) || team.stickers.find((x) => x.id === name);
    if (!s) throw new HttpError(404, 'Not found');
    opts = s;
  }
  send(res, 200, renderAvatar(avatar, { ...opts, logo: team.logo, size: 320 }), {
    'Content-Type': 'image/svg+xml; charset=utf-8',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
    ...shareHeaders,
  });
});

// ---------- search engines ----------
// Only the sign-in page is worth indexing; the API, auth flows and personal share links are not.
route('GET', '/robots.txt', (req, res, p, url) => {
  const origin = siteOrigin(req);
  const body = NO_INDEX
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nDisallow: /api/\nDisallow: /auth/\nDisallow: /hooks/\nDisallow: /s/\n\nSitemap: ${origin}/sitemap.xml\n`;
  send(res, 200, body, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
});
route('GET', '/sitemap.xml', (req, res) => {
  if (NO_INDEX) throw new HttpError(404, 'Not found');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escapeHtml(siteOrigin(req))}/</loc></url></urlset>\n`;
  send(res, 200, body, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
});

/** The site's public origin: PUBLIC_URL when set, otherwise what the request came in on. */
function siteOrigin(req) {
  if (PUBLIC_URL) return PUBLIC_URL;
  const host = String(req.headers.host || 'localhost');
  return `${isHttps(req) ? 'https' : 'http'}://${/^[a-z0-9.:[\]-]+$/i.test(host) ? host : 'localhost'}`;
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
/** index.html with absolute URLs filled in, because link previews ignore relative og:image URLs. */
function renderIndex(req, file) {
  return fs.readFileSync(file, 'utf8')
    .replaceAll('{{origin}}', escapeHtml(siteOrigin(req)))
    .replaceAll('{{robots}}', NO_INDEX ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
}

// ---------- static files ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8' };
const STATIC_DIRS = { '/shared/': path.join(ROOT, 'shared'), '/': path.join(ROOT, 'public') };

function serveStatic(req, res, pathname) {
  for (const [prefix, dir] of Object.entries(STATIC_DIRS)) {
    if (!pathname.startsWith(prefix)) continue;
    const rel = pathname.slice(prefix.length) || 'index.html';
    const file = path.join(dir, path.normalize('/' + rel));
    if (!file.startsWith(dir + path.sep)) return false;
    let stat;
    try { stat = fs.statSync(file); } catch { continue; }
    if (!stat.isFile()) continue;
    const isIndex = path.basename(file) === 'index.html' && dir === STATIC_DIRS['/'];
    const body = isIndex ? renderIndex(req, file) : null;
    const etag = isIndex
      ? `"${crypto.createHash('sha1').update(body).digest('base64url').slice(0, 16)}"`
      : `"${stat.size.toString(36)}-${Math.floor(stat.mtimeMs).toString(36)}"`;
    if (req.headers['if-none-match'] === etag) { send(res, 304, '', { ETag: etag, 'Cache-Control': 'no-cache' }); return true; }
    send(res, 200, body ?? fs.readFileSync(file), {
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      ETag: etag,
      'Content-Security-Policy': PAGE_CSP,
      ...(pathname === '/sw.js' ? { 'Service-Worker-Allowed': '/' } : {}),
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
    // Chat webhooks are server-to-server and authenticate with their own signature/token.
    if (!['GET', 'HEAD'].includes(req.method) && !url.pathname.startsWith('/hooks/')) {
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
      let params;
      try { params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])); } catch { throw new HttpError(400, 'Bad URL'); }
      return await r.handler(req, res, params, url);
    }
    if (/^\/(api|s|auth|hooks)\//.test(url.pathname)) throw new HttpError(404, 'Not found');
    const read = req.method === 'GET' || req.method === 'HEAD';
    if (read && serveStatic(req, res, url.pathname)) return;
    if (read && !path.extname(url.pathname)) return serveStatic(req, res, '/index.html') || send(res, 404, 'Not found');
    throw new HttpError(404, 'Not found');
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    if (status === 500) console.error(err);
    if (!res.headersSent) json(res, status, { error: status === 500 ? 'Server error' : err.message });
  }
});

setInterval(() => {
  q.purgeSessions.run(now());
  q.auditPurge.run(now() - 365 * 86400_000);
  expireCostumes();
}, 3600_000).unref();
q.purgeSessions.run(now());
expireCostumes();
inviteCode();
ensureSetupCode();
server.listen(PORT, HOST, () => console.log(`Likeness listening on http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}  (data: ${DATA_DIR})`));
