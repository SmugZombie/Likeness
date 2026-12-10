import {
  renderAvatar, sanitizeAvatar, randomAvatar, OPTIONS, COLOR_FIELDS, EXPRESSIONS, PROPS, POSES, BODIES,
  STICKERS, STICKER_GROUPS, stickerGroup,
} from '/shared/avatar.js';

// ---------- tiny DOM helpers ----------
function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v; // only ever used with renderer output (sanitised SVG)
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const c of children.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}
const svgBox = (svg, cls = 'avatar') => h('div', { class: cls, html: svg });
const label = (s) => s.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());

let toastTimer;
function toast(msg, isError = false) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'show' + (isError ? ' error' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.className = ''), 2600);
}

async function api(method, url, body) {
  const res = await fetch(url, {
    method, credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Request failed (${res.status})`), { status: res.status });
  return data;
}

// ---------- image export (all local, in the browser) ----------
async function svgToPngBlob(svg, width = 512) {
  // Give the SVG explicit pixel dimensions so every browser rasterises it at full size.
  const [, , vw, vh] = (/viewBox="([^"]+)"/.exec(svg)?.[1] || '0 0 200 200').split(' ').map(Number);
  const ratio = vh / vw;
  const sized = svg.replace('<svg ', `<svg width="${width}" height="${Math.round(width * ratio)}" `);
  const blob = new Blob([sized], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = Math.round(width * ratio);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise((r) => canvas.toBlob(r, 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}
const blobToDataUrl = (b) => new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
function download(blob, name) {
  const a = h('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function copyImage(svg) {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': svgToPngBlob(svg, 512) })]);
    toast('Copied! Paste it into any chat.');
  } catch {
    toast('Your browser blocked image copy (needs HTTPS). Use Download instead.', true);
  }
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast('Link copied'); }
  catch { prompt('Copy this link:', text); }
}

// ---------- state ----------
const state = { user: null, draft: null, dirty: false, editorTab: 'Face', previewExpr: 'happy', previewBody: 'bust', previewPose: 'stand' };
const shareBase = () => `${location.origin}/s/${state.user.shareToken}`;

// ---------- auth ----------
async function renderAuth(root) {
  const { needsSetup } = await api('GET', '/api/status');
  let mode = needsSetup ? 'signup' : 'login';
  const draw = () => {
    const err = h('p', { class: 'error-text' });
    const form = h('form', { class: 'card auth', onsubmit: async (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form));
      try {
        const { user } = await api('POST', mode === 'login' ? '/api/login' : '/api/signup', f);
        state.user = user;
        location.hash = mode === 'signup' ? '#/editor' : location.hash || '#/stickers';
        route();
      } catch (ex) { err.textContent = ex.message; }
    } },
      svgBox(renderAvatar(randomAvatar(), { expression: 'wink' }), 'avatar hero'),
      h('h1', {}, 'Likeness'),
      h('p', { class: 'muted' }, needsSetup
        ? 'First run: create the admin account. The setup code is printed in the server log.'
        : 'Your team’s private avatar & sticker studio. Nothing leaves this server.'),
      h('label', {}, 'Username', h('input', { name: 'username', required: true, autocomplete: 'username', autocapitalize: 'off' })),
      mode === 'signup' && h('label', {}, 'Display name', h('input', { name: 'displayName', required: true, maxlength: 48 })),
      h('label', {}, 'Password', h('input', { name: 'password', type: 'password', required: true, minlength: mode === 'signup' ? 10 : null, autocomplete: mode === 'signup' ? 'new-password' : 'current-password' })),
      mode === 'signup' && h('label', {}, needsSetup ? 'Setup code' : 'Invite code', h('input', { name: 'inviteCode', required: true, autocomplete: 'off' })),
      err,
      h('button', { class: 'primary', type: 'submit' }, mode === 'login' ? 'Sign in' : 'Create account'),
      !needsSetup && h('button', { type: 'button', class: 'link', onclick: () => { mode = mode === 'login' ? 'signup' : 'login'; draw(); } },
        mode === 'login' ? 'Have an invite code? Create an account' : 'Already have an account? Sign in'),
    );
    root.replaceChildren(h('main', { class: 'auth-wrap' }, form));
  };
  draw();
}

// ---------- shell ----------
const NAV = [['stickers', 'Stickers'], ['editor', 'My avatar'], ['team', 'Team'], ['settings', 'Settings']];
function shell(active, content) {
  const nav = [...NAV, ...(state.user.isAdmin ? [['admin', 'Admin']] : [])];
  return h('div', { class: 'shell' },
    h('header', { class: 'topbar' },
      h('a', { class: 'brand', href: '#/stickers' }, svgBox(renderAvatar(state.user.avatar, { expression: 'happy' }), 'avatar tiny'), 'Likeness'),
      h('nav', {}, nav.map(([id, text]) => h('a', { href: `#/${id}`, class: id === active ? 'active' : '' }, text))),
    ),
    h('main', { class: 'content' }, content),
  );
}

// ---------- editor ----------
const TABS = {
  Face: ['faceShape', 'skin', 'freckles'],
  Hair: ['hairStyle', 'hairColor'],
  Eyes: ['eyes', 'eyeColor', 'brows'],
  Features: ['nose', 'facialHair'],
  Top: ['outfit', 'outfitColor', 'pattern', 'accentColor'],
  Bottoms: ['bottoms', 'bottomColor'],
  Shoes: ['shoes', 'shoeColor'],
  Body: ['bodyShape', 'background'],
  Extras: ['glasses', 'headwear', 'earrings'],
  'Filters & costumes': ['filter', 'costume'],
};
const FULL_BODY_TABS = new Set(['Top', 'Bottoms', 'Shoes', 'Body']);
// Thumbnails for these fields are cropped from the full-body render so the detail is visible.
const THUMB_CROP = { bottoms: '40 199 120 135', shoes: '55 290 90 46', bodyShape: '0 0 200 340' };
const FIELD_HINTS = {
  filter: 'Turns you into something spooky. Saved as your look until you switch it off.',
  costume: 'Seasonal outfits. Pick one for the holidays, set it back to None afterwards.',
};
function thumb(cfg, field, opt) {
  const next = { ...cfg, [field]: opt };
  if (THUMB_CROP[field]) {
    return renderAvatar(next, { body: 'full', expression: 'neutral', transparent: field !== 'bodyShape' })
      .replace(/viewBox="[^"]+"/, `viewBox="${THUMB_CROP[field]}"`);
  }
  return renderAvatar(next, { expression: field === 'filter' || field === 'costume' ? 'happy' : 'neutral' });
}

function renderEditor() {
  if (!state.draft) state.draft = sanitizeAvatar(state.user.avatar);
  const preview = h('div', { class: 'avatar big' });
  const saveBtn = h('button', { class: 'primary', onclick: save }, 'Save');
  const panel = h('div', { class: 'options' });
  const tabs = h('div', { class: 'tabs' });
  const bodyToggle = h('div', { class: 'seg' });
  const poseChips = h('div', { class: 'chips' });
  const exprChips = h('div', { class: 'chips' });

  const refresh = () => {
    preview.innerHTML = renderAvatar(state.draft, { expression: state.previewExpr, body: state.previewBody, pose: state.previewPose });
    preview.classList.toggle('is-full', state.previewBody === 'full');
    saveBtn.disabled = !state.dirty;
    saveBtn.textContent = state.dirty ? 'Save' : 'Saved';
    bodyToggle.replaceChildren(...[['bust', 'Head'], ['full', 'Full body']].map(([v, t]) =>
      h('button', { class: v === state.previewBody ? 'selected' : '', onclick: () => { state.previewBody = v; refresh(); } }, t)));
    poseChips.hidden = state.previewBody !== 'full';
    poseChips.replaceChildren(...POSES.map((p) => h('button', { class: 'chip' + (p === state.previewPose ? ' selected' : ''), onclick: () => { state.previewPose = p; refresh(); } }, label(p))));
    exprChips.replaceChildren(...EXPRESSIONS.map((e) => h('button', { class: 'chip' + (e === state.previewExpr ? ' selected' : ''), onclick: () => { state.previewExpr = e; refresh(); } }, label(e))));
  };
  const set = (k, v) => { state.draft = { ...state.draft, [k]: v }; state.dirty = true; drawPanel(); refresh(); };

  function drawPanel() {
    tabs.replaceChildren(...Object.keys(TABS).map((t) =>
      h('button', { class: t === state.editorTab ? 'tab active' : 'tab', onclick: () => {
        state.editorTab = t;
        if (FULL_BODY_TABS.has(t)) state.previewBody = 'full';
        drawPanel(); refresh();
      } }, t)));
    panel.replaceChildren(...TABS[state.editorTab].map((field) => {
      const current = state.draft[field];
      if (COLOR_FIELDS[field]) {
        return h('section', {}, h('h3', {}, label(field)), h('div', { class: 'swatches' },
          COLOR_FIELDS[field].map((c) => {
            const b = h('button', { class: 'swatch' + (c === current ? ' selected' : '') + (c === 'none' ? ' none' : ''),
              title: c === 'none' ? 'Transparent' : c, 'aria-label': c, onclick: () => set(field, c) });
            if (c !== 'none') b.style.background = c; // CSSOM, allowed by CSP
            return b;
          }),
          h('input', { type: 'color', class: 'custom-color', title: 'Custom colour', value: /^#/.test(current) ? current : '#ffffff',
            onchange: (e) => set(field, e.target.value) }),
        ));
      }
      return h('section', {}, h('h3', {}, label(field)), FIELD_HINTS[field] && h('p', { class: 'muted small hint' }, FIELD_HINTS[field]),
        h('div', { class: 'choices' + (THUMB_CROP[field] ? ' crop-' + field : '') },
          OPTIONS[field].map((opt) => h('button', { class: 'choice' + (opt === current ? ' selected' : ''), title: label(opt), onclick: () => set(field, opt) },
            svgBox(thumb(state.draft, field, opt), 'avatar'), h('span', {}, label(opt))))));
    }));
  }

  async function save() {
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving…';
    try {
      // Pre-render PNGs locally so opt-in share links work in chat apps that don't display SVG.
      const renders = { avatar: await blobToDataUrl(await svgToPngBlob(renderAvatar(state.draft, { expression: 'happy' }), 320)) };
      for (const s of STICKERS) renders[s.id] = await blobToDataUrl(await svgToPngBlob(renderAvatar(state.draft, s), 320));
      const { user } = await api('PUT', '/api/me/avatar', { avatar: state.draft, renders });
      state.user = user;
      state.dirty = false;
      toast('Avatar saved');
      route();
    } catch (e) { toast(e.message, true); refresh(); }
  }

  drawPanel();
  refresh();
  return h('div', { class: 'editor' },
    h('div', { class: 'card preview-card' },
      bodyToggle,
      preview,
      poseChips,
      h('details', { class: 'expr-picker' }, h('summary', {}, 'Expressions'), exprChips),
      h('div', { class: 'row' },
        h('button', { onclick: () => { state.draft = sanitizeAvatar(randomAvatar()); state.dirty = true; drawPanel(); refresh(); } }, '🎲 Randomize'),
        h('button', { onclick: () => { state.draft = sanitizeAvatar(state.user.avatar); state.dirty = false; drawPanel(); refresh(); } }, 'Undo changes'),
        saveBtn),
    ),
    h('div', { class: 'card' }, tabs, panel),
  );
}

// ---------- stickers ----------
function stickerDialog(svg, filename, shareUrl) {
  const dlg = h('dialog', { class: 'card dialog', onclose: () => dlg.remove() },
    svgBox(svg, 'avatar big'),
    h('div', { class: 'row wrap' },
      h('button', { class: 'primary', onclick: () => copyImage(svg) }, 'Copy image'),
      h('button', { onclick: async () => download(await svgToPngBlob(svg, 512), filename + '.png') }, 'Download PNG'),
      h('button', { onclick: () => download(new Blob([svg], { type: 'image/svg+xml' }), filename + '.svg') }, 'Download SVG'),
      shareUrl && h('button', { onclick: () => copyText(shareUrl) }, 'Copy share link'),
      h('button', { class: 'link', onclick: () => dlg.close() }, 'Close')),
    !shareUrl && h('p', { class: 'muted small' }, 'Share links are off. Turn them on in Settings if you want hosted image URLs.'),
  );
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  document.body.append(dlg);
  dlg.showModal();
}

function renderStickers() {
  const u = state.user;
  const custom = { body: 'bust', pose: 'stand', expression: 'happy', prop: 'coffee', filter: 'mine', costume: 'mine', caption: 'Hello team' };
  const cPreview = h('div', { class: 'avatar sticker-preview' });
  const opts = () => ({ ...custom, filter: custom.filter === 'mine' ? undefined : custom.filter, costume: custom.costume === 'mine' ? undefined : custom.costume });
  const poseField = h('div');
  const drawCustom = () => {
    cPreview.innerHTML = renderAvatar(u.avatar, opts());
    poseField.hidden = custom.body !== 'full';
  };
  const sel = (key, list, text = label(key), names = {}) => h('label', {}, text, h('select', { onchange: (e) => { custom[key] = e.target.value; drawCustom(); } },
    list.map((v) => h('option', { value: v, selected: v === custom[key] }, names[v] || label(v)))));
  poseField.append(sel('pose', POSES));
  drawCustom();

  const filterTabs = h('div', { class: 'tabs' });
  const grid = h('div', { class: 'grid stickers' });
  let group = 'All';
  const drawGrid = () => {
    filterTabs.replaceChildren(...['All', ...STICKER_GROUPS].map((g) => h('button', { class: 'tab' + (g === group ? ' active' : ''), onclick: () => { group = g; drawGrid(); } }, g)));
    grid.replaceChildren(...STICKERS.filter((s) => group === 'All' || stickerGroup(s) === group).map((s) => {
      const svg = renderAvatar(u.avatar, s);
      return h('button', { class: 'sticker' + (s.body === 'full' ? ' tall' : ''), title: s.caption, onclick: () => stickerDialog(svg, `${u.username}-${s.id}`, u.shareEnabled ? `${shareBase()}/${s.id}.png` : null) }, svgBox(svg));
    }));
  };
  drawGrid();

  return h('div', {},
    h('div', { class: 'section-head' }, h('h2', {}, 'Your stickers'), h('p', { class: 'muted' }, 'Click a sticker to copy it, then paste into Slack, Teams, email or docs.')),
    filterTabs,
    grid,
    h('div', { class: 'card composer' },
      cPreview,
      h('div', { class: 'composer-form' },
        h('h2', {}, 'Make your own'),
        sel('body', BODIES, 'Framing', { bust: 'Head & shoulders', full: 'Full body' }),
        poseField,
        sel('expression', EXPRESSIONS),
        sel('prop', PROPS),
        sel('filter', ['mine', ...OPTIONS.filter], 'Filter', { mine: 'As my avatar' }),
        sel('costume', ['mine', ...OPTIONS.costume], 'Costume', { mine: 'As my avatar' }),
        h('label', {}, 'Caption', h('input', { value: custom.caption, maxlength: 40, oninput: (e) => { custom.caption = e.target.value; drawCustom(); } })),
        h('button', { class: 'primary', onclick: () => {
          const o = opts();
          const svg = renderAvatar(u.avatar, o);
          const qs = new URLSearchParams({ b: o.body, pose: o.pose, e: o.expression, p: o.prop, c: o.caption });
          if (o.filter) qs.set('f', o.filter);
          if (o.costume) qs.set('k', o.costume);
          stickerDialog(svg, `${u.username}-custom`, u.shareEnabled ? `${shareBase()}/custom.svg?${qs}` : null);
        } }, 'Use this sticker'),
      ),
    ),
  );
}

// ---------- team ----------
async function renderTeam() {
  const { team } = await api('GET', '/api/team');
  const search = h('input', { type: 'search', placeholder: 'Search people…', class: 'search' });
  const grid = h('div', { class: 'grid team' });
  const draw = () => {
    const term = search.value.trim().toLowerCase();
    grid.replaceChildren(...team.filter((t) => !term || t.displayName.toLowerCase().includes(term) || t.username.toLowerCase().includes(term))
      .map((t) => h('button', { class: 'card person', onclick: () => personDialog(t) },
        svgBox(renderAvatar(t.avatar, { expression: 'happy', body: 'full', pose: 'wave' }), 'avatar full'), h('strong', {}, t.displayName), h('span', { class: 'muted small' }, '@' + t.username))));
  };
  search.addEventListener('input', draw);
  draw();
  return h('div', {}, h('div', { class: 'section-head' }, h('h2', {}, `Team (${team.length})`), search), grid);
}

function personDialog(t) {
  const dlg = h('dialog', { class: 'card dialog wide', onclose: () => dlg.remove() },
    h('h2', {}, t.displayName),
    h('div', { class: 'grid stickers' }, ['hi', 'on-it', 'thanks', 'lol', 'hello', 'yay', 'great-job', 'nailed-it'].map((id) => STICKERS.find((x) => x.id === id)).map((s) => {
      const svg = renderAvatar(t.avatar, s);
      return h('button', { class: 'sticker', onclick: () => copyImage(svg), title: 'Copy' }, svgBox(svg));
    })),
    h('p', { class: 'muted small' }, 'Click to copy a teammate sticker (great for shout-outs).'),
    h('button', { onclick: () => dlg.close() }, 'Close'));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  document.body.append(dlg);
  dlg.showModal();
}

// ---------- settings ----------
function renderSettings() {
  const u = state.user;
  const form = (title, fields, submitText, onsubmit, extra) => {
    const f = h('form', { class: 'card', onsubmit: async (e) => {
      e.preventDefault();
      try { await onsubmit(Object.fromEntries(new FormData(f)), f); } catch (ex) { toast(ex.message, true); }
    } }, h('h2', {}, title), extra, fields, h('button', { class: 'primary', type: 'submit' }, submitText));
    return f;
  };
  const pw = (name, text, auto) => h('label', {}, text, h('input', { name, type: 'password', required: true, autocomplete: auto }));

  const shareLinks = u.shareEnabled ? h('div', { class: 'share-links' },
    ['avatar.png', 'avatar.svg', 'hi.png', 'thanks.png'].map((f) => h('div', { class: 'row' },
      h('code', {}, `${shareBase()}/${f}`), h('button', { type: 'button', onclick: () => copyText(`${shareBase()}/${f}`) }, 'Copy')))) : null;

  return h('div', { class: 'settings' },
    form('Profile', [h('label', {}, 'Display name', h('input', { name: 'displayName', value: u.displayName, required: true, maxlength: 48 }))], 'Save',
      async (d) => { state.user = (await api('PUT', '/api/me/profile', d)).user; toast('Saved'); route(); }),
    form('Password', [pw('current', 'Current password', 'current-password'), pw('next', 'New password (10+ characters)', 'new-password')], 'Change password',
      async (d, f) => { await api('PUT', '/api/me/password', d); f.reset(); toast('Password changed. Other devices were signed out.'); }),
    h('div', { class: 'card' },
      h('h2', {}, 'Share links'),
      h('p', { class: 'muted' }, 'Off by default. When on, anyone with your secret link can view your avatar and stickers (useful for email signatures, wikis or chat apps that fetch images). Teammates never need this: copying images works without it.'),
      h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: u.shareEnabled, onchange: async (e) => {
        state.user = (await api('PUT', '/api/me/sharing', { enabled: e.target.checked })).user; route();
      } }), 'Enable public share links'),
      shareLinks,
      u.shareEnabled && h('button', { onclick: async () => {
        if (!confirm('Old links will stop working immediately. Continue?')) return;
        state.user = (await api('POST', '/api/me/sharing/rotate')).user; toast('New links generated'); route();
      } }, 'Revoke & regenerate links'),
    ),
    h('div', { class: 'card' },
      h('h2', {}, 'Your data'),
      h('p', { class: 'muted' }, 'Likeness stores only your username, display name, a password hash and your avatar settings. No analytics, no third-party requests.'),
      h('div', { class: 'row wrap' },
        h('a', { class: 'button', href: '/api/me/export' }, 'Export my data'),
        h('button', { onclick: async () => { await api('POST', '/api/logout'); state.user = null; route(); } }, 'Sign out'),
        h('button', { class: 'danger', onclick: async () => {
          const password = prompt('This permanently deletes your account and avatar. Enter your password to confirm:');
          if (!password) return;
          try { await api('DELETE', '/api/me', { password }); state.user = null; toast('Account deleted'); route(); } catch (e) { toast(e.message, true); }
        } }, 'Delete my account')),
    ),
  );
}

// ---------- admin ----------
async function renderAdmin() {
  const data = await api('GET', '/api/admin/users');
  const inviteEl = h('code', {}, data.inviteCode);
  const signupUrl = () => `${location.origin}/`;
  return h('div', { class: 'settings' },
    h('div', { class: 'card' },
      h('h2', {}, 'Invite code'),
      h('p', { class: 'muted' }, `New teammates sign up at ${signupUrl()} with this code. Rotate it if it leaks.`),
      h('div', { class: 'row' }, inviteEl,
        h('button', { onclick: () => copyText(inviteEl.textContent) }, 'Copy'),
        h('button', { onclick: async () => { inviteEl.textContent = (await api('POST', '/api/admin/invite/rotate')).inviteCode; toast('Invite code rotated'); } }, 'Rotate')),
    ),
    h('div', { class: 'card' },
      h('h2', {}, `Users (${data.users.length})`),
      h('table', {},
        h('thead', {}, h('tr', {}, ['Name', 'Username', 'Joined', 'Share links', 'Role', ''].map((c) => h('th', {}, c)))),
        h('tbody', {}, data.users.map((x) => h('tr', {},
          h('td', {}, x.displayName), h('td', {}, '@' + x.username),
          h('td', {}, new Date(x.createdAt).toLocaleDateString()),
          h('td', {}, x.shareEnabled ? 'On' : 'Off'),
          h('td', {}, h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: x.isAdmin, onchange: async (e) => {
            try { await api('PATCH', `/api/admin/users/${x.id}`, { isAdmin: e.target.checked }); toast('Role updated'); }
            catch (ex) { e.target.checked = !e.target.checked; toast(ex.message, true); }
          } }), 'Admin')),
          h('td', { class: 'row' }, x.id !== state.user.id && [
            h('button', { class: 'small', onclick: async () => {
              if (!confirm(`Reset password for @${x.username}? They will be signed out.`)) return;
              const { tempPassword } = await api('PATCH', `/api/admin/users/${x.id}`, { resetPassword: true });
              prompt(`Temporary password for @${x.username} (shown once):`, tempPassword);
            } }, 'Reset password'),
            h('button', { class: 'small danger', onclick: async () => {
              if (!confirm(`Permanently delete @${x.username} and their avatar?`)) return;
              await api('DELETE', `/api/admin/users/${x.id}`); toast('User deleted'); route();
            } }, 'Delete'),
          ]),
        )))),
    ),
  );
}

// ---------- router ----------
async function route() {
  const root = document.getElementById('app');
  if (!state.user) {
    try { state.user = (await api('GET', '/api/me')).user; } catch { return renderAuth(root); }
  }
  const view = (location.hash.replace(/^#\//, '') || 'stickers').split('?')[0];
  if (view !== 'editor') { state.draft = null; state.dirty = false; }
  const views = { stickers: renderStickers, editor: renderEditor, team: renderTeam, settings: renderSettings, admin: renderAdmin };
  const fn = views[view] && (view !== 'admin' || state.user.isAdmin) ? views[view] : renderStickers;
  try {
    root.replaceChildren(shell(view, await fn()));
  } catch (e) {
    if (e.status === 401) { state.user = null; return route(); }
    root.replaceChildren(shell(view, h('p', { class: 'error-text' }, e.message)));
  }
}

window.addEventListener('hashchange', () => {
  if (state.dirty && !confirm('You have unsaved avatar changes. Leave anyway?')) return;
  state.dirty = false;
  route();
});
window.addEventListener('beforeunload', (e) => { if (state.dirty) e.preventDefault(); });
route();
