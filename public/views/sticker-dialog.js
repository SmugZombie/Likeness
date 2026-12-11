// One dialog for every exportable image: stickers, saved stickers, duos, group photos.
// Lets people tweak the caption, style and animation, then copy, download (PNG/WebP/SVG/GIF) or share.
import { ANIMATIONS, CAPTION_STYLES, CAPTION_POSITIONS, CAPTION_SIZES } from '/shared/avatar.js';
import { h, svgBox, label, modal, toast, copyText } from '../lib/dom.js';
import { exportBlob, download, copyImage, canShareFiles, shareFile, FRAME_COUNT } from '../lib/image.js';
import { isFavorite, toggleFavorite, recordRecent } from '../state.js';

const SIZES = [128, 256, 512, 1024];
const FORMATS = [['png', 'PNG'], ['webp', 'WebP'], ['svg', 'SVG'], ['gif', 'GIF (animated)']];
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
  const exp = { format: opts.animation !== 'none' ? 'gif' : 'png', size: 512, transparent: false };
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
    formatSel.querySelector('option[value=gif]').disabled = !anim;
    if (!anim && exp.format === 'gif') { exp.format = 'png'; formatSel.value = 'png'; }
    shareLinkBtn.hidden = !o.shareUrl || !o.shareUrl(opts, JSON.stringify(opts) !== original);
  };

  const select = (key, list, names = {}, target = opts) => h('select', {
    'aria-label': label(key),
    onchange: (e) => { const v = e.target.value; target[key] = /^\d+$/.test(v) ? Number(v) : v === 'true' ? true : v === 'false' ? false : v; draw(); },
  }, list.map((v) => h('option', { value: String(v), selected: String(v) === String(target[key]) }, names[v] || label(v))));

  const captionInput = h('input', { value: opts.caption || '', maxlength: 40, 'aria-label': 'Caption', oninput: (e) => { opts.caption = e.target.value; draw(); } });
  const dateField = opts.template ? h('label', {}, 'Date', h('input', { type: 'date', onchange: (e) => {
    date = e.target.value; opts.caption = fillTemplate(opts.template, date); captionInput.value = opts.caption; draw();
  } })) : null;
  const colorAuto = h('input', { type: 'checkbox', checked: !opts.captionColor, onchange: (e) => { if (e.target.checked) delete opts.captionColor; else opts.captionColor = colorPick.value; draw(); } });
  const colorPick = h('input', { type: 'color', class: 'custom-color', value: opts.captionColor || '#facc15', 'aria-label': 'Caption colour',
    oninput: (e) => { opts.captionColor = e.target.value; colorAuto.checked = false; draw(); } });

  const formatSel = h('select', { 'aria-label': 'Format', onchange: (e) => { exp.format = e.target.value; } },
    FORMATS.map(([v, t]) => h('option', { value: v, selected: v === exp.format }, t)));

  const filename = () => `${o.filename}.${exp.format}`;
  const exportCurrent = () => exportBlob({
    svg: o.render(current({ animation: 'none' })),
    frameSvg: (t) => o.render(current({ t })),
    format: exp.format, width: exp.size,
  });
  const used = () => recordRecent(o.stickerId);

  const favBtn = o.stickerId ? h('button', { type: 'button', 'aria-pressed': String(isFavorite(o.stickerId)), onclick: () => {
    const on = toggleFavorite(o.stickerId);
    favBtn.setAttribute('aria-pressed', String(on));
    favBtn.textContent = on ? '★ Favourite' : '☆ Favourite';
    o.onFavorite?.(on);
  } }, isFavorite(o.stickerId) ? '★ Favourite' : '☆ Favourite') : null;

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
          h('label', {}, 'Background', select('transparent', [false, true], { false: 'Avatar background', true: 'Transparent' }, exp))),
      ),
    ),
    h('div', { class: 'row wrap' },
      h('button', { class: 'primary', type: 'button', onclick: async () => { if (await copyImage(o.render(current({ animation: 'none' })), Math.min(exp.size, 1024))) used(); } }, 'Copy image'),
      h('button', { type: 'button', onclick: async () => {
        try { download(await exportCurrent(), filename()); used(); } catch (e) { toast('Export failed: ' + e.message, true); }
      } }, 'Download'),
      canShareFiles() && h('button', { type: 'button', onclick: async () => { if (await shareFile(await exportCurrent(), filename(), opts.caption || 'Sticker')) used(); } }, 'Share…'),
      shareLinkBtn,
      favBtn,
      o.actions ? o.actions(opts, () => dlg) : null,
      h('button', { class: 'link', type: 'button', onclick: () => dlg.close() }, 'Close')),
    o.note && h('p', { class: 'muted small' }, o.note),
    h('p', { class: 'muted small' }, 'Copy pastes a still PNG. Animated stickers download as GIF.'),
  );
  dlg.addEventListener('close', () => clearInterval(timer));
  draw();
  return dlg;
}
