// SSO end to end against a mock OpenID Connect provider (real RS256 signatures, PKCE checked).
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import { startServer, client, freePort } from './helpers.js';

const CLIENT_ID = 'likeness-test';
const CLIENT_SECRET = 'shh';

async function mockIdp() {
  const port = await freePort();
  const issuer = `http://127.0.0.1:${port}`;
  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const rogue = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey;
  const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'k1', use: 'sig', alg: 'RS256' };
  const codes = new Map(); // code -> { claims, challenge, signWith }
  const sign = (claims, key = privateKey, kid = 'k1') => {
    const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
    const data = `${enc({ alg: 'RS256', typ: 'JWT', kid })}.${enc(claims)}`;
    return `${data}.${crypto.sign('sha256', Buffer.from(data), key).toString('base64url')}`;
  };
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, issuer);
    const send = (status, body) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };
    if (url.pathname === '/.well-known/openid-configuration') {
      return send(200, { issuer, authorization_endpoint: `${issuer}/authorize`, token_endpoint: `${issuer}/token`, jwks_uri: `${issuer}/jwks` });
    }
    if (url.pathname === '/jwks') return send(200, { keys: [jwk] });
    if (url.pathname === '/token' && req.method === 'POST') {
      let raw = '';
      for await (const c of req) raw += c;
      const f = new URLSearchParams(raw);
      const auth = Buffer.from(String(req.headers.authorization || '').replace(/^Basic /, ''), 'base64').toString();
      if (auth !== `${CLIENT_ID}:${CLIENT_SECRET}`) return send(401, { error: 'invalid_client' });
      const entry = codes.get(f.get('code'));
      if (!entry) return send(400, { error: 'invalid_grant' });
      const challenge = crypto.createHash('sha256').update(f.get('code_verifier') || '').digest('base64url');
      if (challenge !== entry.challenge) return send(400, { error: 'invalid_grant', error_description: 'PKCE failed' });
      return send(200, { access_token: 'x', token_type: 'Bearer', id_token: sign(entry.claims, entry.signWith || privateKey) });
    }
    send(404, {});
  });
  await new Promise((r) => server.listen(port, '127.0.0.1', r));
  return { issuer, codes, close: () => new Promise((r) => server.close(r)), rogue };
}

let idp, srv;
test.before(async () => {
  idp = await mockIdp();
  srv = await startServer({
    OIDC_ISSUER: idp.issuer, OIDC_CLIENT_ID: CLIENT_ID, OIDC_CLIENT_SECRET: CLIENT_SECRET,
    PUBLIC_URL: 'http://likeness.test', OIDC_ADMIN_GROUP: 'likeness-admins', OIDC_LABEL: 'Sign in with Acme',
  });
});
test.after(async () => { await srv?.stop(); await idp?.close(); });

/** Run the browser side of a login: start, have the IdP issue a code for `claims`, call back. */
async function login(c, claims, { tamper, signWith, startPath = '/auth/oidc/start' } = {}) {
  const start = await c.get(startPath);
  assert.equal(start.status, 302);
  const auth = new URL(start.headers.get('location'));
  assert.equal(auth.origin + auth.pathname, `${idp.issuer}/authorize`);
  assert.equal(auth.searchParams.get('code_challenge_method'), 'S256');
  assert.equal(auth.searchParams.get('redirect_uri'), 'http://likeness.test/auth/oidc/callback');
  const code = crypto.randomBytes(8).toString('hex');
  const now = Math.floor(Date.now() / 1000);
  idp.codes.set(code, {
    challenge: auth.searchParams.get('code_challenge'),
    claims: { iss: idp.issuer, aud: CLIENT_ID, iat: now, exp: now + 300, nonce: auth.searchParams.get('nonce'), ...claims },
    signWith,
  });
  const state = tamper === 'state' ? 'wrong' : auth.searchParams.get('state');
  return c.get(`/auth/oidc/callback?code=${code}&state=${encodeURIComponent(state)}`);
}

test('status advertises SSO', async () => {
  const st = (await client(srv.base).get('/api/status')).data;
  assert.deepEqual(st.sso, { label: 'Sign in with Acme' });
});

test('first SSO user must be in the admin group (no setup code race)', async () => {
  const c = client(srv.base);
  const r = await login(c, { sub: 'u0', preferred_username: 'mallory' });
  assert.equal(r.status, 302);
  assert.match(r.headers.get('location'), /sso_error=/);
  assert.equal((await c.get('/api/me')).status, 401);
});

test('admin-group user signs in, account is created and becomes admin', async () => {
  const c = client(srv.base);
  const r = await login(c, { sub: 'u1', preferred_username: 'Ada.Lovelace', name: 'Ada Lovelace', groups: ['likeness-admins'] });
  assert.equal(r.status, 302);
  assert.equal(r.headers.get('location'), '/#/stickers');
  const me = (await c.get('/api/me')).data.user;
  assert.equal(me.username, 'ada.lovelace');
  assert.equal(me.displayName, 'Ada Lovelace');
  assert.equal(me.isAdmin, true);
  assert.equal(me.hasSso, true);
  // Second sign-in reuses the same account.
  const c2 = client(srv.base);
  await login(c2, { sub: 'u1', preferred_username: 'renamed' });
  assert.equal((await c2.get('/api/me')).data.user.id, me.id);
});

test('regular user gets a unique username and is not admin', async () => {
  const c = client(srv.base);
  await login(c, { sub: 'u2', preferred_username: 'ada.lovelace' });
  const me = (await c.get('/api/me')).data.user;
  assert.equal(me.username, 'ada.lovelace2');
  assert.equal(me.isAdmin, false);
});

test('tampered state, bad signature, wrong audience and wrong nonce are rejected', async () => {
  for (const [opts, claims] of [
    [{ tamper: 'state' }, { sub: 'x1' }],
    [{ signWith: idp.rogue }, { sub: 'x2' }],
    [{}, { sub: 'x3', aud: 'someone-else' }],
    [{}, { sub: 'x4', nonce: 'replayed' }],
    [{}, { sub: 'x5', exp: Math.floor(Date.now() / 1000) - 3600 }],
  ]) {
    const c = client(srv.base);
    const r = await login(c, claims, opts);
    assert.match(r.headers.get('location'), /sso_error=/, JSON.stringify(claims));
    assert.equal((await c.get('/api/me')).status, 401);
  }
});

test('linking SSO to an existing password account', async () => {
  // Admin (SSO) creates an invite; a password user signs up, then links SSO.
  const adminC = client(srv.base);
  await login(adminC, { sub: 'u1' });
  const { invite } = (await adminC.post('/api/admin/invites', {})).data;
  const c = client(srv.base);
  assert.equal((await c.post('/api/signup', { username: 'grace', displayName: 'Grace', password: 'long enough pw', inviteCode: invite.token })).status, 201);
  const r = await login(c, { sub: 'u3' }, { startPath: '/auth/oidc/start?link=1' });
  assert.equal(r.headers.get('location'), '/#/settings');
  assert.equal((await c.get('/api/me')).data.user.hasSso, true);
  // Signing in with that SSO identity now lands in grace's account.
  const c2 = client(srv.base);
  await login(c2, { sub: 'u3' });
  assert.equal((await c2.get('/api/me')).data.user.username, 'grace');
  // An identity already linked elsewhere cannot be linked again.
  const other = client(srv.base);
  await login(other, { sub: 'u2' });
  const clash = await login(other, { sub: 'u3' }, { startPath: '/auth/oidc/start?link=1' });
  assert.match(decodeURIComponent(clash.headers.get('location')), /already linked/);
});
