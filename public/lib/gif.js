// Minimal animated GIF encoder: one global 255-colour palette (popularity-based, which suits flat
// cartoon art), 1-bit transparency, looping. Pure JS, works in the browser and in Node.

/**
 * @param {{width:number, height:number, frames: Uint8ClampedArray[]|Uint8Array[], delayMs?: number, matte?: number[]}} input
 *   frames are RGBA pixel arrays (like ImageData.data), all the same size. `matte` is an [r,g,b] edge colour.
 * @returns {Uint8Array} GIF file bytes
 */
export function encodeGif({ width, height, frames, delayMs = 80, matte = null }) {
  if (!frames.length) throw new Error('No frames');
  // GIF transparency is on/off. Blending soft edges against the colour the GIF will be shown on
  // (e.g. a chat app's dark background) avoids jagged light or dark halos.
  if (matte) frames = frames.map((px) => applyMatte(px, matte));
  const { palette, lookup } = buildPalette(frames);
  const TRANSPARENT = 255;
  const out = new ByteWriter();

  out.str('GIF89a');
  out.u16(width); out.u16(height);
  out.u8(0xf7); // global colour table, 8 bits/colour, 256 entries
  out.u8(TRANSPARENT); out.u8(0);
  for (let i = 0; i < 256; i++) {
    const c = palette[i] || [0, 0, 0];
    out.u8(c[0]); out.u8(c[1]); out.u8(c[2]);
  }
  // Loop forever (NETSCAPE2.0 application extension).
  out.bytes([0x21, 0xff, 0x0b]); out.str('NETSCAPE2.0'); out.bytes([3, 1, 0, 0, 0]);

  const delay = Math.max(2, Math.round(delayMs / 10));
  const indices = new Uint8Array(width * height);
  for (const px of frames) {
    for (let i = 0, j = 0; i < indices.length; i++, j += 4) {
      indices[i] = px[j + 3] < 128 ? TRANSPARENT : lookup(px[j], px[j + 1], px[j + 2]);
    }
    // Graphic control: dispose to background so transparent frames don't smear, transparent index.
    out.bytes([0x21, 0xf9, 4, (2 << 2) | 1]); out.u16(delay); out.u8(TRANSPARENT); out.u8(0);
    out.u8(0x2c); out.u16(0); out.u16(0); out.u16(width); out.u16(height); out.u8(0);
    out.u8(8);
    const data = lzw(indices, 8);
    for (let i = 0; i < data.length; i += 255) {
      const n = Math.min(255, data.length - i);
      out.u8(n); out.bytes(data.subarray(i, i + n));
    }
    out.u8(0);
  }
  out.u8(0x3b);
  return out.result();
}

/** Composite partially transparent pixels over `matte` ([r,g,b]); nearly transparent ones become fully transparent. */
export function applyMatte(px, [mr, mg, mb]) {
  const out = new Uint8ClampedArray(px.length);
  for (let j = 0; j < px.length; j += 4) {
    const a = px[j + 3];
    if (a < 24) continue; // stays transparent
    const t = a / 255;
    out[j] = px[j] * t + mr * (1 - t);
    out[j + 1] = px[j + 1] * t + mg * (1 - t);
    out[j + 2] = px[j + 2] * t + mb * (1 - t);
    out[j + 3] = 255;
  }
  return out;
}

function buildPalette(frames) {
  // Count colours in 5-bit-per-channel bins, keep the 255 most common (index 255 is transparent).
  const count = new Uint32Array(32768), sr = new Float64Array(32768), sg = new Float64Array(32768), sb = new Float64Array(32768);
  for (const px of frames) {
    for (let j = 0; j < px.length; j += 4) {
      if (px[j + 3] < 128) continue;
      const bin = ((px[j] >> 3) << 10) | ((px[j + 1] >> 3) << 5) | (px[j + 2] >> 3);
      count[bin]++; sr[bin] += px[j]; sg[bin] += px[j + 1]; sb[bin] += px[j + 2];
    }
  }
  const bins = [];
  for (let b = 0; b < 32768; b++) if (count[b]) bins.push(b);
  bins.sort((a, b) => count[b] - count[a]);
  const palette = bins.slice(0, 255).map((b) => [Math.round(sr[b] / count[b]), Math.round(sg[b] / count[b]), Math.round(sb[b] / count[b])]);
  if (!palette.length) palette.push([0, 0, 0]);
  const cache = new Int16Array(32768).fill(-1);
  const lookup = (r, g, b) => {
    const bin = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let idx = cache[bin];
    if (idx >= 0) return idx;
    let best = 0, bestD = Infinity;
    for (let i = 0; i < palette.length; i++) {
      const [pr, pg, pb] = palette[i];
      const d = (pr - r) ** 2 * 3 + (pg - g) ** 2 * 4 + (pb - b) ** 2 * 2;
      if (d < bestD) { bestD = d; best = i; }
    }
    cache[bin] = best;
    return best;
  };
  return { palette, lookup };
}

export function lzw(indices, minCodeSize) {
  const clear = 1 << minCodeSize, eoi = clear + 1;
  const out = [];
  let cur = 0, shift = 0;
  let codeSize = minCodeSize + 1, next = eoi + 1;
  let table = new Map();
  const emit = (code) => {
    cur |= code << shift; shift += codeSize;
    while (shift >= 8) { out.push(cur & 0xff); cur >>>= 8; shift -= 8; }
  };
  emit(clear);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = (prefix << 8) | k;
    const hit = table.get(key);
    if (hit !== undefined) { prefix = hit; continue; }
    emit(prefix);
    if (next === 4096) {
      emit(clear);
      table = new Map(); next = eoi + 1; codeSize = minCodeSize + 1;
    } else {
      if (next >= 1 << codeSize) codeSize++;
      table.set(key, next++);
    }
    prefix = k;
  }
  emit(prefix);
  emit(eoi);
  if (shift > 0) out.push(cur & 0xff);
  return Uint8Array.from(out);
}

class ByteWriter {
  constructor() { this.buf = new Uint8Array(1 << 16); this.n = 0; }
  grow(k) {
    if (this.n + k <= this.buf.length) return;
    const b = new Uint8Array(Math.max(this.buf.length * 2, this.n + k));
    b.set(this.buf.subarray(0, this.n)); this.buf = b;
  }
  u8(v) { this.grow(1); this.buf[this.n++] = v & 0xff; }
  u16(v) { this.u8(v); this.u8(v >> 8); }
  bytes(a) { this.grow(a.length); this.buf.set(a, this.n); this.n += a.length; }
  str(s) { for (const ch of s) this.u8(ch.charCodeAt(0)); }
  result() { return this.buf.slice(0, this.n); }
}
