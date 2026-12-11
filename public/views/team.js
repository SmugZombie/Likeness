import { renderAvatar, renderDuo, renderGroup, DUO_PRESETS, STICKER_GROUPS } from '/shared/avatar.js';
import { h, svgBox, api, modal } from '../lib/dom.js';
import { state, renderSticker, allStickers } from '../state.js';
import { stickerDialog } from './sticker-dialog.js';

const NEW_DAYS = 14;
const firstName = (t) => t.displayName.split(/\s+/)[0];
const isNew = (t) => Date.now() - t.createdAt < NEW_DAYS * 86400_000;

function duoDialog(other, presetId = 'high-five') {
  const me = state.user;
  const preset = DUO_PRESETS.find((p) => p.id === presetId) || DUO_PRESETS[0];
  const fill = (p) => p.caption.replace('{a}', firstName(me)).replace('{b}', firstName(other));
  stickerDialog({
    title: `${preset.label}: you & ${firstName(other)}`,
    base: { caption: fill(preset), captionSize: 'm' },
    render: (o) => renderDuo(me.avatar, other.avatar, preset.id, { ...o, background: o.transparent ? undefined : me.avatar.background }),
    filename: `${me.username}-${other.username}-${preset.id}`,
    animatable: false,
  });
}

function pickDuo(other) {
  const me = state.user;
  const grid = h('div', { class: 'grid duos' }, DUO_PRESETS.map((p) =>
    h('button', { class: 'sticker', type: 'button', title: p.label, onclick: () => { dlg.close(); duoDialog(other, p.id); } },
      svgBox(renderDuo(me.avatar, other.avatar, p.id, { caption: p.caption.replace('{b}', firstName(other)), background: me.avatar.background === 'none' ? undefined : me.avatar.background }), 'avatar', p.label),
      h('span', { class: 'small' }, p.label))));
  const dlg = modal('wide', h('h2', {}, `Duo stickers with ${other.displayName}`), grid,
    h('button', { type: 'button', onclick: () => dlg.close() }, 'Close'));
}

function personDialog(t, isMe) {
  let group = 'Everyday';
  const tabs = h('div', { class: 'tabs', role: 'tablist' });
  const grid = h('div', { class: 'grid stickers' });
  const list = allStickers().filter((s) => s.kind !== 'mine');
  const groups = [...STICKER_GROUPS, ...(list.some((s) => s.group === 'Team') ? ['Team'] : [])];
  const draw = () => {
    tabs.replaceChildren(...groups.map((g) => h('button', { class: 'tab' + (g === group ? ' active' : ''), role: 'tab', 'aria-selected': String(g === group), onclick: () => { group = g; draw(); } }, g)));
    grid.replaceChildren(...list.filter((s) => s.group === group).map((s) => h('button', { class: 'sticker' + (s.body === 'full' ? ' tall' : ''), type: 'button', title: s.caption,
      onclick: () => stickerDialog({ base: { ...s }, render: (o) => renderSticker(t.avatar, o), filename: `${t.username}-${s.id}`, title: `${t.displayName}: ${s.caption}` }) },
    svgBox(renderSticker(t.avatar, s), 'avatar', s.caption))));
  };
  draw();
  const dlg = modal('wide',
    h('div', { class: 'person-head' },
      svgBox(renderAvatar(t.avatar, { expression: 'happy' }), 'avatar tiny-head'),
      h('div', {}, h('h2', {}, t.displayName), h('p', { class: 'muted small' }, '@' + t.username))),
    !isMe && h('div', { class: 'row wrap' },
      h('button', { class: 'primary', type: 'button', onclick: () => { dlg.close(); pickDuo(t); } }, 'Make a duo sticker'),
      isNew(t) && h('button', { type: 'button', onclick: () => { dlg.close(); duoDialog(t, 'welcome'); } }, '👋 Welcome card')),
    h('p', { class: 'muted small' }, 'Click a teammate sticker to copy or download it (great for shout-outs).'),
    tabs, grid,
    h('button', { type: 'button', onclick: () => dlg.close() }, 'Close'));
}

function groupPhotoDialog(team) {
  const chosen = new Set(team.map((t) => t.id));
  const checks = h('fieldset', { class: 'checks people' }, h('legend', {}, 'Who’s in it'),
    h('div', { class: 'row' },
      h('button', { type: 'button', class: 'small', onclick: () => { team.forEach((t) => chosen.add(t.id)); sync(); } }, 'All'),
      h('button', { type: 'button', class: 'small', onclick: () => { chosen.clear(); sync(); } }, 'None')),
    team.map((t) => h('label', { class: 'toggle' }, h('input', { type: 'checkbox', 'data-id': t.id, checked: true, onchange: (e) => { e.target.checked ? chosen.add(t.id) : chosen.delete(t.id); } }), t.displayName)));
  const sync = () => checks.querySelectorAll('input[data-id]').forEach((i) => { i.checked = chosen.has(Number(i.dataset.id)); });
  const bg = h('input', { type: 'color', value: '#fef3c7', class: 'custom-color', 'aria-label': 'Background colour' });
  const dlg = modal('', h('h2', {}, 'Team photo'),
    h('p', { class: 'muted' }, 'Everyone in one picture for slides, wiki pages and all-hands.'),
    checks,
    h('label', {}, 'Background', bg),
    h('div', { class: 'row wrap' },
      h('button', { class: 'primary', type: 'button', onclick: () => {
        const people = team.filter((t) => chosen.has(t.id));
        if (!people.length) return;
        dlg.close();
        stickerDialog({
          title: `Team photo (${people.length})`,
          base: { caption: 'Our team', captionSize: 'm' },
          render: (o) => renderGroup(people.map((p) => p.avatar), { ...o, background: o.transparent ? undefined : bg.value }),
          filename: 'team-photo',
          animatable: false,
        });
      } }, 'Make photo'),
      h('button', { type: 'button', class: 'link', onclick: () => dlg.close() }, 'Cancel')));
}

export async function renderTeam() {
  const { team } = await api('GET', '/api/team');
  const search = h('input', { type: 'search', placeholder: 'Search people…', class: 'search', 'aria-label': 'Search people' });
  const grid = h('div', { class: 'grid team' });
  const newcomers = team.filter((t) => isNew(t) && t.id !== state.user.id);
  const draw = () => {
    const term = search.value.trim().toLowerCase();
    grid.replaceChildren(...team.filter((t) => !term || t.displayName.toLowerCase().includes(term) || t.username.toLowerCase().includes(term))
      .map((t) => h('button', { class: 'card person', type: 'button', onclick: () => personDialog(t, t.id === state.user.id) },
        isNew(t) && h('span', { class: 'badge' }, 'New'),
        svgBox(renderAvatar(t.avatar, { expression: 'happy', body: 'full', pose: 'wave' }), 'avatar full', t.displayName),
        h('strong', {}, t.displayName), h('span', { class: 'muted small' }, '@' + t.username))));
  };
  search.addEventListener('input', draw);
  draw();
  return h('div', {},
    h('div', { class: 'section-head' }, h('h2', {}, `Team (${team.length})`),
      h('div', { class: 'row' }, search, h('button', { type: 'button', onclick: () => groupPhotoDialog(team) }, '📸 Team photo'))),
    newcomers.length ? h('div', { class: 'card welcome' },
      h('div', {}, h('h3', {}, 'New on the team'), h('p', { class: 'muted small' }, 'Say hi with a welcome card.')),
      h('div', { class: 'row wrap' }, newcomers.map((t) => h('button', { type: 'button', class: 'newcomer', onclick: () => duoDialog(t, 'welcome') },
        svgBox(renderAvatar(t.avatar, { expression: 'happy' }), 'avatar tiny'), `Welcome ${firstName(t)}`)))) : null,
    grid);
}
