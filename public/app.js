import { renderAvatar, randomAvatar } from '/shared/avatar.js';
import { h, svgBox, api, confirmDialog } from './lib/dom.js';
import { state, loadConfig, refreshRendersIfStale } from './state.js';
import { renderStickers } from './views/stickers.js';
import { renderEditor, resetEditorState } from './views/editor.js';
import { renderTeam } from './views/team.js';
import { renderSettings } from './views/settings.js';
import { renderAdmin } from './views/admin.js';
import { welcomeWizard } from './views/welcome.js';

// ---------- auth ----------
async function renderAuth(root, { invite = '', ssoError = '' } = {}) {
  const status = state.status = await api('GET', '/api/status');
  const { needsSetup, sso, passwordLogin } = status;
  let mode = needsSetup || invite ? 'signup' : 'login';
  const draw = () => {
    const err = h('p', { class: 'error-text', role: 'alert' }, ssoError);
    const showPassword = passwordLogin || needsSetup;
    const form = h('form', { class: 'card auth', onsubmit: async (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form));
      try {
        const { user } = await api('POST', mode === 'login' ? '/api/login' : '/api/signup', f);
        state.user = user;
        location.hash = mode === 'signup' ? '#/editor' : (/^#\/(join|login)/.test(location.hash) ? '#/stickers' : location.hash || '#/stickers');
        route();
      } catch (ex) { err.textContent = ex.message; }
    } },
      svgBox(renderAvatar(randomAvatar(), { expression: 'wink' }), 'avatar hero'),
      h('h1', {}, 'Likeness'),
      h('p', { class: 'muted' }, needsSetup
        ? 'First run: create the admin account. The setup code is printed in the server log.'
        : invite ? 'You’ve been invited! Create your account to make your avatar.' : 'Your team’s private avatar & sticker studio. Nothing leaves this server.'),
      sso && !needsSetup && h('a', { class: 'button primary', href: '/auth/oidc/start' }, sso.label),
      sso && !needsSetup && showPassword && h('p', { class: 'muted small divider' }, 'or'),
      showPassword && [
        h('label', {}, 'Username', h('input', { name: 'username', required: true, autocomplete: 'username', autocapitalize: 'off' })),
        mode === 'signup' && h('label', {}, 'Display name', h('input', { name: 'displayName', required: true, maxlength: 48 })),
        h('label', {}, 'Password', h('input', { name: 'password', type: 'password', required: true, minlength: mode === 'signup' ? 10 : null, autocomplete: mode === 'signup' ? 'new-password' : 'current-password' })),
        mode === 'signup' && h('label', { hidden: !!invite }, needsSetup ? 'Setup code' : 'Invite code', h('input', { name: 'inviteCode', required: true, autocomplete: 'off', value: invite })),
      ],
      err,
      showPassword && h('button', { class: sso && !needsSetup ? '' : 'primary', type: 'submit' }, mode === 'login' ? 'Sign in' : 'Create account'),
      showPassword && !needsSetup && h('button', { type: 'button', class: 'link', onclick: () => { mode = mode === 'login' ? 'signup' : 'login'; ssoError = ''; draw(); } },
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
    h('a', { class: 'skip', href: '#main', onclick: (e) => { e.preventDefault(); document.getElementById('main')?.focus(); } }, 'Skip to content'),
    h('header', { class: 'topbar' },
      h('a', { class: 'brand', href: '#/stickers' }, svgBox(renderAvatar(state.user.avatar, { expression: 'happy' }), 'avatar tiny'), 'Likeness'),
      h('nav', { 'aria-label': 'Main' }, nav.map(([id, text]) => h('a', { href: `#/${id}`, class: id === active ? 'active' : '', 'aria-current': id === active ? 'page' : null }, text))),
    ),
    h('main', { class: 'content', id: 'main', tabindex: '-1' }, content),
  );
}

// ---------- router ----------
const parseHash = () => {
  const raw = location.hash.replace(/^#\//, '');
  const [pathPart, query = ''] = raw.split('?');
  const [view, ...rest] = pathPart.split('/');
  return { view: view || 'stickers', rest, params: new URLSearchParams(query) };
};

const TITLES = { stickers: 'Stickers', editor: 'Edit avatar', team: 'Team', settings: 'Settings', admin: 'Admin' };
const setTitle = (page) => { document.title = page ? `${page} · Likeness` : "Likeness: your team's private avatar and sticker studio"; };

async function route() {
  const root = document.getElementById('app');
  const { view, rest, params } = parseHash();
  if (!state.user) {
    try { state.user = (await api('GET', '/api/me')).user; } catch {
      setTitle(view === 'join' ? 'Join your team' : 'Sign in');
      return renderAuth(root, { invite: view === 'join' ? decodeURIComponent(rest[0] || '') : '', ssoError: params.get('sso_error') || '' });
    }
  }
  if (view === 'join' || view === 'login') { history.replaceState(null, '', '#/stickers'); return route(); }
  if (!state.status) state.status = await api('GET', '/api/status').catch(() => ({}));
  if (!state.config) await loadConfig().catch(() => { state.config = { team: { stickers: [], colors: [], logo: null } }; });
  if (view !== 'editor') resetEditorState();
  const views = { stickers: renderStickers, editor: renderEditor, team: renderTeam, settings: renderSettings, admin: renderAdmin };
  const name = views[view] && (view !== 'admin' || state.user.isAdmin) ? view : 'stickers';
  setTitle(TITLES[name]);
  try {
    root.replaceChildren(shell(name, await views[name]()));
  } catch (e) {
    if (e.status === 401) { state.user = null; state.config = null; state.mine = null; return route(); }
    root.replaceChildren(shell(name, h('p', { class: 'error-text' }, e.message)));
  }
  refreshRendersIfStale();
  if (state.user?.prefs?.onboarded === false && !wizardShown) {
    wizardShown = true;
    welcomeWizard().then(() => { if (name === 'stickers' || name === 'team') route(); });
  }
}
let wizardShown = false;

window.addEventListener('hashchange', async (e) => {
  if (state.dirty && e.isTrusted !== false && !location.hash.startsWith('#/editor')) {
    const target = location.hash;
    history.replaceState(null, '', '#/editor');
    const leave = await confirmDialog({ title: 'Leave without saving?', message: 'You have unsaved avatar changes.', confirmLabel: 'Discard changes', danger: true });
    if (!leave) return;
    state.dirty = false;
    location.hash = target;
    return;
  }
  if (!state.user) { state.config = null; state.mine = null; }
  route();
});
window.addEventListener('beforeunload', (e) => { if (state.dirty) e.preventDefault(); });

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('/sw.js').catch(() => { /* offline support is optional */ });
}

route();
