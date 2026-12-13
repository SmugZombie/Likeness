import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { startServer, client, tempDir, TINY_PNG } from './helpers.js';

const SLACK_SECRET = 'test-slack-secret';
const MM_TOKEN = 'test-mm-token';

let srv, admin;
const pw = 'correct horse battery';

test.before(async () => {
  srv = await startServer({ SLACK_SIGNING_SECRET: SLACK_SECRET, MATTERMOST_TOKEN: MM_TOKEN, PUBLIC_URL: 'https://likeness.example' });
  admin = client(srv.base);
});
test.after(() => srv?.stop());

async function signup(c, username, inviteCode) {
  return c.post('/api/signup', { username, displayName: username, password: pw, inviteCode });
}

test('first account needs the setup code and becomes admin', async () => {
  assert.equal((await admin.get('/api/status')).data.needsSetup, true);
  assert.equal((await signup(admin, 'boss', 'wrong')).status, 403);
  const r = await signup(admin, 'boss', srv.setupCode());
  assert.equal(r.status, 201);
  assert.equal(r.data.user.isAdmin, true);
  assert.deepEqual(r.data.user.prefs, { favorites: [], recents: [], onboarded: false });
});

test('onboarded flag: set once, kept when other prefs change', async () => {
  let r = await admin.put('/api/me/prefs', { favorites: [], recents: [], onboarded: true });
  assert.equal(r.data.user.prefs.onboarded, true);
  r = await admin.put('/api/me/prefs', { favorites: ['hi'], recents: [] });
  assert.equal(r.data.user.prefs.onboarded, true);
});

test('shared invite code, invite links (single use, expiry, revoke)', async () => {
  const { data } = await admin.get('/api/admin/users');
  assert.equal(data.sharedCodeEnabled, true);
  assert.equal((await signup(client(srv.base), 'alice', data.inviteCode)).status, 201);

  const { data: { invite } } = await admin.post('/api/admin/invites', { label: 'Bob', days: 7, maxUses: 1 });
  assert.equal(invite.active, true);
  assert.equal((await signup(client(srv.base), 'bob', invite.token)).status, 201);
  const again = await signup(client(srv.base), 'bob2', invite.token);
  assert.equal(again.status, 403);
  assert.match(again.data.error, /used up/);

  const { data: { invite: inv2 } } = await admin.post('/api/admin/invites', { maxUses: 5 });
  await admin.del(`/api/admin/invites/${inv2.id}`);
  assert.equal((await signup(client(srv.base), 'carol', inv2.token)).status, 403);

  // Disable the shared code: it stops working, links still work.
  await admin.put('/api/admin/invite/shared', { enabled: false });
  assert.equal((await signup(client(srv.base), 'dave', data.inviteCode)).status, 403);
  const { data: { invite: inv3 } } = await admin.post('/api/admin/invites', {});
  assert.equal((await signup(client(srv.base), 'dave', inv3.token)).status, 201);
  await admin.put('/api/admin/invite/shared', { enabled: true });

  assert.equal((await admin.post('/api/admin/invites', { days: 0 })).status, 400);
  assert.equal((await admin.post('/api/admin/invites', { maxUses: 1.5 })).status, 400);
});

test('expired invite links are refused', async () => {
  const { data: { invite } } = await admin.post('/api/admin/invites', { days: 1 });
  const db = new DatabaseSync(path.join(srv.dataDir, 'likeness.db'));
  db.prepare('UPDATE invites SET expires_at = ? WHERE id = ?').run(Date.now() - 1000, invite.id);
  db.close();
  const r = await signup(client(srv.base), 'late', invite.token);
  assert.equal(r.status, 403);
  assert.match(r.data.error, /expired/);
});

test('favourites and recents are validated and saved', async () => {
  const r = await admin.put('/api/me/prefs', { favorites: ['hi', 'hi', 'mine-3', '<bad>', 5], recents: Array.from({ length: 100 }, (_, i) => `s${i}`) });
  assert.deepEqual(r.data.user.prefs.favorites, ['hi', 'mine-3']);
  assert.equal(r.data.user.prefs.recents.length, 60);
});

test('saved custom stickers CRUD, scoped to the owner', async () => {
  const c = await admin.post('/api/me/stickers', { name: 'Coffee run', opts: { body: 'full', pose: 'hold', prop: 'coffee', caption: 'Coffee?', captionStyle: 'bubble', evil: 1 } });
  assert.equal(c.status, 201);
  assert.equal(c.data.sticker.opts.captionStyle, 'bubble');
  assert.ok(!('evil' in c.data.sticker.opts));
  const id = c.data.sticker.id;
  const u = await admin.put(`/api/me/stickers/${id}`, { name: 'Coffee!' });
  assert.equal(u.data.sticker.name, 'Coffee!');
  assert.equal(u.data.sticker.opts.prop, 'coffee');

  const other = client(srv.base);
  await other.post('/api/login', { username: 'alice', password: pw });
  assert.equal((await other.get('/api/me/stickers')).data.stickers.length, 0);
  assert.equal((await other.put(`/api/me/stickers/${id}`, { name: 'hijack' })).status, 404);
  await other.del(`/api/me/stickers/${id}`);
  assert.equal((await admin.get('/api/me/stickers')).data.stickers.length, 1, 'other users cannot delete it');

  await admin.del(`/api/me/stickers/${id}`);
  assert.equal((await admin.get('/api/me/stickers')).data.stickers.length, 0);
  assert.equal((await admin.post('/api/me/stickers', { name: '', opts: {} })).status, 400);
});

test('wardrobe looks CRUD', async () => {
  const r = await admin.post('/api/me/looks', { name: 'Work', avatar: { hairStyle: 'locs', glasses: 'round', junk: 1 } });
  assert.equal(r.status, 201);
  assert.equal(r.data.look.avatar.hairStyle, 'locs');
  assert.ok(!('junk' in r.data.look.avatar));
  const list = (await admin.get('/api/me/looks')).data.looks;
  assert.equal(list.length, 1);
  await admin.put(`/api/me/looks/${list[0].id}`, { name: 'Office' });
  assert.equal((await admin.get('/api/me/looks')).data.looks[0].name, 'Office');
  await admin.del(`/api/me/looks/${list[0].id}`);
  assert.equal((await admin.get('/api/me/looks')).data.looks.length, 0);
});

test('saving an avatar: renders only when sharing, costume expiry', async () => {
  let r = await admin.put('/api/me/avatar', { avatar: { costume: 'santa' }, costumeUntil: Date.now() - 1000 });
  assert.equal(r.status, 400, 'past dates are refused');
  r = await admin.put('/api/me/avatar', { avatar: { costume: 'santa' }, costumeUntil: Date.now() + 86400_000 });
  assert.equal(r.status, 200);
  assert.equal(r.data.user.avatar.costume, 'santa');
  assert.ok(r.data.user.costumeUntil);
  assert.equal(r.data.user.rendersStale, true, 'no renders sent, so stale');

  // A costume without a filter/costume drops the date.
  r = await admin.put('/api/me/avatar', { avatar: { costume: 'none' }, costumeUntil: Date.now() + 86400_000 });
  assert.equal(r.data.user.costumeUntil, null);

  // Expiry sweep: costume and filter switch off.
  await admin.put('/api/me/avatar', { avatar: { costume: 'witch', filter: 'zombie' }, costumeUntil: Date.now() + 86400_000 });
  const db = new DatabaseSync(path.join(srv.dataDir, 'likeness.db'));
  db.prepare("UPDATE users SET costume_until = ? WHERE username = 'boss'").run(Date.now() - 1);
  db.close();
  const me = (await admin.get('/api/me')).data.user;
  assert.equal(me.avatar.costume, 'none');
  assert.equal(me.avatar.filter, 'none');
  assert.equal(me.costumeUntil, null);
  assert.equal(me.rendersStale, true);
});

test('share links: off by default, PNG renders, team stickers, custom SVG params', async () => {
  const me = (await admin.get('/api/me')).data.user;
  const anon = client(srv.base);
  assert.equal((await anon.get(`/s/${me.shareToken}/avatar.svg`)).status, 404);
  await admin.put('/api/me/sharing', { enabled: true });
  const svg = await anon.get(`/s/${me.shareToken}/avatar.svg`);
  assert.equal(svg.status, 200);
  assert.match(svg.headers.get('content-security-policy'), /default-src 'none'/);
  assert.equal((await anon.get(`/s/${me.shareToken}/hi.png`)).status, 404);

  const r = await admin.put('/api/me/renders', { renders: { hi: TINY_PNG, avatar: TINY_PNG, 'not-a-sticker': TINY_PNG, thanks: 'data:image/png;base64,AAAA' } });
  assert.equal(r.data.stored, 2);
  assert.equal(r.data.user.rendersStale, false);
  const png = await anon.get(`/s/${me.shareToken}/hi.png`);
  assert.equal(png.status, 200);
  assert.equal(png.headers.get('content-type'), 'image/png');

  const custom = await anon.get(`/s/${me.shareToken}/custom.svg?e=laugh&p=rocket&c=${encodeURIComponent('<b>hi</b>')}&cs=banner&cp=top&cc=ff0000`);
  const body = custom.data.toString();
  assert.match(body, /&lt;b&gt;hi&lt;\/b&gt;/);
  assert.match(body, /fill="#ff0000"/);

  await admin.post('/api/me/sharing/rotate');
  assert.equal((await anon.get(`/s/${me.shareToken}/avatar.svg`)).status, 404, 'old token dead after rotation');
});

test('team branding: colours, logo, team stickers', async () => {
  let r = await admin.put('/api/admin/team', { colors: ['#FF0000', 'red', '#00ff00', '#ff0000'] });
  assert.deepEqual(r.data.team.colors, ['#ff0000', '#00ff00']);
  assert.equal((await admin.put('/api/admin/team', { logo: 'data:image/svg+xml;base64,PHN2Zz4=' })).status, 400);
  assert.equal((await admin.put('/api/admin/team', { logo: TINY_PNG })).status, 200);
  assert.equal((await admin.put('/api/admin/team', { stickers: [{ caption: '' }] })).status, 400);
  r = await admin.put('/api/admin/team', { stickers: [{ caption: 'Go team', prop: 'logo', expression: 'proud' }, { id: 'team-x', caption: 'Standup', prop: 'clock' }] });
  assert.equal(r.data.team.stickers.length, 2);
  assert.equal(r.data.team.stickers[1].id, 'team-x');
  assert.match(r.data.team.stickers[0].id, /^team-/);

  const alice = client(srv.base);
  await alice.post('/api/login', { username: 'alice', password: pw });
  const cfg = (await alice.get('/api/config')).data;
  assert.equal(cfg.team.stickers.length, 2);
  assert.equal(cfg.team.logo, TINY_PNG);
  assert.equal((await alice.put('/api/admin/team', { colors: [] })).status, 403, 'admins only');

  // Team sticker renders are accepted, and served as SVG with the logo.
  const me = (await admin.get('/api/me')).data.user;
  const stored = await admin.put('/api/me/renders', { renders: { 'team-x': TINY_PNG } });
  assert.equal(stored.data.stored, 1);
  const tsvg = await client(srv.base).get(`/s/${me.shareToken}/${r.data.team.stickers[0].id}.svg`);
  assert.match(tsvg.data.toString(), /<image href="data:image\/png;base64,/);
});

test('team list includes join dates; export includes everything', async () => {
  const { team } = (await admin.get('/api/team')).data;
  assert.ok(team.every((t) => typeof t.createdAt === 'number'));
  await admin.post('/api/me/looks', { name: 'Weekend', avatar: {} });
  await admin.post('/api/me/stickers', { name: 'Yo', opts: { caption: 'Yo' } });
  const ex = (await admin.get('/api/me/export')).data;
  assert.equal(ex.looks.length, 1);
  assert.equal(ex.savedStickers.length, 1);
  assert.ok(ex.preferences.favorites);
});

test('audit log records admin actions; backup is a real SQLite file', async () => {
  const { entries } = (await admin.get('/api/admin/audit')).data;
  const actions = entries.map((e) => e.action);
  for (const a of ['user.signup', 'invite.create', 'invite.revoke', 'invite.shared-code', 'team.update']) assert.ok(actions.includes(a), a);
  const b = await admin.get('/api/admin/backup');
  assert.equal(b.status, 200);
  assert.equal(b.data.subarray(0, 15).toString(), 'SQLite format 3');
  assert.match(b.headers.get('content-disposition'), /likeness-backup-/);
  assert.ok((await admin.get('/api/admin/audit')).data.entries.some((e) => e.action === 'backup.download'));
  const alice = client(srv.base);
  await alice.post('/api/login', { username: 'alice', password: pw });
  assert.equal((await alice.get('/api/admin/backup')).status, 403);
});

test('cross-origin writes are blocked (webhooks excepted)', async () => {
  const r = await admin.put('/api/me/prefs', { favorites: [] }, { origin: 'https://evil.example' });
  assert.equal(r.status, 403);
});

function slackSign(body, ts = Math.floor(Date.now() / 1000)) {
  return { 'x-slack-request-timestamp': String(ts), 'x-slack-signature': 'v0=' + crypto.createHmac('sha256', SLACK_SECRET).update(`v0:${ts}:${body}`).digest('hex'), 'content-type': 'application/x-www-form-urlencoded', origin: 'https://slack.com' };
}

test('Slack slash command: signature, mapping and replies', async () => {
  const anon = client(srv.base);
  const body = new URLSearchParams({ user_name: 'boss', text: 'hi' }).toString();
  assert.equal((await anon.post('/hooks/slack', body, { ...slackSign(body), 'x-slack-signature': 'v0=bad' })).status, 401);
  assert.equal((await anon.post('/hooks/slack', body, slackSign(body, Math.floor(Date.now() / 1000) - 3600))).status, 401);

  // boss has sharing on and a stored hi.png render.
  await admin.put('/api/me/renders', { renders: { hi: TINY_PNG } });
  const r = await anon.post('/hooks/slack', body, slackSign(body));
  assert.equal(r.status, 200);
  assert.equal(r.data.response_type, 'in_channel');
  assert.match(r.data.blocks[0].image_url, /^https:\/\/likeness\.example\/s\/[\w-]+\/hi\.png$/);

  const help = new URLSearchParams({ user_name: 'boss', text: '' }).toString();
  assert.equal((await anon.post('/hooks/slack', help, slackSign(help))).data.response_type, 'ephemeral');
  const unknown = new URLSearchParams({ user_name: 'nobody', text: 'hi' }).toString();
  assert.match((await anon.post('/hooks/slack', unknown, slackSign(unknown))).data.text, /No Likeness account/);
  const off = new URLSearchParams({ user_name: 'alice', text: 'hi' }).toString();
  assert.match((await anon.post('/hooks/slack', off, slackSign(off))).data.text, /share links/);

  // Chat handle mapping.
  await admin.put('/api/me/profile', { chatHandle: '@Big.Boss' });
  const mapped = new URLSearchParams({ user_name: 'big.boss', text: 'Hi!' }).toString();
  assert.equal((await anon.post('/hooks/slack', mapped, slackSign(mapped))).data.response_type, 'in_channel');
});

test('Mattermost slash command: token', async () => {
  const anon = client(srv.base);
  const bad = new URLSearchParams({ token: 'nope', user_name: 'big.boss', text: 'hi' }).toString();
  assert.equal((await anon.post('/hooks/mattermost', bad, { 'content-type': 'application/x-www-form-urlencoded' })).status, 401);
  const good = new URLSearchParams({ token: MM_TOKEN, user_name: 'big.boss', text: 'hi' }).toString();
  const r = await anon.post('/hooks/mattermost', good, { 'content-type': 'application/x-www-form-urlencoded' });
  assert.equal(r.data.response_type, 'in_channel');
  assert.match(r.data.attachments[0].image_url, /hi\.png$/);
});

test('static PWA files are served with a CSP', async () => {
  const anon = client(srv.base);
  const m = await anon.get('/manifest.webmanifest');
  assert.equal(m.status, 200);
  assert.match(m.headers.get('content-type'), /manifest\+json/);
  const sw = await anon.get('/sw.js');
  assert.equal(sw.status, 200);
  assert.match(sw.headers.get('content-security-policy'), /worker-src 'self'/);
  assert.equal((await anon.get('/lib/gif.js')).status, 200);
  assert.equal((await anon.get('/views/editor.js')).status, 200);
  assert.equal((await anon.get('/api/nope')).status, 404);
  assert.equal((await anon.get('/auth/oidc/start')).status, 404, 'SSO off');
});

test('an old-schema database is migrated on start', async () => {
  const dir = tempDir();
  const db = new DatabaseSync(path.join(dir, 'likeness.db'));
  db.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE COLLATE NOCASE, display_name TEXT NOT NULL, pass_hash TEXT NOT NULL,
    is_admin INTEGER NOT NULL DEFAULT 0, avatar TEXT NOT NULL, share_enabled INTEGER NOT NULL DEFAULT 0, share_token TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL);`);
  db.prepare('INSERT INTO users (username, display_name, pass_hash, is_admin, avatar, share_token, created_at) VALUES (?, ?, ?, 1, ?, ?, ?)')
    .run('old', 'Old Timer', 'scrypt$00$00', '{"hairStyle":"bun"}', 'tok', Date.now());
  db.close();
  const s = await startServer({}, dir);
  try {
    const st = (await client(s.base).get('/api/status')).data;
    assert.equal(st.needsSetup, false);
    const check = new DatabaseSync(path.join(dir, 'likeness.db'));
    const cols = check.prepare('PRAGMA table_info(users)').all().map((c) => c.name);
    check.close();
    for (const c of ['prefs', 'oidc_sub', 'costume_until', 'renders_stale', 'chat_handle']) assert.ok(cols.includes(c), c);
  } finally { await s.stop(); }
});

test('SEO: absolute share-card URLs, robots.txt, sitemap, icons', async () => {
  const page = await fetch(`${srv.base}/`).then((r) => r.text());
  assert.match(page, /<meta property="og:image" content="https:\/\/likeness\.example\/og-image\.png">/);
  assert.match(page, /<link rel="canonical" href="https:\/\/likeness\.example\/">/);
  assert.match(page, /<meta name="robots" content="index, follow/);
  assert.doesNotMatch(page, /\{\{/);
  const robots = await fetch(`${srv.base}/robots.txt`);
  assert.equal(robots.status, 200);
  const txt = await robots.text();
  assert.match(txt, /Disallow: \/api\//);
  assert.match(txt, /Disallow: \/s\//);
  assert.match(txt, /Sitemap: https:\/\/likeness\.example\/sitemap\.xml/);
  assert.match(await fetch(`${srv.base}/sitemap.xml`).then((r) => r.text()), /<loc>https:\/\/likeness\.example\/<\/loc>/);
  for (const f of ['/favicon.ico', '/favicon.svg', '/apple-touch-icon.png', '/icon-maskable-512.png', '/og-image.png']) {
    assert.equal((await fetch(`${srv.base}${f}`)).status, 200, f);
  }
  const manifest = await fetch(`${srv.base}/manifest.webmanifest`).then((r) => r.json());
  assert.ok(manifest.icons.some((i) => i.purpose === 'maskable'));
});

test('NO_INDEX keeps search engines out', async () => {
  const other = await startServer({ NO_INDEX: 'true' });
  try {
    const res = await fetch(`${other.base}/`);
    assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow');
    assert.match(await res.text(), /<meta name="robots" content="noindex, nofollow">/);
    assert.equal(await fetch(`${other.base}/robots.txt`).then((r) => r.text()), 'User-agent: *\nDisallow: /\n');
    assert.equal((await fetch(`${other.base}/sitemap.xml`)).status, 404);
  } finally { other.stop(); }
});
