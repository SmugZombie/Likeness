import { escapeXml } from '/shared/avatar.js';
import { h, api, toast, copyText, confirmDialog, promptDialog } from '../lib/dom.js';
import { state, shareBase, renderShareImages } from '../state.js';

let installPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; });

function signatureCard() {
  const u = state.user;
  if (!u.shareEnabled) {
    return h('div', { class: 'card' }, h('h2', {}, 'Email signature'),
      h('p', { class: 'muted' }, 'Turn on share links above to make an email signature with your avatar (email apps load the image from your secret link).'));
  }
  const sig = { title: '', extra: '', image: 'avatar', size: 64 };
  const preview = h('div', { class: 'sig-preview' });
  const html = () => {
    const src = `${shareBase()}/${sig.image}.png`;
    return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#1e293b"><tr>`
      + `<td style="padding-right:12px;vertical-align:middle"><img src="${escapeXml(src)}" width="${sig.size}" height="${sig.size}" alt="${escapeXml(u.displayName)}" style="display:block;border-radius:50%"></td>`
      + `<td style="vertical-align:middle;border-left:2px solid #6366f1;padding-left:12px"><strong style="font-size:15px">${escapeXml(u.displayName)}</strong>`
      + (sig.title ? `<br><span style="color:#64748b">${escapeXml(sig.title)}</span>` : '')
      + (sig.extra ? `<br><span style="color:#64748b">${escapeXml(sig.extra)}</span>` : '')
      + `</td></tr></table>`;
  };
  const text = () => [u.displayName, sig.title, sig.extra].filter(Boolean).join('\n');
  // The preview is built with classes (the page CSP blocks inline styles); the copied HTML uses inline styles for email apps.
  const draw = () => {
    const img = h('img', { src: `${shareBase()}/${sig.image}.png`, width: sig.size, height: sig.size, alt: '' });
    preview.replaceChildren(h('div', { class: 'sig' }, img,
      h('div', { class: 'sig-text' }, h('strong', {}, u.displayName), sig.title && h('span', {}, sig.title), sig.extra && h('span', {}, sig.extra))));
  };
  draw();
  const input = (key, text) => h('label', {}, text, h('input', { maxlength: 80, oninput: (e) => { sig[key] = e.target.value; draw(); } }));
  return h('div', { class: 'card' },
    h('h2', {}, 'Email signature'),
    h('p', { class: 'muted' }, 'Copy and paste into Gmail, Outlook or Apple Mail signature settings. The image is served from your share link, so rotating the link breaks old signatures.'),
    h('div', { class: 'field-grid' },
      input('title', 'Title'),
      input('extra', 'Extra line (team, phone, pronouns…)'),
      h('label', {}, 'Picture', h('select', { onchange: (e) => { sig.image = e.target.value; draw(); } },
        [['avatar', 'Avatar'], ['hi', 'Hi! sticker'], ['thanks', 'Thank you sticker']].map(([v, t]) => h('option', { value: v }, t)))),
      h('label', {}, 'Size', h('select', { onchange: (e) => { sig.size = Number(e.target.value); draw(); } },
        [[64, 'Small'], [88, 'Medium'], [120, 'Large']].map(([v, t]) => h('option', { value: v }, t))))),
    preview,
    h('div', { class: 'row wrap' },
      h('button', { class: 'primary', type: 'button', onclick: async () => {
        try {
          await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html()], { type: 'text/html' }), 'text/plain': new Blob([text()], { type: 'text/plain' }) })]);
          toast('Signature copied. Paste it into your email settings.');
        } catch { copyText(html(), 'HTML copied'); }
      } }, 'Copy signature'),
      h('button', { type: 'button', onclick: () => copyText(html(), 'HTML copied') }, 'Copy HTML')));
}

function chatCard() {
  const c = state.config?.chat;
  if (!c || (!c.slack && !c.mattermost)) return null;
  const where = [c.slack && 'Slack', c.mattermost && 'Mattermost'].filter(Boolean).join(' and ');
  return h('div', { class: 'card' },
    h('h2', {}, 'Chat command'),
    h('p', { class: 'muted' }, `Your team has the /likeness command in ${where}. Type `, h('code', {}, '/likeness thanks'), ' or ', h('code', {}, '/likeness ship-it'),
      ' to post a sticker. It needs share links on, and your chat username below if it differs from your Likeness username.'));
}

export function renderSettings() {
  const u = state.user;
  const status = state.status || {};
  const form = (title, fields, submitText, onsubmit, extra) => {
    const f = h('form', { class: 'card', onsubmit: async (e) => {
      e.preventDefault();
      try { await onsubmit(Object.fromEntries(new FormData(f)), f); } catch (ex) { toast(ex.message, true); }
    } }, h('h2', {}, title), extra, fields, h('button', { class: 'primary', type: 'submit' }, submitText));
    return f;
  };
  const pw = (name, text, auto) => h('label', {}, text, h('input', { name, type: 'password', required: true, autocomplete: auto }));
  const rerender = () => window.dispatchEvent(new HashChangeEvent('hashchange'));

  const shareLinks = u.shareEnabled ? h('div', { class: 'share-links' },
    ['avatar.png', 'avatar.svg', 'hi.png', 'thanks.png'].map((f) => h('div', { class: 'row' },
      h('code', {}, `${shareBase()}/${f}`), h('button', { type: 'button', onclick: () => copyText(`${shareBase()}/${f}`, 'Link copied') }, 'Copy')))) : null;

  return h('div', { class: 'settings' },
    form('Profile', [
      h('label', {}, 'Display name', h('input', { name: 'displayName', value: u.displayName, required: true, maxlength: 48 })),
      h('label', {}, 'Chat username (optional)', h('input', { name: 'chatHandle', value: u.chatHandle, maxlength: 64, placeholder: u.username, autocapitalize: 'off' })),
    ], 'Save', async (d) => { state.user = (await api('PUT', '/api/me/profile', d)).user; toast('Saved'); rerender(); }),
    status.passwordLogin !== false && form('Password', [pw('current', 'Current password', 'current-password'), pw('next', 'New password (10+ characters)', 'new-password')], 'Change password',
      async (d, f) => { await api('PUT', '/api/me/password', d); f.reset(); toast('Password changed. Other devices were signed out.'); }),
    state.config?.sso && h('div', { class: 'card' },
      h('h2', {}, 'Single sign-on'),
      u.hasSso
        ? [h('p', { class: 'muted' }, 'Your account is linked to your organisation’s sign-in.'),
          status.passwordLogin !== false && h('button', { type: 'button', onclick: async () => {
            if (!await confirmDialog({ title: 'Unlink SSO?', message: 'You will need your Likeness password to sign in.', confirmLabel: 'Unlink' })) return;
            state.user = (await api('DELETE', '/api/me/sso')).user; toast('SSO unlinked'); rerender();
          } }, 'Unlink SSO')]
        : [h('p', { class: 'muted' }, 'Link your organisation account so you can sign in with SSO.'), h('a', { class: 'button', href: '/auth/oidc/start?link=1' }, 'Link SSO account')]),
    h('div', { class: 'card' },
      h('h2', {}, 'Share links'),
      h('p', { class: 'muted' }, 'Off by default. When on, anyone with your secret link can view your avatar and stickers (useful for email signatures, wikis or chat apps that fetch images). Teammates never need this: copying images works without it.'),
      h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: u.shareEnabled, onchange: async (e) => {
        const on = e.target.checked;
        e.target.disabled = true;
        try {
          state.user = (await api('PUT', '/api/me/sharing', { enabled: on })).user;
          if (on) {
            toast('Rendering your share images…');
            state.user = (await api('PUT', '/api/me/renders', { renders: await renderShareImages(state.user.avatar) })).user;
            toast('Share links are on');
          }
        } catch (ex) { toast(ex.message, true); }
        rerender();
      } }), 'Enable public share links'),
      shareLinks,
      u.shareEnabled && h('button', { type: 'button', onclick: async () => {
        if (!await confirmDialog({ title: 'Regenerate share links?', message: 'Your old links, and any email signatures using them, stop working immediately.', confirmLabel: 'Regenerate', danger: true })) return;
        state.user = (await api('POST', '/api/me/sharing/rotate')).user; toast('New links generated'); rerender();
      } }, 'Revoke & regenerate links'),
    ),
    signatureCard(),
    chatCard(),
    installPrompt && h('div', { class: 'card' }, h('h2', {}, 'Install app'),
      h('p', { class: 'muted' }, 'Add Likeness to your home screen or dock for one-tap stickers.'),
      h('button', { type: 'button', onclick: async () => { await installPrompt.prompt(); installPrompt = null; rerender(); } }, 'Install Likeness')),
    h('div', { class: 'card' },
      h('h2', {}, 'Your data'),
      h('p', { class: 'muted' }, 'Likeness stores your username, display name, a password hash, your avatar, saved looks and stickers, and favourites. No analytics, no third-party requests.'),
      h('div', { class: 'row wrap left' },
        h('a', { class: 'button', href: '/api/me/export' }, 'Export my data'),
        h('button', { type: 'button', onclick: async () => { await api('POST', '/api/logout'); state.user = null; location.hash = '#/stickers'; rerender(); } }, 'Sign out'),
        h('button', { type: 'button', class: 'danger', onclick: async () => {
          const ssoOnly = u.hasSso && status.passwordLogin === false;
          const answer = ssoOnly
            ? await promptDialog({ title: 'Delete your account?', message: 'This permanently deletes your account, avatar, looks and stickers. It cannot be undone.', label: `Type your username (${u.username}) to confirm`, mustEqual: u.username, confirmLabel: 'Delete my account', danger: true })
            : await promptDialog({ title: 'Delete your account?', message: 'This permanently deletes your account, avatar, looks and stickers. It cannot be undone.', label: 'Your password', type: 'password', maxLength: 200, confirmLabel: 'Delete my account', danger: true });
          if (!answer) return;
          try { await api('DELETE', '/api/me', ssoOnly ? { confirm: answer } : { password: answer }); state.user = null; toast('Account deleted'); rerender(); } catch (e) { toast(e.message, true); }
        } }, 'Delete my account')),
    ),
  );
}
