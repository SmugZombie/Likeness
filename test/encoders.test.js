import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { createZip, crc32 } from '../public/lib/zip.js';
import { encodeGif, lzw, applyMatte } from '../public/lib/gif.js';
import { assembleApng } from '../public/lib/apng.js';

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

// A minimal valid RGBA PNG (w x h, one solid colour), built with zlib, to feed the APNG assembler.
function solidPng(w, h, rgba) {
  const chunk = (type, data) => {
    const b = Buffer.alloc(12 + data.length);
    b.writeUInt32BE(data.length, 0); b.write(type, 4, 'latin1'); data.copy(b, 8);
    b.writeUInt32BE(crc32(b.subarray(4, 8 + data.length)), 8 + data.length);
    return b;
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw.set(rgba, y * (w * 4 + 1) + 1 + x * 4);
  return new Uint8Array(Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}

function readChunks(buf) {
  const b = Buffer.from(buf), out = [];
  for (let p = 8; p < b.length;) {
    const len = b.readUInt32BE(p), type = b.toString('latin1', p + 4, p + 8);
    assert.equal(b.readUInt32BE(p + 8 + len), crc32(b.subarray(p + 4, p + 8 + len)), `CRC of ${type}`);
    out.push({ type, data: b.subarray(p + 8, p + 8 + len) });
    p += 12 + len;
  }
  return out;
}

test('apng: acTL, fcTL/fdAT sequence numbers and frame data', () => {
  const frames = [solidPng(4, 3, [255, 0, 0, 255]), solidPng(4, 3, [0, 255, 0, 128]), solidPng(4, 3, [0, 0, 255, 0])];
  const apng = assembleApng(frames, 80);
  const chunks = readChunks(apng);
  assert.deepEqual(chunks.map((c) => c.type), ['IHDR', 'acTL', 'fcTL', 'IDAT', 'fcTL', 'fdAT', 'fcTL', 'fdAT', 'IEND']);
  const actl = chunks[1].data;
  assert.equal(actl.readUInt32BE(0), 3);
  assert.equal(actl.readUInt32BE(4), 0);
  const seqs = chunks.filter((c) => c.type === 'fcTL' || c.type === 'fdAT').map((c) => c.data.readUInt32BE(0));
  assert.deepEqual(seqs, [0, 1, 2, 3, 4]);
  const fctl = chunks[2].data;
  assert.equal(fctl.readUInt32BE(4), 4); assert.equal(fctl.readUInt32BE(8), 3);
  assert.equal(fctl.readUInt16BE(20) / fctl.readUInt16BE(22), 0.08);
  // The second frame's pixels decode back to semi-transparent green.
  const px = zlib.inflateSync(chunks[5].data.subarray(4));
  assert.deepEqual([...px.subarray(1, 5)], [0, 255, 0, 128]);
  assert.throws(() => assembleApng([frames[0], solidPng(2, 2, [0, 0, 0, 0])]), /differ/);
});

test('gif matte blends soft edges and drops near-transparent pixels', () => {
  const px = new Uint8ClampedArray([255, 0, 0, 255, 255, 255, 255, 128, 10, 10, 10, 10]);
  const out = applyMatte(px, [0, 0, 0]);
  assert.deepEqual([...out.subarray(0, 4)], [255, 0, 0, 255]);
  assert.deepEqual([...out.subarray(4, 8)], [128, 128, 128, 255]);
  assert.equal(out[11], 0);
});
