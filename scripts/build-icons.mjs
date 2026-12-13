#!/usr/bin/env node
// Regenerates the web icons and the social preview image in public/ from the
// real avatar renderer. Needs rsvg-convert (librsvg) on PATH:
//   brew install librsvg   |   apt install librsvg2-bin
// Usage: node scripts/build-icons.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { renderAvatar, DEFAULT_AVATAR, SKIN_TONES, HAIR_COLORS, OUTFIT_COLORS, ACCENT_COLORS } from '../shared/avatar.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'likeness-icons-'));

const BRAND = '#6366f1';
const BRAND_DARK = '#4338ca';

// The mascot: the default avatar in an amber top so it reads against the indigo tile.
const MASCOT = { ...DEFAULT_AVATAR, background: 'none', outfitColor: OUTFIT_COLORS[3] };

/** Place a rendered 200x200 avatar at (x, y) with the given size inside a parent SVG. */
function place(svg, x, y, size) {
  return svg.replace(/^<svg[^>]*>/, `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 200 200">`);
}

const gradient = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BRAND}"/><stop offset="1" stop-color="${BRAND_DARK}"/></linearGradient></defs>`;

/**
 * A square icon. `pad` is the fraction of the edge left around the avatar (maskable
 * icons need the face inside the central 80% safe zone); `radius` rounds the tile
 * (0 for full-bleed icons the platform masks itself).
 */
function iconSvg({ radius = 0.22, pad = 0.06 } = {}) {
  const s = 512;
  const r = Math.round(s * radius);
  const size = Math.round(s * (1 - pad * 2) * 1.04);
  const x = Math.round((s - size) / 2);
  const y = s - size; // shoulders sit on the bottom edge
  const avatar = place(renderAvatar(MASCOT, { expression: 'happy' }), x, y, size);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}">${gradient}` +
    `<clipPath id="c"><rect width="${s}" height="${s}" rx="${r}"/></clipPath>` +
    `<g clip-path="url(#c)"><rect width="${s}" height="${s}" fill="url(#g)"/>${avatar}</g></svg>`;
}

/** The social card shown when a Likeness link is pasted into chat or social media. */
function ogSvg() {
  const W = 1200, H = 630;
  const cast = [
    [{ ...MASCOT }, 'happy'],
    [{ ...DEFAULT_AVATAR, background: 'none', skin: SKIN_TONES[6], hairStyle: 'afro', hairColor: HAIR_COLORS[0], outfit: 'hoodie', outfitColor: OUTFIT_COLORS[1], glasses: 'round' }, 'laugh'],
    [{ ...DEFAULT_AVATAR, background: 'none', skin: SKIN_TONES[0], hairStyle: 'long', hairColor: HAIR_COLORS[8], outfit: 'collar', outfitColor: OUTFIT_COLORS[8], accentColor: ACCENT_COLORS[0], earrings: 'hoops' }, 'wink'],
    [{ ...DEFAULT_AVATAR, background: 'none', skin: SKIN_TONES[4], hairStyle: 'bun', hairColor: HAIR_COLORS[1], outfit: 'sweater', outfitColor: OUTFIT_COLORS[4], facialHair: 'beard' }, 'proud'],
  ];
  const size = 290;
  const gap = -10;
  const total = cast.length * size + (cast.length - 1) * gap;
  const x0 = (W - total) / 2;
  const people = cast.map(([cfg, expression], i) => place(renderAvatar(cfg, { expression }), x0 + i * (size + gap), H - size, size)).join('');
  const font = "font-family=\"Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif\"";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${gradient}` +
    `<rect width="${W}" height="${H}" fill="url(#g)"/>` +
    `<text x="${W / 2}" y="150" text-anchor="middle" ${font} font-size="104" font-weight="800" fill="#fff" letter-spacing="-2">Likeness</text>` +
    `<text x="${W / 2}" y="226" text-anchor="middle" ${font} font-size="40" font-weight="500" fill="#e0e7ff">Your team's private avatar and sticker studio</text>` +
    `${people}</svg>`;
}

function png(svg, width, height = width, name = `${width}x${height}`) {
  const src = path.join(TMP, `${name}.svg`);
  const dst = path.join(TMP, `${name}.png`);
  fs.writeFileSync(src, svg);
  execFileSync('rsvg-convert', ['-w', String(width), '-h', String(height), src, '-o', dst]);
  return fs.readFileSync(dst);
}

/** A .ico holding PNG images (supported by every browser since IE Vista-era). */
function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const e = 6 + i * 16;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4); // colour planes
    header.writeUInt16LE(32, e + 6); // bits per pixel
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((i) => i.data)]);
}

const rounded = iconSvg();
const fullBleed = iconSvg({ radius: 0, pad: 0.06 });
const maskable = iconSvg({ radius: 0, pad: 0.14 });

const write = (name, data) => { fs.writeFileSync(path.join(OUT, name), data); console.log(`  ${name} (${data.length} bytes)`); };

console.log('Writing to public/:');
write('favicon.svg', rounded);
write('favicon.ico', ico([16, 32, 48].map((size) => ({ size, data: png(rounded, size) }))));
write('favicon-32.png', png(rounded, 32));
write('icon-192.png', png(rounded, 192));
write('icon-512.png', png(rounded, 512));
write('icon-maskable-192.png', png(maskable, 192, 192, 'm192'));
write('icon-maskable-512.png', png(maskable, 512, 512, 'm512'));
// iOS rounds the corners itself and shows transparency as black, so this one is square and opaque.
write('apple-touch-icon.png', png(fullBleed, 180, 180, 'apple'));
write('og-image.png', png(ogSvg(), 1200, 630, 'og'));
fs.rmSync(TMP, { recursive: true, force: true });
