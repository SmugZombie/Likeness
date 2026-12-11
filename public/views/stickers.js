import {
  OPTIONS, EXPRESSIONS, PROPS, POSES, BODIES, STICKER_GROUPS, ANIMATIONS, CAPTION_STYLES, CAPTION_POSITIONS, CAPTION_SIZES,
} from '/shared/avatar.js';
import { h, svgBox, label, api, toast, modal, promptDialog } from '../lib/dom.js';
import { download, zipOfPngs, copyImage, exportPrefs, FRAME_COUNT } from '../lib/image.js';
import { state, shareBase, renderSticker, allStickers, loadMine, isFavorite, toggleFavorite, teamLogo, recordRecent } from '../state.js';
import { stickerDialog } from './sticker-dialog.js';

/** Share URL for a sticker: hosted PNG for unchanged built-in/team stickers, else a server-rendered SVG. */
function shareUrlFor(s) {
  return (opts, edited) => {
    if (!state.user.shareEnabled) return null;
    if (!edited && s.kind !== 'mine') return `${shareBase()}/${s.id}.png`;
    const qs = new URLSearchParams({ b: opts.body || 'bust', e: opts.expression || 'happy', p: opts.prop || 'none', c: opts.caption || '' });
    if (opts.pose) qs.set('pose', opts.pose);
    if (opts.filter) qs.set('f', opts.filter);
    if (opts.costume) qs.set('k', opts.costume);
    if (opts.captionPos && opts.captionPos !== 'bottom') qs.set('cp', opts.captionPos);
    if (opts.captionStyle && opts.captionStyle !== 'outline') qs.set('cs', opts.captionStyle);
    if (opts.captionSize && opts.captionSize !== 'm') qs.set('cz', opts.captionSize);
    if (opts.captionColor) qs.set('cc', opts.captionColor.slice(1));
    return `${shareBase()}/custom.svg?${qs}`;
  };
}

const stripMeta = ({ id, group, kind, name, savedId, template, ...rest }) => rest;

export function openSticker(s, { onChange } = {}) {
  const u = state.user;
  const actions = (opts, getDlg) => [
    h('button', { type: 'button', onclick: async () => {
      const name = await promptDialog({ title: s.kind === 'mine' ? 'Update saved sticker' : 'Save to My stickers', label: 'Name', value: s.kind === 'mine' ? s.name : opts.caption || s.name || 'My sticker', confirmLabel: 'Save', maxLength: 60 });
      if (!name) return;
      try {
        if (s.kind === 'mine') await api('PUT', `/api/me/stickers/${s.savedId}`, { name, opts: stripMeta(opts) });
        else await api('POST', '/api/me/stickers', { name, opts: stripMeta(opts) });
        await loadMine(true);
        toast(s.kind === 'mine' ? 'Sticker updated' : 'Saved to My stickers');
        onChange?.();
      } catch (e) { toast(e.message, true); }
    } }, s.kind === 'mine' ? 'Update saved sticker' : 'Save to my stickers'),
    s.kind === 'mine' && h('button', { type: 'button', class: 'danger', onclick: async () => {
      const saved = { name: s.name, opts: stripMeta(s) };
      await api('DELETE', `/api/me/stickers/${s.savedId}`);
      await loadMine(true);
      getDlg().close();
      onChange?.();
      toast(`Deleted "${s.name}"`, false, { action: { label: 'Undo', run: async () => {
        await api('POST', '/api/me/stickers', saved);
        await loadMine(true);
        onChange?.();
        toast('Restored');
      } } });
    } }, 'Delete'),
  ];
  stickerDialog({
    title: s.kind === 'mine' ? s.name : null,
    base: { ...stripMeta(s), ...(s.template ? { template: s.template } : {}) },
    render: (o) => renderSticker(u.avatar, o),
    filename: `${u.username}-${s.id}`,
    stickerId: s.kind === 'custom' ? null : s.id,
    shareUrl: shareUrlFor(s),
    actions,
    onFavorite: onChange,
    note: u.shareEnabled ? null : 'Share links are off. Turn them on in Settings if you want hosted image URLs.',
  });
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Copy a sticker straight to the clipboard, using the person's remembered export settings. */
async function quickCopy(s, onChange) {
  const p = exportPrefs();
  const svg = renderSticker(state.user.avatar, s, { transparent: p.transparent || undefined });
  if (await copyImage(svg, Math.min(p.size, 1024))) {
    recordRecent(s.id);
    toast(`Copied "${s.caption || s.name}". Paste it anywhere.`, false, { action: { label: 'Customise…', run: () => openSticker(s, { onChange }) } });
  }
}

function tile(s, onChange) {
  const u = state.user;
  const svg = renderSticker(u.avatar, s);
  const fav = isFavorite(s.id);
  const name = s.name || s.caption;
  const art = svgBox(svg, 'avatar', name);
  // Stickers with a date to fill in (e.g. "OOO until…") open the dialog instead of copying.
  const needsInput = !!s.template;
  const main = h('button', { class: 'sticker', title: needsInput ? `${name}: pick a date` : `Copy "${name}"`,
    onclick: () => (needsInput ? openSticker(s, { onChange }) : quickCopy(s, onChange)) }, art);
  // Animated stickers play on hover/focus so people can see the motion before opening them.
  if (s.animation && s.animation !== 'none') {
    let timer = null;
    const start = () => {
      if (timer || reducedMotion()) return;
      let f = 0;
      timer = setInterval(() => { art.innerHTML = renderSticker(u.avatar, s, { t: f++ / FRAME_COUNT }); }, 80);
    };
    const stop = () => { clearInterval(timer); timer = null; art.innerHTML = svg; };
    main.addEventListener('pointerenter', start);
    main.addEventListener('pointerleave', stop);
    main.addEventListener('focus', start);
    main.addEventListener('blur', stop);
    main.append(h('span', { class: 'anim-badge', 'aria-hidden': 'true', title: 'Animated' }, '▶'));
  }
  return h('div', { class: 'sticker-tile' + (s.body === 'full' ? ' tall' : '') },
    main,
    h('button', { class: 'more-btn', 'aria-label': `Customise or export ${name}`, title: 'Customise, download, share…', onclick: () => openSticker(s, { onChange }) }, '⋯'),
    h('button', { class: 'star' + (fav ? ' on' : ''), 'aria-pressed': String(fav), 'aria-label': `${fav ? 'Remove' : 'Add'} ${s.caption} ${fav ? 'from' : 'to'} favourites`,
      title: fav ? 'Unfavourite' : 'Favourite', onclick: () => { toggleFavorite(s.id); onChange(); } }, fav ? '★' : '☆'));
}

// "/" jumps to sticker search from anywhere on the stickers page.
document.addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input, textarea, select, [contenteditable]') || document.querySelector('dialog[open]')) return;
  const search = document.querySelector('input.search');
  if (search) { e.preventDefault(); search.focus(); }
});

function emojiPackDialog() {
  const u = state.user;
  const o = { size: 128, captions: false, transparent: true, groups: new Set(['Everyday', 'Full body', 'Status', 'Team', 'Mine']) };
  const groups = [...STICKER_GROUPS, 'Team', 'Mine'].filter((g) => allStickers().some((s) => s.group === g));
  const progress = h('p', { class: 'muted small' });
  const go = h('button', { class: 'primary', type: 'button', onclick: async () => {
    const list = allStickers().filter((s) => o.groups.has(s.group));
    if (!list.length) return toast('Pick at least one group', true);
    go.disabled = true;
    try {
      const items = list.map((s) => ({
        name: `${u.username}-${s.id}.png`.replace(/[^a-z0-9._-]/gi, '-'),
        svg: renderSticker(u.avatar, s, { caption: o.captions ? s.caption : '', transparent: o.transparent || undefined }),
      }));
      items.readme = `Likeness emoji pack for @${u.username}\n\nSlack: Workspace settings → Customize → Emoji → Add custom emoji (one at a time; name them like :${u.username}-thanks:).\nTeams / Discord / Mattermost: upload as custom emoji or stickers.\n`;
      const blob = await zipOfPngs(items, o.size, (d, n) => { progress.textContent = `Rendering ${d} of ${n}…`; });
      download(blob, `${u.username}-emoji-${o.size}.zip`);
      progress.textContent = `Done: ${items.length} images.`;
    } catch (e) { toast(e.message, true); }
    finally { go.disabled = false; }
  } }, 'Download zip');
  modal('', h('h2', {}, 'Emoji pack'),
    h('p', { class: 'muted' }, 'Square PNGs of your stickers, zipped, ready to upload as custom emoji in Slack, Teams, Discord or Mattermost.'),
    h('div', { class: 'field-grid' },
      h('label', {}, 'Size', h('select', { onchange: (e) => { o.size = Number(e.target.value); } },
        [[128, '128px (Slack emoji)'], [256, '256px'], [512, '512px (stickers)']].map(([v, t]) => h('option', { value: v }, t)))),
      h('label', {}, 'Background', h('select', { onchange: (e) => { o.transparent = e.target.value === 't'; } },
        h('option', { value: 't' }, 'Transparent'), h('option', { value: 'a' }, 'Avatar background')))),
    h('label', { class: 'toggle' }, h('input', { type: 'checkbox', onchange: (e) => { o.captions = e.target.checked; } }), 'Include captions (hard to read at 128px)'),
    h('fieldset', { class: 'checks' }, h('legend', {}, 'Groups'),
      groups.map((g) => h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: o.groups.has(g), onchange: (e) => { e.target.checked ? o.groups.add(g) : o.groups.delete(g); } }), g))),
    progress,
    h('div', { class: 'row wrap' }, go, h('button', { type: 'button', class: 'link', onclick: (e) => e.target.closest('dialog').close() }, 'Close')));
}

function composer(onSaved) {
  const u = state.user;
  const custom = { body: 'bust', pose: 'stand', expression: 'happy', prop: 'coffee', filter: 'mine', costume: 'mine', caption: 'Hello team',
    captionStyle: 'outline', captionPos: 'bottom', captionSize: 'm', animation: 'none' };
  const cPreview = h('div', { class: 'avatar sticker-preview' });
  const opts = () => ({ ...custom, filter: custom.filter === 'mine' ? undefined : custom.filter, costume: custom.costume === 'mine' ? undefined : custom.costume, pose: custom.body === 'full' ? custom.pose : undefined });
  const poseField = h('div');
  const drawCustom = () => { cPreview.innerHTML = renderSticker(u.avatar, opts()); poseField.hidden = custom.body !== 'full'; };
  const sel = (key, list, text = label(key), names = {}) => h('label', {}, text, h('select', { onchange: (e) => { custom[key] = e.target.value; drawCustom(); } },
    list.map((v) => h('option', { value: v, selected: v === custom[key] }, names[v] || label(v)))));
  poseField.append(sel('pose', POSES));
  drawCustom();
  const props = PROPS.filter((p) => p !== 'logo' || teamLogo());
  return h('div', { class: 'card composer' },
    cPreview,
    h('div', { class: 'composer-form' },
      h('h2', {}, 'Make your own'),
      h('div', { class: 'field-grid' },
        sel('body', BODIES, 'Framing', { bust: 'Head & shoulders', full: 'Full body' }),
        poseField,
        sel('expression', EXPRESSIONS),
        sel('prop', props, 'Prop', { logo: 'Team logo' }),
        sel('filter', ['mine', ...OPTIONS.filter], 'Filter', { mine: 'As my avatar' }),
        sel('costume', ['mine', ...OPTIONS.costume], 'Costume', { mine: 'As my avatar' })),
      h('label', {}, 'Caption', h('input', { value: custom.caption, maxlength: 40, oninput: (e) => { custom.caption = e.target.value; drawCustom(); } })),
      h('details', { class: 'more' }, h('summary', {}, 'Caption style & animation'),
        h('div', { class: 'field-grid' },
          sel('captionStyle', CAPTION_STYLES, 'Style', { outline: 'Outline', banner: 'Banner', bubble: 'Speech bubble' }),
          sel('captionPos', CAPTION_POSITIONS, 'Position', { bottom: 'Below', top: 'Above' }),
          sel('captionSize', CAPTION_SIZES, 'Size', { s: 'Small', m: 'Medium', l: 'Large' }),
          sel('animation', ANIMATIONS, 'Animation', { none: 'None' }))),
      h('div', { class: 'row' },
        h('button', { class: 'primary', type: 'button', onclick: () => openSticker({ ...opts(), id: 'custom', kind: 'custom' }, { onChange: onSaved }) }, 'Use this sticker'),
        h('button', { type: 'button', onclick: async () => {
          const name = await promptDialog({ title: 'Save to My stickers', label: 'Name', value: custom.caption || 'My sticker', confirmLabel: 'Save', maxLength: 60 });
          if (!name) return;
          try { await api('POST', '/api/me/stickers', { name, opts: opts() }); await loadMine(true); toast('Saved to My stickers'); onSaved(); }
          catch (e) { toast(e.message, true); }
        } }, 'Save to my stickers')),
    ),
  );
}

export async function renderStickers() {
  await loadMine();
  const root = h('div', {});
  let group = state.stickerGroup || 'All';
  let term = '';
  const grid = h('div', { class: 'grid stickers' });
  const tabs = h('div', { class: 'tabs', role: 'tablist' });
  const recents = h('div', { class: 'recents' });

  const draw = () => {
    const list = allStickers();
    const byId = new Map(list.map((s) => [s.id, s]));
    const groups = ['All', '★ Favourites', ...['Mine', 'Team'].filter((g) => list.some((s) => s.group === g)), ...STICKER_GROUPS];
    if (!groups.includes(group)) group = 'All';
    tabs.replaceChildren(...groups.map((g) => h('button', { class: 'tab' + (g === group ? ' active' : ''), role: 'tab', 'aria-selected': String(g === group),
      onclick: () => { group = g; state.stickerGroup = g; draw(); } }, g)));
    const recent = state.user.prefs.recents.map((id) => byId.get(id)).filter(Boolean).slice(0, 8);
    recents.replaceChildren(...(recent.length && !term ? [h('h3', {}, 'Recently used'), h('div', { class: 'grid stickers mini' }, recent.map((s) => tile(s, draw)))] : []));
    const t = term.toLowerCase();
    const shown = list.filter((s) => (group === 'All' || (group === '★ Favourites' ? isFavorite(s.id) : s.group === group))
      && (!t || `${s.caption} ${s.name || ''} ${s.id} ${s.expression} ${s.prop || ''}`.toLowerCase().includes(t)));
    grid.replaceChildren(...(shown.length ? shown.map((s) => tile(s, draw))
      : [h('p', { class: 'muted empty' }, group === '★ Favourites' && !t ? 'No favourites yet. Tap ☆ on any sticker.' : 'No stickers match.')]));
  };
  draw();

  root.append(
    h('div', { class: 'section-head' },
      h('div', {}, h('h2', {}, 'Your stickers'), h('p', { class: 'muted' }, 'Click a sticker to copy it, then paste into Slack, Teams, email or docs. Use ⋯ to edit the caption, animate or download.')),
      h('div', { class: 'row' },
        h('input', { type: 'search', class: 'search', placeholder: 'Search stickers…  /', 'aria-label': 'Search stickers', oninput: (e) => { term = e.target.value.trim(); draw(); } }),
        h('button', { type: 'button', onclick: emojiPackDialog }, 'Emoji pack'))),
    recents, tabs, grid, composer(draw),
  );
  return root;
}
