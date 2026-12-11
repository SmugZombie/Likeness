import { EXPRESSIONS, PROPS, POSES, ANIMATIONS, isLogo } from '/shared/avatar.js';
import { h, svgBox, label, api, toast, copyText, formatDate, formatDateTime, confirmDialog, promptDialog, secretDialog } from '../lib/dom.js';
import { blobToDataUrl } from '../lib/image.js';
import { state, renderSticker, loadConfig } from '../state.js';

const rerender = () => window.dispatchEvent(new HashChangeEvent('hashchange'));
const joinUrl = (tokenValue) => `${location.origin}/#/join/${tokenValue}`;

function invitesCard(data) {
  const codeEl = h('code', {}, data.inviteCode);
  const created = h('div');
  const f = { label: '', days: '7', maxUses: '1' };
  const sel = (key, opts) => h('select', { onchange: (e) => { f[key] = e.target.value; } },
    opts.map(([v, t]) => h('option', { value: v, selected: v === f[key] }, t)));
  return h('div', { class: 'card' },
    h('h2', {}, 'Invites'),
    h('h3', {}, 'Invite links'),
    h('p', { class: 'muted' }, 'Personal links that expire or work only once. Safer than one shared code.'),
    h('form', { class: 'field-grid', onsubmit: async (e) => {
      e.preventDefault();
      try {
        const { invite } = await api('POST', '/api/admin/invites', { label: f.label, days: f.days ? Number(f.days) : null, maxUses: f.maxUses ? Number(f.maxUses) : null });
        created.replaceChildren(h('div', { class: 'row new-invite' }, h('code', {}, joinUrl(invite.token)), h('button', { type: 'button', onclick: () => copyText(joinUrl(invite.token), 'Invite link copied') }, 'Copy')));
        copyText(joinUrl(invite.token), 'Invite link created and copied');
        setTimeout(rerender, 1500);
      } catch (ex) { toast(ex.message, true); }
    } },
      h('label', {}, 'For (optional)', h('input', { maxlength: 60, placeholder: 'e.g. Sam, design team', oninput: (e) => { f.label = e.target.value; } })),
      h('label', {}, 'Expires', sel('days', [['1', 'in 1 day'], ['7', 'in 7 days'], ['30', 'in 30 days'], ['', 'never']])),
      h('label', {}, 'Uses', sel('maxUses', [['1', 'once'], ['5', '5 people'], ['25', '25 people'], ['', 'unlimited']])),
      h('div', { class: 'align-end' }, h('button', { class: 'primary', type: 'submit' }, 'Create link'))),
    created,
    data.invites.length ? h('table', {},
      h('thead', {}, h('tr', {}, ['For', 'Created', 'Expires', 'Used', ''].map((c) => h('th', {}, c)))),
      h('tbody', {}, data.invites.map((i) => h('tr', { class: i.active ? '' : 'muted' },
        h('td', {}, i.label || '—'),
        h('td', {}, formatDate(i.createdAt), i.createdBy ? h('span', { class: 'muted small' }, ` by @${i.createdBy}`) : ''),
        h('td', {}, i.expiresAt ? formatDate(i.expiresAt) : 'Never'),
        h('td', {}, `${i.uses}${i.maxUses ? ` / ${i.maxUses}` : ''}`, !i.active ? ' (inactive)' : ''),
        h('td', { class: 'row' },
          i.active && h('button', { type: 'button', class: 'small', onclick: () => copyText(joinUrl(i.token), 'Invite link copied') }, 'Copy link'),
          h('button', { type: 'button', class: 'small danger', onclick: async () => { await api('DELETE', `/api/admin/invites/${i.id}`); toast('Invite revoked'); rerender(); } }, 'Revoke')))))) : null,
    h('h3', {}, 'Shared invite code'),
    h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: data.sharedCodeEnabled, onchange: async (e) => {
      try { await api('PUT', '/api/admin/invite/shared', { enabled: e.target.checked }); toast(e.target.checked ? 'Shared code enabled' : 'Shared code disabled'); rerender(); }
      catch (ex) { e.target.checked = !e.target.checked; toast(ex.message, true); }
    } }), 'Allow sign-up with one shared code'),
    data.sharedCodeEnabled && [
      h('p', { class: 'muted' }, `New teammates sign up at ${location.origin}/ with this code. Rotate it if it leaks.`),
      h('div', { class: 'row' }, codeEl,
        h('button', { type: 'button', onclick: () => copyText(codeEl.textContent, 'Code copied') }, 'Copy'),
        h('button', { type: 'button', onclick: async () => { codeEl.textContent = (await api('POST', '/api/admin/invite/rotate')).inviteCode; toast('Invite code rotated'); } }, 'Rotate')),
    ],
  );
}

async function logoFromFile(file) {
  // Normalise any image to a PNG of at most 256px so it stays small.
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 256 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * scale));
    c.height = Math.max(1, Math.round(img.naturalHeight * scale));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return blobToDataUrl(await new Promise((r) => c.toBlob(r, 'image/png')));
  } finally { URL.revokeObjectURL(url); }
}

function brandingCard() {
  const team = structuredClone(state.config.team);
  const save = async (patch, msg) => {
    try { await api('PUT', '/api/admin/team', patch); await loadConfig(); toast(msg); rerender(); } catch (e) { toast(e.message, true); }
  };
  const newColor = h('input', { type: 'color', value: '#6366f1', class: 'custom-color', 'aria-label': 'New team colour' });
  const draft = { caption: '', expression: 'happy', prop: 'none', body: 'bust', pose: 'stand', animation: 'none' };
  const preview = h('div', { class: 'avatar sticker-preview small' });
  const drawPreview = () => { preview.innerHTML = renderSticker(state.user.avatar, { ...draft, caption: draft.caption || 'Your caption' }); };
  drawPreview();
  const sel = (key, list, names = {}) => h('label', {}, label(key), h('select', { onchange: (e) => { draft[key] = e.target.value; drawPreview(); } },
    list.map((v) => h('option', { value: v, selected: v === draft[key] }, names[v] || label(v)))));
  return h('div', { class: 'card' },
    h('h2', {}, 'Team branding'),
    h('h3', {}, 'Team colours'),
    h('p', { class: 'muted' }, 'Shown first in everyone’s clothing and background colour pickers.'),
    h('div', { class: 'row wrap left' },
      team.colors.map((c) => {
        const b = h('button', { type: 'button', class: 'swatch', title: `Remove ${c}`, 'aria-label': `Remove ${c}`, onclick: () => save({ colors: team.colors.filter((x) => x !== c) }, 'Colour removed') });
        b.style.background = c;
        return b;
      }),
      newColor, h('button', { type: 'button', onclick: () => save({ colors: [...team.colors, newColor.value] }, 'Colour added') }, 'Add colour')),
    h('h3', {}, 'Logo'),
    h('p', { class: 'muted' }, 'Becomes the “Team logo” prop in everyone’s sticker maker. PNG, JPEG or SVG; stored as a small PNG.'),
    h('div', { class: 'row wrap left' },
      team.logo ? h('img', { src: team.logo, alt: 'Team logo', class: 'logo-preview' }) : h('span', { class: 'muted' }, 'No logo yet.'),
      h('label', { class: 'button' }, 'Upload…', h('input', { type: 'file', accept: 'image/png,image/jpeg,image/svg+xml,image/webp', hidden: true, onchange: async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
          const dataUrl = await logoFromFile(file);
          if (!isLogo(dataUrl)) throw new Error('That image is too large even after shrinking');
          save({ logo: dataUrl }, 'Logo saved');
        } catch (ex) { toast(ex.message, true); }
      } })),
      team.logo && h('button', { type: 'button', class: 'danger', onclick: () => save({ logo: null }, 'Logo removed') }, 'Remove')),
    h('h3', {}, 'Team stickers'),
    h('p', { class: 'muted' }, 'Extra stickers everyone gets in a “Team” tab, drawn with their own avatar.'),
    h('div', { class: 'grid stickers mini' }, team.stickers.map((s) => h('div', { class: 'sticker-tile' },
      svgBox(renderSticker(state.user.avatar, s), 'avatar sticker', s.caption),
      h('button', { type: 'button', class: 'star', title: 'Remove', 'aria-label': `Remove ${s.caption}`, onclick: () => save({ stickers: team.stickers.filter((x) => x.id !== s.id) }, 'Sticker removed') }, '✕')))),
    h('div', { class: 'composer compact' },
      preview,
      h('form', { class: 'field-grid', onsubmit: (e) => { e.preventDefault(); save({ stickers: [...team.stickers, { ...draft }] }, 'Team sticker added'); } },
        h('label', {}, 'Caption', h('input', { required: true, maxlength: 40, oninput: (e) => { draft.caption = e.target.value; drawPreview(); } })),
        sel('expression', EXPRESSIONS),
        sel('prop', PROPS.filter((p) => p !== 'logo' || team.logo), { logo: 'Team logo' }),
        sel('body', ['bust', 'full'], { bust: 'Head & shoulders', full: 'Full body' }),
        sel('pose', POSES),
        sel('animation', ANIMATIONS),
        h('div', { class: 'align-end' }, h('button', { class: 'primary', type: 'submit' }, 'Add sticker')))),
  );
}

function integrationsCard(i) {
  const origin = i.publicUrl || location.origin;
  const row = (name, on, detail) => h('tr', {}, h('td', {}, name), h('td', {}, on ? h('span', { class: 'pill on' }, 'On') : h('span', { class: 'pill' }, 'Off')), h('td', { class: 'small' }, detail));
  return h('div', { class: 'card' },
    h('h2', {}, 'Integrations'),
    h('table', {}, h('tbody', {},
      row('Single sign-on (OIDC)', !!i.sso, i.sso ? [`Issuer ${i.sso.issuer}. Redirect URI `, h('code', {}, i.sso.redirectUri || 'set PUBLIC_URL'), i.sso.adminGroup ? `. Admin group “${i.sso.adminGroup}”.` : ''] : 'Set OIDC_ISSUER, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET and PUBLIC_URL.'),
      row('Password sign-in', i.passwordLogin, i.passwordLogin ? 'Set DISABLE_PASSWORD_LOGIN=true to require SSO.' : 'Disabled: SSO only.'),
      row('Slack /likeness', i.slack, ['Slash command request URL: ', h('code', {}, `${origin}/hooks/slack`), i.slack ? '' : '. Set SLACK_SIGNING_SECRET.']),
      row('Mattermost /likeness', i.mattermost, ['Slash command request URL: ', h('code', {}, `${origin}/hooks/mattermost`), i.mattermost ? '' : '. Set MATTERMOST_TOKEN.']),
      row('Public URL', !!i.publicUrl, i.publicUrl || 'Set PUBLIC_URL (needed for SSO and chat commands).'),
    )));
}

function usersCard(data) {
  return h('div', { class: 'card' },
    h('h2', {}, `Users (${data.users.length})`),
    h('div', { class: 'table-wrap' }, h('table', {},
      h('thead', {}, h('tr', {}, ['Name', 'Username', 'Joined', 'Sign-in', 'Share links', 'Role', ''].map((c) => h('th', {}, c)))),
      h('tbody', {}, data.users.map((x) => h('tr', {},
        h('td', {}, x.displayName), h('td', {}, '@' + x.username),
        h('td', {}, formatDate(x.createdAt)),
        h('td', {}, x.sso ? 'SSO' : 'Password'),
        h('td', {}, x.shareEnabled ? 'On' : 'Off'),
        h('td', {}, h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: x.isAdmin, onchange: async (e) => {
          try { await api('PATCH', `/api/admin/users/${x.id}`, { isAdmin: e.target.checked }); toast('Role updated'); }
          catch (ex) { e.target.checked = !e.target.checked; toast(ex.message, true); }
        } }), 'Admin')),
        h('td', { class: 'row' }, x.id !== state.user.id && [
          h('button', { type: 'button', class: 'small', onclick: async () => {
            if (!await confirmDialog({ title: `Reset @${x.username}'s password?`, message: 'They will be signed out everywhere and get a temporary password from you.', confirmLabel: 'Reset password', danger: true })) return;
            try {
              const { tempPassword } = await api('PATCH', `/api/admin/users/${x.id}`, { resetPassword: true });
              await secretDialog({ title: `Temporary password for @${x.username}`, message: 'Shown once. Send it to them privately; they should change it after signing in.', value: tempPassword });
            } catch (e) { toast(e.message, true); }
          } }, 'Reset password'),
          h('button', { type: 'button', class: 'small danger', onclick: async () => {
            if (!await promptDialog({ title: `Delete @${x.username}?`, message: 'This permanently deletes their account, avatar, looks and stickers. It cannot be undone.', label: `Type ${x.username} to confirm`, mustEqual: x.username, confirmLabel: 'Delete user', danger: true })) return;
            await api('DELETE', `/api/admin/users/${x.id}`); toast('User deleted'); rerender();
          } }, 'Delete'),
        ]),
      ))))),
  );
}

async function auditCard() {
  const { entries } = await api('GET', '/api/admin/audit?limit=100');
  return h('div', { class: 'card' },
    h('h2', {}, 'Audit log'),
    h('p', { class: 'muted' }, 'Admin actions, sign-ups and deletions. Kept for a year.'),
    entries.length ? h('div', { class: 'table-wrap scroll' }, h('table', {},
      h('thead', {}, h('tr', {}, ['When', 'Who', 'What', 'Details'].map((c) => h('th', {}, c)))),
      h('tbody', {}, entries.map((e) => h('tr', {}, h('td', { class: 'nowrap' }, formatDateTime(e.at)), h('td', {}, e.actor === 'system' ? '—' : '@' + e.actor), h('td', {}, h('code', {}, e.action)), h('td', {}, e.detail))))))
      : h('p', { class: 'muted' }, 'Nothing yet.'));
}

export async function renderAdmin() {
  const [data] = await Promise.all([api('GET', '/api/admin/users'), loadConfig()]);
  return h('div', { class: 'settings' },
    invitesCard(data),
    usersCard(data),
    brandingCard(),
    integrationsCard(data.integrations),
    h('div', { class: 'card' },
      h('h2', {}, 'Backup'),
      h('p', { class: 'muted' }, 'A consistent copy of the whole SQLite database (accounts, avatars, settings). Store it somewhere safe: it contains password hashes and share tokens.'),
      h('a', { class: 'button', href: '/api/admin/backup' }, 'Download backup')),
    await auditCard(),
  );
}
