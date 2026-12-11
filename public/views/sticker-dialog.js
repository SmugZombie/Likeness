// One dialog for every exportable image: stickers, saved stickers, duos, group photos.
// Lets people tweak the caption, style and animation, then copy, download (PNG/WebP/SVG/GIF) or share.
import { ANIMATIONS, CAPTION_STYLES, CAPTION_POSITIONS, CAPTION_SIZES } from '/shared/avatar.js';
import { h, svgBox, label, modal, toast, copyText } from '../lib/dom.js';
import { exportBlob, download, copyImage, canShareFiles, shareFile, FRAME_COUNT, exportPrefs, saveExportPrefs } from '../lib/image.js';
import { isFavorite, toggleFavorite, recordRecent } from '../state.js';

const SIZES = [128, 256, 512, 1024];
const FORMATS = [['png', 'PNG'], ['webp', 'WebP'], ['svg', 'SVG'], ['gif', 'GIF (animated)'], ['apng', 'Animated PNG (smooth edges)']];
const ANIMATED = ['gif', 'apng'];
// GIF transparency is on/off, so soft edges are blended with the colour the GIF will be shown on.
const MATTES = [['#ffffff', 'Light backgrounds'], ['#1a1d21', 'Dark (Slack, Teams)'], ['#313338', 'Dark (Discord)']];
const NAMES = { captionStyle: { outline: 'Outline', banner: 'Banner', bubble: 'Speech bubble' }, captionPos: { bottom: 'Below', top: 'Above' }, captionSize: { s: 'Small', m: 'Medium', l: 'Large' } };

function fillTemplate(template, isoDate) {
  if (!isoDate) return template.replace('{date}', '…');
  const d = new Date(isoDate + 'T12:00:00');
  return template.replace('{date}', d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }));
}

/**
 * @param {object} o
 * @param {object} o.base sticker options (caption, animation, template…)
 * @param {(opts:object)=>string} o.render renders the SVG for the given options
 * @param {string} o.filename without extension
 * @param {string} [o.stickerId] enables favourites and recents
 * @param {(opts:object, edited:boolean)=>string|null} [o.shareUrl]
 * @param {boolean} [o.animatable=true]
 * @param {(opts:object, getDialog:()=>HTMLDialogElement)=>Node[]} [o.actions] extra buttons
 * @param {string} [o.title]
 */
export function stickerDialog(o) {
  const opts = { captionStyle: 'outline', captionPos: 'bottom', captionSize: 'm', animation: 'none', ...o.base };
  const original = JSON.stringify(opts);
  const animatable = o.animatable !== false;
  const prefs = exportPrefs();
  const exp = { format: opts.animation !== 'none' ? prefs.animFormat : prefs.stillFormat, size: prefs.size, transparent: prefs.transparent, matte: prefs.matte };
  const remember = () => saveExportPrefs({
    [ANIMATED.includes(exp.format) ? 'animFormat' : 'stillFormat']: exp.format,
    size: exp.size, transparent: exp.transparent, matte: exp.matte,
  });
  let date = '';

  const preview = h('div', { class: 'avatar big' });
  let timer = null, frame = 0;
  const current = (extra = {}) => ({ ...opts, transparent: exp.transparent || undefined, ...extra });
  const draw = () => {
    clearInterval(timer);
    const anim = animatable && opts.animation !== 'none';
    const paint = () => { preview.innerHTML = o.render(current(anim ? { t: frame / FRAME_COUNT } : { animation: 'none' })); frame = (frame + 1) % FRAME_COUNT; };
    paint();
    if (anim && !matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(paint, 80);
    for (const f of ANIMATED) formatSel.querySelector(`option[value=${f}]`).disabled = !anim;
    if (!anim && ANIMATED.includes(exp.format)) exp.format = prefs.stillFormat;
    if (anim && !ANIMATED.includes(exp.format) && opts.animation !== JSON.parse(original).animation) exp.format = prefs.animFormat;
    formatSel.value = exp.format;
    matteField.hidden = !(exp.format === 'gif' && exp.transparent);
    shareLinkBtn.hidden = !o.shareUrl || !o.shareUrl(opts, JSON.stringify(opts) !== original);
  };

  const select = (key, list, names = {}, target = opts) => h('select', {
    'aria-label': label(key),
    onchange: (e) => { const v = e.target.value; target[key] = /^\d+$/.test(v) ? Number(v) : v === 'true' ? true : v === 'false' ? false : v; if (target === exp) remember(); draw(); },
  }, list.map((v) => h('option', { value: String(v), selected: String(v) === String(target[key]) }, names[v] || label(v))));

  const captionInput = h('input', { value: opts.caption || '', maxlength: 40, 'aria-label': 'Caption', oninput: (e) => { opts.caption = e.target.value; draw(); } });
  const dateField = opts.template ? h('label', {}, 'Date', h('input', { type: 'date', onchange: (e) => {
    date = e.target.value; opts.caption = fillTemplate(opts.template, date); captionInput.value = opts.caption; draw();
  } })) : null;
  const colorAuto = h('input', { type: 'checkbox', checked: !opts.captionColor, onchange: (e) => { if (e.target.checked) delete opts.captionColor; else opts.captionColor = colorPick.value; draw(); } });
  const colorPick = h('input', { type: 'color', class: 'custom-color', value: opts.captionColor || '#facc15', 'aria-label': 'Caption colour',
    oninput: (e) => { opts.captionColor = e.target.value; colorAuto.checked = false; draw(); } });

  const formatSel = h('select', { 'aria-label': 'Format', onchange: (e) => { exp.format = e.target.value; remember(); draw(); } },
    FORMATS.map(([v, t]) => h('option', { value: v, selected: v === exp.format }, t)));
  const matteField = h('label', {}, 'GIF edges for', select('matte', MATTES.map(([v]) => v), Object.fromEntries(MATTES), exp));

  const filename = () => `${o.filename}.${exp.format === 'apng' ? 'png' : exp.format}`;
  const exportCurrent = () => exportBlob({
    svg: o.render(current({ animation: 'none' })),
    frameSvg: (t) => o.render(current({ t })),
    format: exp.format, width: exp.size, matte: exp.transparent ? exp.matte : null,
  });
  const used = () => recordRecent(o.stickerId);

  const favBtn = o.stickerId ? h('button', { type: 'button', 'aria-pressed': String(isFavorite(o.stickerId)), onclick: () => {
    const on = toggleFavorite(o.stickerId);
    favBtn.setAttribute('aria-pressed', String(on));
    favBtn.textContent = on ? '★ Favourite' : '☆ Favourite';
    o.onFavorite?.(on);
  } }, isFavorite(o.stickerId) ? '★ Favourite' : '☆ Favourite') : null;

  const copyBtn = h('button', { class: 'primary', type: 'button', onclick: async () => { if (await copyImage(o.render(current({ animation: 'none' })), Math.min(exp.size, 1024))) used(); } }, 'Copy image');
  const downloadBtn = h('button', { type: 'button', onclick: async () => {
    downloadBtn.disabled = true;
    try { download(await exportCurrent(), filename()); used(); } catch (e) { toast('Export failed: ' + e.message, true); }
    downloadBtn.disabled = false;
  } }, 'Download');

  const shareLinkBtn = h('button', { type: 'button', onclick: () => { copyText(o.shareUrl(opts, JSON.stringify(opts) !== original), 'Link copied'); used(); } }, 'Copy share link');

  const dlg = modal('wide sticker-dialog',
    o.title && h('h2', {}, o.title),
    h('div', { class: 'sticker-dialog-body' },
      h('div', { class: 'sticker-dialog-preview' }, preview),
      h('div', { class: 'sticker-dialog-controls' },
        h('label', {}, 'Caption', captionInput),
        dateField,
        h('details', { class: 'more' }, h('summary', {}, 'Caption style'),
          h('div', { class: 'field-grid' },
            h('label', {}, 'Style', select('captionStyle', CAPTION_STYLES, NAMES.captionStyle)),
            h('label', {}, 'Position', select('captionPos', CAPTION_POSITIONS, NAMES.captionPos)),
            h('label', {}, 'Size', select('captionSize', CAPTION_SIZES, NAMES.captionSize)),
            h('label', {}, 'Colour', h('span', { class: 'row' }, colorPick, h('label', { class: 'toggle small' }, colorAuto, 'Auto'))))),
        animatable && h('label', {}, 'Animation', select('animation', ANIMATIONS, { none: 'None (still image)' })),
        h('div', { class: 'field-grid' },
          h('label', {}, 'Format', formatSel),
          h('label', {}, 'Size', select('size', SIZES, Object.fromEntries(SIZES.map((s) => [s, `${s}px${s === 128 ? ' (emoji)' : ''}`])), exp)),
          h('label', {}, 'Background', select('transparent', [false, true], { false: 'Avatar background', true: 'Transparent' }, exp)),
          matteField),
      ),
    ),
    h('div', { class: 'row wrap' },
      copyBtn,
      downloadBtn,
      canShareFiles() && h('button', { type: 'button', onclick: async () => { if (await shareFile(await exportCurrent(), filename(), opts.caption || 'Sticker')) used(); } }, 'Share…'),
      shareLinkBtn,
      favBtn,
      o.actions ? o.actions(opts, () => dlg) : null,
      h('button', { class: 'link', type: 'button', onclick: () => dlg.close() }, 'Close')),
    o.note && h('p', { class: 'muted small' }, o.note),
    h('p', { class: 'muted small' }, 'Copy pastes a still PNG; download for animation. Animated PNG keeps smooth edges and works in Discord, Telegram and browsers; use GIF for Slack and Teams. ',
      h('span', { class: 'kbd-hint' }, 'Shortcuts: ', h('kbd', {}, 'C'), ' copy · ', h('kbd', {}, 'D'), ' download', o.stickerId ? [' · ', h('kbd', {}, 'F'), ' favourite'] : null)),
  );
  dlg.addEventListener('close', () => clearInterval(timer));
  dlg.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input, select, textarea')) return;
    const btn = { c: copyBtn, d: downloadBtn, f: favBtn }[e.key.toLowerCase()];
    if (btn) { e.preventDefault(); btn.click(); }
  });
  draw();
  return dlg;
}
