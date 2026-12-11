// Animated PNG assembler: takes same-sized PNG frames (e.g. from canvas.toBlob) and stitches them into
// one looping APNG. Unlike GIF, APNG keeps full 8-bit transparency, so edges stay smooth on any background.
import { crc32 } from './zip.js';

const SIG = [137, 80, 78, 71, 13, 10, 26, 10];

function chunks(png) {
  const dv = new DataView(png.buffer, png.byteOffset, png.byteLength);
  for (let i = 0; i < 8; i++) if (png[i] !== SIG[i]) throw new Error('Not a PNG');
  const out = [];
  for (let p = 8; p < png.length;) {
    const len = dv.getUint32(p);
    const type = String.fromCharCode(png[p + 4], png[p + 5], png[p + 6], png[p + 7]);
    out.push({ type, data: png.subarray(p + 8, p + 8 + len) });
    p += 12 + len;
  }
  return out;
}

function chunk(type, data) {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

const u32 = (dv, o, v) => dv.setUint32(o, v);
const u16 = (dv, o, v) => dv.setUint16(o, v);

/**
 * @param {Uint8Array[]} frames PNG files, all the same width and height
 * @param {number} delayMs per frame
 * @returns {Uint8Array} APNG file
 */
export function assembleApng(frames, delayMs = 80) {
  if (!frames.length) throw new Error('No frames');
  const parsed = frames.map(chunks);
  const ihdr = parsed[0].find((c) => c.type === 'IHDR').data;
  const width = new DataView(ihdr.buffer, ihdr.byteOffset).getUint32(0);
  const height = new DataView(ihdr.buffer, ihdr.byteOffset).getUint32(4);
  const parts = [Uint8Array.from(SIG), chunk('IHDR', ihdr)];

  const actl = new Uint8Array(8);
  u32(new DataView(actl.buffer), 0, frames.length);
  u32(new DataView(actl.buffer), 4, 0); // loop forever
  parts.push(chunk('acTL', actl));

  // Copy ancillary chunks that must precede image data (palette, gamma, colour space…) from frame 0.
  for (const c of parsed[0]) if (['PLTE', 'tRNS', 'gAMA', 'cHRM', 'sRGB', 'iCCP', 'sBIT', 'pHYs'].includes(c.type)) parts.push(chunk(c.type, c.data));

  let seq = 0;
  parsed.forEach((list, i) => {
    const h = list.find((c) => c.type === 'IHDR').data;
    if (new DataView(h.buffer, h.byteOffset).getUint32(0) !== width || new DataView(h.buffer, h.byteOffset).getUint32(4) !== height) throw new Error('Frames differ in size');
    const fctl = new Uint8Array(26);
    const dv = new DataView(fctl.buffer);
    u32(dv, 0, seq++);
    u32(dv, 4, width); u32(dv, 8, height);
    u32(dv, 12, 0); u32(dv, 16, 0);
    u16(dv, 20, Math.max(1, Math.round(delayMs))); u16(dv, 22, 1000);
    fctl[24] = 1; // dispose: clear to transparent
    fctl[25] = 0; // blend: replace
    parts.push(chunk('fcTL', fctl));
    for (const c of list.filter((x) => x.type === 'IDAT')) {
      if (i === 0) { parts.push(chunk('IDAT', c.data)); continue; }
      const d = new Uint8Array(4 + c.data.length);
      new DataView(d.buffer).setUint32(0, seq++);
      d.set(c.data, 4);
      parts.push(chunk('fdAT', d));
    }
  });
  parts.push(chunk('IEND', new Uint8Array(0)));

  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let p = 0;
  for (const part of parts) { out.set(part, p); p += part.length; }
  return out;
}
