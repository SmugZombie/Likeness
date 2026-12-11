// Minimal OpenID Connect client (authorization code flow + PKCE). No dependencies.
// Talks only to the identity provider you configure (Authentik, Keycloak, Entra ID, Google Workspace…).
import crypto from 'node:crypto';

const b64url = (buf) => Buffer.from(buf).toString('base64url');
const ALGS = {
  RS256: ['sha256'], RS384: ['sha384'], RS512: ['sha512'],
  PS256: ['sha256', 'pss'], PS384: ['sha384', 'pss'], PS512: ['sha512', 'pss'],
  ES256: ['sha256', 'ec'], ES384: ['sha384', 'ec'], ES512: ['sha512', 'ec'],
  HS256: ['sha256', 'hmac'], HS384: ['sha384', 'hmac'], HS512: ['sha512', 'hmac'],
};

export class OidcError extends Error {}

export function createOidc({ issuer, clientId, clientSecret, redirectUri, scopes = 'openid profile email', fetchImpl = fetch }) {
  const base = issuer.replace(/\/+$/, '');
  let meta = null;
  let jwks = null, jwksAt = 0;

  async function getJson(url, init) {
    const r = await fetchImpl(url, { ...init, signal: AbortSignal.timeout(10_000) });
    const body = await r.json().catch(() => null);
    if (!r.ok || !body) throw new OidcError(`Identity provider request failed (${r.status})`);
    return body;
  }

  async function discover() {
    if (meta) return meta;
    const m = await getJson(`${base}/.well-known/openid-configuration`);
    if (String(m.issuer).replace(/\/+$/, '') !== base) throw new OidcError('Issuer in discovery document does not match OIDC_ISSUER');
    for (const k of ['authorization_endpoint', 'token_endpoint', 'jwks_uri']) if (!m[k]) throw new OidcError(`Discovery document is missing ${k}`);
    meta = m;
    return meta;
  }

  async function keys(force = false) {
    if (!jwks || force || Date.now() - jwksAt > 3600_000) {
      jwks = (await getJson((await discover()).jwks_uri)).keys || [];
      jwksAt = Date.now();
    }
    return jwks;
  }

  /** Start a login. Store state/nonce/verifier server-side, keyed by state. */
  async function authorizationUrl({ state, nonce, verifier }) {
    const m = await discover();
    const challenge = b64url(crypto.createHash('sha256').update(verifier).digest());
    const u = new URL(m.authorization_endpoint);
    u.searchParams.set('response_type', 'code');
    u.searchParams.set('client_id', clientId);
    u.searchParams.set('redirect_uri', redirectUri);
    u.searchParams.set('scope', scopes);
    u.searchParams.set('state', state);
    u.searchParams.set('nonce', nonce);
    u.searchParams.set('code_challenge', challenge);
    u.searchParams.set('code_challenge_method', 'S256');
    return u.toString();
  }

  async function exchange(code, verifier) {
    const m = await discover();
    const body = new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirectUri, code_verifier: verifier, client_id: clientId });
    const headers = { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' };
    if (clientSecret) headers.Authorization = 'Basic ' + Buffer.from(`${encodeURIComponent(clientId)}:${encodeURIComponent(clientSecret)}`).toString('base64');
    const tok = await getJson(m.token_endpoint, { method: 'POST', headers, body });
    if (!tok.id_token) throw new OidcError('Identity provider did not return an ID token');
    return tok;
  }

  async function verifyIdToken(idToken, nonce) {
    const m = await discover();
    const parts = String(idToken).split('.');
    if (parts.length !== 3) throw new OidcError('Malformed ID token');
    let header, claims;
    try {
      header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
      claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    } catch { throw new OidcError('Malformed ID token'); }
    const alg = ALGS[header.alg];
    if (!alg) throw new OidcError(`Unsupported ID token algorithm ${header.alg}`);
    const data = Buffer.from(`${parts[0]}.${parts[1]}`);
    const sig = Buffer.from(parts[2], 'base64url');
    let ok;
    if (alg[1] === 'hmac') {
      if (!clientSecret) throw new OidcError('HMAC-signed ID token needs OIDC_CLIENT_SECRET');
      const mac = crypto.createHmac(alg[0], clientSecret).update(data).digest();
      ok = mac.length === sig.length && crypto.timingSafeEqual(mac, sig);
    } else {
      const find = (list) => list.find((k) => (!header.kid || k.kid === header.kid) && (!k.use || k.use === 'sig') && k.kty !== 'oct');
      let jwk = find(await keys());
      if (!jwk) jwk = find(await keys(true)); // key rotation
      if (!jwk) throw new OidcError('No matching signing key at the identity provider');
      const key = crypto.createPublicKey({ key: jwk, format: 'jwk' });
      const opts = alg[1] === 'pss' ? { key, padding: crypto.constants.RSA_PKCS1_PSS_PADDING, saltLength: crypto.constants.RSA_PSS_SALTLEN_DIGEST }
        : alg[1] === 'ec' ? { key, dsaEncoding: 'ieee-p1363' } : key;
      ok = crypto.verify(alg[0], data, opts, sig);
    }
    if (!ok) throw new OidcError('ID token signature is invalid');
    const now = Math.floor(Date.now() / 1000);
    const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (String(claims.iss).replace(/\/+$/, '') !== String(m.issuer).replace(/\/+$/, '')) throw new OidcError('ID token issuer mismatch');
    if (!aud.includes(clientId)) throw new OidcError('ID token audience mismatch');
    if (aud.length > 1 && claims.azp && claims.azp !== clientId) throw new OidcError('ID token azp mismatch');
    if (typeof claims.exp !== 'number' || claims.exp < now - 60) throw new OidcError('ID token expired');
    if (typeof claims.iat === 'number' && claims.iat > now + 300) throw new OidcError('ID token issued in the future');
    if (claims.nonce !== nonce) throw new OidcError('ID token nonce mismatch');
    if (!claims.sub) throw new OidcError('ID token has no subject');
    return claims;
  }

  return { discover, authorizationUrl, exchange, verifyIdToken };
}
