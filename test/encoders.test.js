import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { createZip, crc32 } from '../public/lib/zip.js';
import { encodeGif, lzw } from '../public/lib/gif.js';

test('crc32 matches zlib', () => {
  const data = new TextEncoder().encode('The quick brown fox jumps over the lazy dog');
  assert.equal(crc32(data), zlib.crc32(data));
});

test('zip: central directory lists every file with correct CRC and offsets', () => {
  const files = [
    { name: 'a.txt', data: new TextEncoder().encode('hello') },
    { name: 'dir/émoji.png', data: new Uint8Array(1000).map((_, i) => i & 255) },
  ];
  const zip = createZip(files);
  const dv = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  const eocd = zip.length - 22;
  assert.equal(dv.getUint32(eocd, true), 0x06054b50);
  assert.equal(dv.getUint16(eocd + 10, true), 2);
  let p = dv.getUint32(eocd + 16, true);
  for (const f of files) {
    assert.equal(dv.getUint32(p, true), 0x02014b50);
    const crc = dv.getUint32(p + 16, true), size = dv.getUint32(p + 20, true), nameLen = dv.getUint16(p + 28, true), off = dv.getUint32(p + 42, true);
    assert.equal(new TextDecoder().decode(zip.subarray(p + 46, p + 46 + nameLen)), f.name);
    assert.equal(size, f.data.length);
    assert.equal(crc, crc32(f.data));
    assert.equal(dv.getUint32(off, true), 0x04034b50);
    const localName = dv.getUint16(off + 26, true);
    assert.deepEqual(zip.subarray(off + 30 + localName, off + 30 + localName + size), f.data);
    p += 46 + nameLen;
  }
});

// Reference GIF LZW decoder (straight from the spec) to check the encoder.
function lzwDecode(bytes, minCodeSize) {
  const clear = 1 << minCodeSize, eoi = clear + 1;
  let codeSize = minCodeSize + 1, dict = [], prev = null;
  const reset = () => { dict = Array.from({ length: clear }, (_, i) => [i]); dict.push(null, null); codeSize = minCodeSize + 1; prev = null; };
  reset();
  const out = [];
  let bit = 0;
  const read = () => {
    let v = 0;
    for (let i = 0; i < codeSize; i++, bit++) v |= ((bytes[bit >> 3] >> (bit & 7)) & 1) << i;
    return v;
  };
  for (;;) {
    const code = read();
    if (code === clear) { reset(); continue; }
    if (code === eoi) break;
    let entry;
    if (code < dict.length && dict[code]) entry = dict[code];
    else if (code === dict.length && prev) entry = [...prev, prev[0]];
    else throw new Error(`bad code ${code} (dict ${dict.length})`);
    out.push(...entry);
    if (prev) dict.push([...prev, entry[0]]);
    prev = entry;
    if (dict.length === 1 << codeSize && codeSize < 12) codeSize++;
  }
  return out;
}

test('gif LZW round-trips, including table resets', () => {
  let seed = 7;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (const [n, colours] of [[1, 2], [500, 4], [20000, 256], [100000, 40]]) {
    const idx = Uint8Array.from({ length: n }, () => Math.floor(rnd() * colours));
    assert.deepEqual(lzwDecode(lzw(idx, 8), 8), [...idx], `n=${n}`);
  }
  const runs = new Uint8Array(50000).map((_, i) => Math.floor(i / 97) % 7);
  assert.deepEqual(lzwDecode(lzw(runs, 8), 8), [...runs]);
});

test('gif file structure', () => {
  const w = 20, h = 10;
  const frames = [0, 1, 2].map((f) => {
    const px = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) { px[i * 4] = f * 80; px[i * 4 + 1] = i % 255; px[i * 4 + 2] = 50; px[i * 4 + 3] = i % 7 ? 255 : 0; }
    return px;
  });
  const gif = encodeGif({ width: w, height: h, frames, delayMs: 100 });
  assert.equal(new TextDecoder().decode(gif.subarray(0, 6)), 'GIF89a');
  assert.equal(gif[6] | (gif[7] << 8), w);
  assert.equal(gif[8] | (gif[9] << 8), h);
  assert.equal(gif[gif.length - 1], 0x3b);
  assert.ok(new TextDecoder().decode(gif).includes('NETSCAPE2.0'));
  let gce = 0;
  for (let i = 0; i < gif.length - 1; i++) if (gif[i] === 0x21 && gif[i + 1] === 0xf9) gce++;
  assert.equal(gce, 3, 'one graphic control block per frame');
});
