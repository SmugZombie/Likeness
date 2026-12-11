import {
  renderAvatar, sanitizeAvatar, randomAvatar, randomizeFields, UNIFORMS, avatarToCode, avatarFromCode, OPTIONS, COLOR_FIELDS, EXPRESSIONS, POSES,
} from '/shared/avatar.js';
import { h, svgBox, label, api, toast, copyText, radioGroup, radio, formatDate, keepFocus, icon } from '../lib/dom.js';
import { state, renderShareImages } from '../state.js';

const TABS = {
  Face: ['faceShape', 'skin', 'freckles'],
  Hair: ['hairStyle', 'hairColor'],
  Eyes: ['eyes', 'eyeColor', 'brows'],
  Features: ['nose', 'facialHair', 'piercing'],
  Top: ['outfit', 'outfitColor', 'pattern', 'accentColor'],
  Bottoms: ['bottoms', 'bottomColor'],
  Shoes: ['shoes', 'shoeColor'],
  Body: ['bodyShape', 'mobilityAid', 'background'],
  Extras: ['glasses', 'headwear', 'earrings', 'hearingAid', 'mask'],
  'Costumes & uniforms': ['costume', 'filter'],
};
const FULL_BODY_TABS = new Set(['Top', 'Bottoms', 'Shoes', 'Body']);
// Thumbnails for these fields are cropped from the full-body render so the detail is visible.
const THUMB_CROP = { bottoms: '40 199 120 135', shoes: '55 290 90 46', bodyShape: '0 0 200 340', mobilityAid: '0 0 200 340' };
const TEAM_COLOR_FIELDS = new Set(['outfitColor', 'accentColor', 'bottomColor', 'shoeColor', 'background']);
const FIELD_HINTS = {
  filter: 'Turns you into something spooky. Saved as your look until you switch it off (or set a date below).',
  costume: 'Holiday outfits and work uniforms. Set a date below to switch back automatically.',
  mobilityAid: 'Shown in full-body stickers.',
  mask: 'Covers the mouth, so it hides most expressions.',
};
const NAMES = { noseStud: 'Nose stud', noseRing: 'Nose ring', behindEar: 'Hearing aids', cochlear: 'Cochlear implant', swat: 'SWAT', coalMiner: 'Coal miner', dataScientist: 'Data scientist', fourthOfJuly: '4th of July', newYear: 'New Year', holidaySweater: 'Holiday sweater' };
export const optName = (v) => NAMES[v] || label(v);

export function thumb(cfg, field, opt) {
  const next = { ...cfg, [field]: opt };
  if (THUMB_CROP[field]) {
    return renderAvatar(next, { body: 'full', expression: 'neutral', transparent: !['bodyShape', 'mobilityAid'].includes(field) })
      .replace(/viewBox="[^"]+"/, `viewBox="${THUMB_CROP[field]}"`);
  }
  return renderAvatar(next, { expression: field === 'filter' || field === 'costume' ? 'happy' : 'neutral' });
}

const dayEnd = (iso) => new Date(iso + 'T23:59:59').getTime();
const isoDay = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export function resetEditorState() {
  state.draft = null; state.dirty = false; state.history = []; state.future = [];
}

export async function renderEditor() {
  if (!state.draft) {
    state.draft = sanitizeAvatar(state.user.avatar);
    state.costumeUntil = state.user.costumeUntil;
    state.history = []; state.future = [];
  }
  let looks = (await api('GET', '/api/me/looks')).looks;
  const teamColors = state.config?.team?.colors || [];

  const preview = h('div', { class: 'avatar big', role: 'img', 'aria-label': 'Avatar preview' });
  const saveBtn = h('button', { class: 'primary', type: 'button', onclick: save }, 'Save');
  const undoBtn = h('button', { type: 'button', class: 'icon-btn', title: 'Undo (⌘Z / Ctrl+Z)', 'aria-label': 'Undo', onclick: () => undo() }, icon('undo'));
  const redoBtn = h('button', { type: 'button', class: 'icon-btn', title: 'Redo (⇧⌘Z / Ctrl+Y)', 'aria-label': 'Redo', onclick: () => redo() }, icon('redo'));
  // Hold to see the saved avatar, release to go back to the draft.
  let comparing = false;
  const compare = (on) => { if (comparing === on) return; comparing = on; compareBtn.setAttribute('aria-pressed', String(on)); refresh(); };
  const compareBtn = h('button', { type: 'button', class: 'icon-btn', title: 'Hold to compare with your saved avatar', 'aria-label': 'Hold to compare with saved avatar', 'aria-pressed': 'false',
    onpointerdown: (e) => { e.preventDefault(); compare(true); }, onpointerup: () => compare(false), onpointerleave: () => compare(false), onpointercancel: () => compare(false),
    onkeydown: (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); compare(true); } },
    onkeyup: (e) => { if (e.key === ' ' || e.key === 'Enter') compare(false); },
    onblur: () => compare(false), oncontextmenu: (e) => e.preventDefault() }, icon('compare'));
  // A compact preview that stays in view on phones while scrolling through options.
  const miniPreview = h('div', { class: 'avatar mini-preview', 'aria-hidden': 'true' });
  const panel = h('div', { class: 'options' });
  const tabs = h('div', { class: 'tabs', role: 'tablist' });
  const bodyToggle = h('div', { class: 'seg' });
  const poseChips = h('div', { class: 'chips' });
  const exprChips = h('div', { class: 'chips' });
  const wardrobe = h('div', { class: 'wardrobe' });

  const refresh = () => keepFocus(() => {
    const shown = comparing ? sanitizeAvatar(state.user.avatar) : state.draft;
    preview.innerHTML = renderAvatar(shown, { expression: state.previewExpr, body: state.previewBody, pose: state.previewPose });
    preview.classList.toggle('is-full', state.previewBody === 'full');
    preview.classList.toggle('comparing', comparing);
    preview.dataset.label = comparing ? 'Saved' : '';
    miniPreview.innerHTML = renderAvatar(shown, { expression: state.previewExpr, body: FULL_BODY_TABS.has(state.editorTab) ? 'full' : 'bust', pose: state.previewPose });
    compareBtn.disabled = !state.dirty;
    saveBtn.disabled = !state.dirty;
    saveBtn.textContent = state.dirty ? 'Save' : 'Saved';
    undoBtn.disabled = !state.history.length;
    redoBtn.disabled = !state.future.length;
    bodyToggle.replaceChildren(...[['bust', 'Head'], ['full', 'Full body']].map(([v, t]) =>
      radio({ 'data-fk': 'body:' + v, class: v === state.previewBody ? 'selected' : '', onclick: () => { state.previewBody = v; refresh(); } }, v === state.previewBody, t)));
    radioGroup(bodyToggle, 'Framing');
    poseChips.hidden = state.previewBody !== 'full';
    poseChips.replaceChildren(...POSES.map((p) => radio({ 'data-fk': 'pose:' + p, class: 'chip' + (p === state.previewPose ? ' selected' : ''), onclick: () => { state.previewPose = p; refresh(); } }, p === state.previewPose, label(p))));
    radioGroup(poseChips, 'Pose');
    exprChips.replaceChildren(...EXPRESSIONS.map((e) => radio({ 'data-fk': 'expr:' + e, class: 'chip' + (e === state.previewExpr ? ' selected' : ''), onclick: () => { state.previewExpr = e; refresh(); } }, e === state.previewExpr, label(e))));
    radioGroup(exprChips, 'Expression');
  });

  const commit = (next) => {
    state.history.push(state.draft);
    if (state.history.length > 100) state.history.shift();
    state.future = [];
    state.draft = next;
    state.dirty = true;
    drawPanel(); refresh();
  };
  const set = (k, v) => { if (state.draft[k] !== v) commit({ ...state.draft, [k]: v }); };
  function undo() {
    if (!state.history.length) return;
    state.future.push(state.draft);
    state.draft = state.history.pop();
    state.dirty = true;
    drawPanel(); refresh();
  }
  function redo() {
    if (!state.future.length) return;
    state.history.push(state.draft);
    state.draft = state.future.pop();
    state.dirty = true;
    drawPanel(); refresh();
  }
  const onKey = (e) => {
    if (!document.body.contains(preview)) return document.removeEventListener('keydown', onKey);
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    const mod = e.metaKey || e.ctrlKey;
    if (!mod) return;
    const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
    else if ((k === 'z' && e.shiftKey) || k === 'y') { e.preventDefault(); redo(); }
  };
  document.addEventListener('keydown', onKey);

  const lockBtn = (field) => {
    const on = state.locks.has(field);
    return h('button', { type: 'button', 'data-fk': 'lock:' + field, class: 'lock' + (on ? ' on' : ''), 'aria-pressed': String(on),
      title: on ? 'Locked: Randomize keeps this' : 'Lock this for Randomize', 'aria-label': `Lock ${label(field)}`,
      onclick: () => { on ? state.locks.delete(field) : state.locks.add(field); drawPanel(); } }, icon(on ? 'lock' : 'unlock'), h('span', {}, on ? 'Locked' : 'Lock'));
  };

  function costumeExpiry() {
    if (state.draft.costume === 'none' && state.draft.filter === 'none') return null;
    return h('section', { class: 'expiry' },
      h('h3', {}, 'Switch back automatically'),
      h('div', { class: 'row' },
        h('input', { type: 'date', 'aria-label': 'Switch off on', min: isoDay(Date.now()), value: state.costumeUntil ? isoDay(state.costumeUntil) : '',
          onchange: (e) => { state.costumeUntil = e.target.value ? dayEnd(e.target.value) : null; state.dirty = true; refresh(); } }),
        state.costumeUntil && h('button', { type: 'button', class: 'small', onclick: () => { state.costumeUntil = null; state.dirty = true; drawPanel(); refresh(); } }, 'Clear')),
      h('p', { class: 'muted small' }, state.costumeUntil
        ? `Your costume and filter switch off at the end of ${formatDate(state.costumeUntil)}.`
        : 'Leave empty to keep it until you change it.'));
  }

  function drawPanel() { keepFocus(drawPanelNow); }
  function drawPanelNow() {
    tabs.replaceChildren(...Object.keys(TABS).map((t) =>
      h('button', { 'data-fk': 'tab:' + t, class: t === state.editorTab ? 'tab active' : 'tab', role: 'tab', 'aria-selected': String(t === state.editorTab), onclick: () => {
        state.editorTab = t;
        if (FULL_BODY_TABS.has(t)) state.previewBody = 'full';
        drawPanel(); refresh();
      } }, t)));
    const tabFields = TABS[state.editorTab].filter((f) => !state.locks.has(f));
    const tabTools = h('div', { class: 'tab-tools' },
      h('button', { type: 'button', class: 'small', 'data-fk': 'dice-tab', disabled: !tabFields.length,
        title: tabFields.length ? `Random ${state.editorTab.toLowerCase()} (locked fields stay)` : 'Everything on this tab is locked',
        onclick: () => commit(sanitizeAvatar(randomizeFields(state.draft, tabFields))) }, icon('dice'), ` Random ${state.editorTab.toLowerCase()}`));
    panel.replaceChildren(tabTools, ...TABS[state.editorTab].map((field) => {
      const current = state.draft[field];
      const head = h('div', { class: 'field-head' }, h('h3', {}, label(field)), lockBtn(field));
      if (COLOR_FIELDS[field]) {
        const team = TEAM_COLOR_FIELDS.has(field) ? teamColors : [];
        const swatch = (c, isTeam) => {
          const b = radio({ 'data-fk': `${field}:${c}`, class: 'swatch' + (c === current ? ' selected' : '') + (c === 'none' ? ' none' : '') + (isTeam ? ' team' : ''),
            title: c === 'none' ? 'Transparent' : (isTeam ? 'Team colour ' : '') + c, 'aria-label': c === 'none' ? 'Transparent' : c, onclick: () => set(field, c) }, c === current);
          if (c !== 'none') b.style.background = c; // CSSOM, allowed by CSP
          return b;
        };
        const group = radioGroup(h('div', { class: 'swatches' },
          team.map((c) => swatch(c, true)),
          COLOR_FIELDS[field].filter((c) => !team.includes(c)).map((c) => swatch(c, false))), `${label(field)} colours`);
        return h('section', {}, head, team.length ? h('p', { class: 'muted small hint' }, 'Team colours first.') : null,
          h('div', { class: 'row swatch-row' }, group,
            h('input', { type: 'color', class: 'custom-color', title: 'Custom colour', 'aria-label': `Custom ${label(field)}`, value: /^#/.test(current) ? current : '#ffffff',
              onchange: (e) => set(field, e.target.value) })));
      }
      const choiceGrid = (opts, name) => radioGroup(h('div', { class: 'choices' + (THUMB_CROP[field] ? ' crop-' + field : '') },
        opts.map((opt) => radio({ 'data-fk': `${field}:${opt}`, class: 'choice' + (opt === current ? ' selected' : ''), title: optName(opt), onclick: () => set(field, opt) }, opt === current,
          svgBox(thumb(state.draft, field, opt), 'avatar'), h('span', {}, optName(opt))))), name);
      // Costumes are long: show holiday outfits and work uniforms as two groups.
      const choices = field === 'costume'
        ? [h('h4', { class: 'subhead' }, 'Holidays'), choiceGrid(OPTIONS.costume.filter((o) => !UNIFORMS.includes(o)), 'Holiday costumes'),
          h('h4', { class: 'subhead' }, 'Uniforms'), choiceGrid(UNIFORMS, 'Uniforms')]
        : choiceGrid(OPTIONS[field], label(field));
      return h('section', {}, head, FIELD_HINTS[field] && h('p', { class: 'muted small hint' }, FIELD_HINTS[field]), choices);
    }), state.editorTab === 'Costumes & uniforms' ? costumeExpiry() : '');
    drawWardrobe();
  }

  function drawWardrobe() {
    const nameInput = h('input', { placeholder: 'Name, e.g. Work', maxlength: 40, 'aria-label': 'Look name' });
    wardrobe.replaceChildren(
      h('h3', {}, 'Wardrobe'),
      h('p', { class: 'muted small' }, 'Save looks and switch between them in one click.'),
      h('div', { class: 'looks' }, looks.map((l) => h('div', { class: 'look' },
        h('button', { type: 'button', class: 'look-wear', title: `Wear "${l.name}"`, onclick: () => { commit(sanitizeAvatar(l.avatar)); toast(`Wearing "${l.name}". Save to keep it.`); } },
          svgBox(renderAvatar(l.avatar, { expression: 'happy' }), 'avatar'), h('span', {}, l.name)),
        h('div', { class: 'row' },
          h('button', { type: 'button', class: 'small', title: 'Replace with the current design', onclick: async () => {
            try { const { look } = await api('PUT', `/api/me/looks/${l.id}`, { avatar: state.draft }); looks = looks.map((x) => (x.id === l.id ? look : x)); drawWardrobe(); toast('Look updated'); }
            catch (e) { toast(e.message, true); }
          } }, 'Update'),
          h('button', { type: 'button', class: 'small danger', 'aria-label': `Delete look ${l.name}`, onclick: async () => {
            await api('DELETE', `/api/me/looks/${l.id}`); looks = looks.filter((x) => x.id !== l.id); drawWardrobe();
            toast(`Deleted "${l.name}"`, false, { action: { label: 'Undo', run: async () => {
              try { const { look } = await api('POST', '/api/me/looks', { name: l.name, avatar: l.avatar }); looks = [...looks, look]; drawWardrobe(); toast('Restored'); }
              catch (e) { toast(e.message, true); }
            } } });
          } }, '✕'))))),
      h('form', { class: 'row', onsubmit: async (e) => {
        e.preventDefault();
        if (!nameInput.value.trim()) return;
        try { const { look } = await api('POST', '/api/me/looks', { name: nameInput.value, avatar: state.draft }); looks = [...looks, look]; drawWardrobe(); toast('Look saved'); }
        catch (ex) { toast(ex.message, true); }
      } }, nameInput, h('button', { type: 'submit' }, 'Save look')),
    );
  }

  async function save() {
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving…';
    try {
      // Pre-render PNGs locally (only when share links are on) so links work in chat apps that don't display SVG.
      const renders = state.user.shareEnabled ? await renderShareImages(state.draft) : undefined;
      const { user } = await api('PUT', '/api/me/avatar', { avatar: state.draft, renders, costumeUntil: state.costumeUntil });
      state.user = user;
      state.costumeUntil = user.costumeUntil;
      state.dirty = false;
      toast('Avatar saved');
      refresh();
      document.querySelectorAll('.brand .avatar').forEach((el) => { el.innerHTML = renderAvatar(user.avatar, { expression: 'happy' }); });
    } catch (e) { toast(e.message, true); refresh(); }
  }

  const randomize = () => {
    const r = sanitizeAvatar(randomAvatar());
    for (const f of state.locks) r[f] = state.draft[f];
    commit(r);
  };

  const codeOut = h('code', {}, avatarToCode(state.draft));
  const codeIn = h('input', { placeholder: 'Paste a code (LK1-…)', 'aria-label': 'Avatar code to import' });
  const codeBox = h('details', { class: 'more', ontoggle: () => { codeOut.textContent = avatarToCode(state.draft); } },
    h('summary', {}, 'Avatar code'),
    h('p', { class: 'muted small' }, 'A short code for your design. Keep it as a backup or send it to someone to copy your look.'),
    h('div', { class: 'row' }, codeOut, h('button', { type: 'button', class: 'small', onclick: () => copyText(avatarToCode(state.draft), 'Code copied') }, 'Copy')),
    h('form', { class: 'row', onsubmit: (e) => {
      e.preventDefault();
      try { commit(avatarFromCode(codeIn.value)); codeIn.value = ''; toast('Imported. Save to keep it.'); } catch (ex) { toast(ex.message, true); }
    } }, codeIn, h('button', { type: 'submit', class: 'small' }, 'Import')));

  drawPanel();
  refresh();
  return h('div', { class: 'editor' },
    h('div', { class: 'card preview-card' },
      bodyToggle,
      preview,
      poseChips,
      h('details', { class: 'expr-picker' }, h('summary', {}, 'Expressions'), exprChips),
      h('div', { class: 'row' },
        undoBtn, redoBtn, compareBtn,
        h('button', { type: 'button', title: 'Random design. Locked fields stay.', onclick: randomize }, icon('dice'), ' Randomize'),
        h('button', { type: 'button', onclick: () => { commit(sanitizeAvatar(state.user.avatar)); state.costumeUntil = state.user.costumeUntil; state.dirty = false; refresh(); } }, 'Revert'),
        saveBtn),
      codeBox,
      wardrobe,
    ),
    h('div', { class: 'card options-card' }, miniPreview, tabs, panel),
  );
}
