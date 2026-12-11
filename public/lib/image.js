// Image export, all local in the browser: SVG -> canvas -> PNG / WebP / GIF, zip packs, clipboard, share sheet.
import { h, toast } from './dom.js';
import { encodeGif } from './gif.js';
import { createZip } from './zip.js';

const viewBox = (svg) => {
  const [, , vw, vh] = (/viewBox="([^"]+)"/.exec(svg)?.[1] || '0 0 200 200').split(' ').map(Number);
  return { vw, vh };
};

/**
 * Rasterise an SVG string. With `square`, the image is centred in a square canvas (for emoji).
 * @returns {Promise<HTMLCanvasElement>}
 */
export async function svgToCanvas(svg, width = 512, { square = false } = {}) {
  const { vw, vh } = viewBox(svg);
  const ratio = vh / vw;
  const drawW = square ? Math.round(width * Math.min(1, 1 / ratio)) : width;
  const drawH = square ? Math.round(drawW * ratio) : Math.round(width * ratio);
  // Give the SVG explicit pixel dimensions so every browser rasterises it at full size.
  const sized = svg.replace(/<svg ([^>]*?)(?: width="[^"]*" height="[^"]*")?>/, `<svg $1 width="${drawW}" height="${drawH}">`);
  const url = URL.createObjectURL(new Blob([sized], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = square ? width : drawW;
    canvas.height = square ? width : drawH;
    canvas.getContext('2d').drawImage(img, (canvas.width - drawW) / 2, (canvas.height - drawH) / 2, drawW, drawH);
    return canvas;
  } finally { URL.revokeObjectURL(url); }
}

const canvasBlob = (canvas, type = 'image/png', quality) => new Promise((r) => canvas.toBlob(r, type, quality));
export const svgToPngBlob = async (svg, width = 512, o) => canvasBlob(await svgToCanvas(svg, width, o));
export const blobToDataUrl = (b) => new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });

export const FRAME_COUNT = 12;
/** Render an animated sticker to GIF. `frameSvg(t)` returns the SVG for loop position t (0..1). */
export async function framesToGif(frameSvg, width = 256, frames = FRAME_COUNT, delayMs = 80) {
  const pixels = [];
  let w = 0, ht = 0;
  for (let i = 0; i < frames; i++) {
    const c = await svgToCanvas(frameSvg(i / frames), width);
    w = c.width; ht = c.height;
    pixels.push(c.getContext('2d').getImageData(0, 0, w, ht).data);
  }
  return new Blob([encodeGif({ width: w, height: ht, frames: pixels, delayMs })], { type: 'image/gif' });
}

/**
 * Produce an export in the chosen format.
 * @param {{svg:string, frameSvg?:(t:number)=>string, format:'png'|'webp'|'svg'|'gif', width:number}} o
 */
export async function exportBlob({ svg, frameSvg, format, width }) {
  if (format === 'svg') return new Blob([svg], { type: 'image/svg+xml' });
  if (format === 'gif') return framesToGif(frameSvg || (() => svg), Math.min(width, 512));
  const canvas = await svgToCanvas(svg, width);
  if (format === 'webp') {
    const b = await canvasBlob(canvas, 'image/webp', 0.92);
    if (b && b.type === 'image/webp') return b;
    toast('This browser cannot make WebP; saved as PNG instead.');
  }
  return canvasBlob(canvas, 'image/png');
}

export function download(blob, name) {
  const a = h('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

export async function copyImage(svg, width = 512) {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': svgToPngBlob(svg, width) })]);
    toast('Copied! Paste it into any chat.');
    return true;
  } catch {
    toast('Your browser blocked image copy (needs HTTPS). Use Download instead.', true);
    return false;
  }
}

export const canShareFiles = () => {
  try { return !!navigator.canShare && navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] }); } catch { return false; }
};
export async function shareFile(blob, name, title) {
  try {
    await navigator.share({ files: [new File([blob], name, { type: blob.type })], title });
    return true;
  } catch (e) {
    if (e.name !== 'AbortError') toast('Sharing failed: ' + e.message, true);
    return false;
  }
}

/** Build a zip from [{name, svg}] rendered to square PNGs. Calls onProgress(done, total). */
export async function zipOfPngs(items, size, onProgress = () => {}) {
  const files = [];
  let done = 0;
  for (const it of items) {
    const blob = await svgToPngBlob(it.svg, size, { square: true });
    files.push({ name: it.name, data: new Uint8Array(await blob.arrayBuffer()) });
    onProgress(++done, items.length);
  }
  if (items.readme) files.push({ name: 'README.txt', data: new TextEncoder().encode(items.readme) });
  return new Blob([createZip(files)], { type: 'application/zip' });
}

/** Run async jobs with limited concurrency. */
export async function pool(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  }));
  return out;
}
