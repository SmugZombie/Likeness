// Test helpers: start a real Likeness server on a temp data dir and talk to it over HTTP.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export async function freePort() {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => resolve(port)); });
  });
}

export function tempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'likeness-test-'));
}

/** Start the server. Resolves once it is listening, with the setup code (if printed). */
export async function startServer(env = {}, dataDir = tempDir()) {
  const port = await freePort();
  const child = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', path.join(ROOT, 'server.js')], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', DATA_DIR: dataDir, ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let out = '';
  child.stdout.on('data', (d) => { out += d; });
  child.stderr.on('data', (d) => { out += d; });
  await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('server did not start:\n' + out)), 8000);
    const check = () => { if (out.includes('listening')) { clearTimeout(t); resolve(); } };
    child.stdout.on('data', check);
    child.on('exit', (code) => { clearTimeout(t); reject(new Error(`server exited ${code}:\n${out}`)); });
  });
  const base = `http://127.0.0.1:${port}`;
  return {
    base, port, dataDir, child,
    output: () => out,
    setupCode: () => /setup code:\s+(\S+)/.exec(out)?.[1],
    stop: () => new Promise((r) => { child.once('exit', r); child.kill(); }),
  };
}

/** A tiny cookie-keeping HTTP client. */
export function client(base) {
  const jar = new Map();
  async function req(method, url, body, headers = {}) {
    const h = { ...headers };
    if (jar.size) h.cookie = [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
    let payload;
    if (body !== undefined && typeof body !== 'string') { h['content-type'] = 'application/json'; payload = JSON.stringify(body); }
    else if (typeof body === 'string') payload = body;
    const res = await fetch(base + url, { method, headers: h, body: payload, redirect: 'manual' });
    for (const c of res.headers.getSetCookie()) {
      const [pair] = c.split(';');
      const i = pair.indexOf('=');
      const k = pair.slice(0, i), v = pair.slice(i + 1);
      if (/Max-Age=0/.test(c) || v === '') jar.delete(k); else jar.set(k, v);
    }
    const type = res.headers.get('content-type') || '';
    const data = type.includes('json') ? await res.json() : Buffer.from(await res.arrayBuffer());
    return { status: res.status, headers: res.headers, data };
  }
  return {
    jar,
    get: (u, hd) => req('GET', u, undefined, hd),
    post: (u, b, hd) => req('POST', u, b, hd),
    put: (u, b, hd) => req('PUT', u, b, hd),
    patch: (u, b, hd) => req('PATCH', u, b, hd),
    del: (u, b, hd) => req('DELETE', u, b, hd),
    req,
  };
}

// 1x1 transparent PNG
export const TINY_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
