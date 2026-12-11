// Quick-start wizard for new accounts: five short steps instead of the full ten-tab editor.
import { renderAvatar, sanitizeAvatar, randomizeFields, COLOR_FIELDS, OPTIONS } from '/shared/avatar.js';
import { h, svgBox, label, api, toast, modal, radio, radioGroup, keepFocus, icon } from '../lib/dom.js';
import { state, renderShareImages } from '../state.js';
import { thumb, optName } from './editor.js';

const STEPS = [
  { title: 'Face', fields: ['skin', 'faceShape'] },
  { title: 'Hair', fields: ['hairStyle', 'hairColor'] },
  { title: 'Eyes', fields: ['eyes', 'eyeColor', 'glasses'] },
  { title: 'Outfit', fields: ['outfit', 'outfitColor'] },
];

const markOnboarded = () => api('PUT', '/api/me/prefs', { ...state.user.prefs, onboarded: true })
  .then(({ user }) => { state.user = user; })
  .catch(() => { /* not critical: worst case the wizard shows again */ });

/** Show the wizard. Resolves when it is closed (finished or skipped). */
export function welcomeWizard() {
  return new Promise((resolve) => {
    let draft = sanitizeAvatar(state.user.avatar);
    let step = 0; // STEPS.length = done screen
    const preview = h('div', { class: 'avatar big', role: 'img', 'aria-label': 'Your avatar' });
    const body = h('div', { class: 'wizard-body' });
    const progress = h('ol', { class: 'wizard-steps' });
    const back = h('button', { type: 'button', onclick: () => { step--; draw(); } }, 'Back');
    const next = h('button', { type: 'button', class: 'primary', onclick: () => { step++; draw(); } }, 'Next');
    const finish = h('button', { type: 'button', class: 'primary', onclick: save }, 'Save my avatar');
    const set = (k, v) => { draft = { ...draft, [k]: v }; draw(); };

    function fieldPicker(field) {
      const current = draft[field];
      if (COLOR_FIELDS[field]) {
        return h('section', {}, h('h3', {}, label(field)),
          radioGroup(h('div', { class: 'swatches' }, COLOR_FIELDS[field].filter((c) => c !== 'none').map((c) => {
            const b = radio({ 'data-fk': `w-${field}:${c}`, class: 'swatch' + (c === current ? ' selected' : ''), 'aria-label': c, title: c, onclick: () => set(field, c) }, c === current);
            b.style.background = c;
            return b;
          })), label(field)));
      }
      return h('section', {}, h('h3', {}, label(field)),
        radioGroup(h('div', { class: 'choices' }, OPTIONS[field].map((opt) =>
          radio({ 'data-fk': `w-${field}:${opt}`, class: 'choice' + (opt === current ? ' selected' : ''), title: optName(opt), onclick: () => set(field, opt) }, opt === current,
            svgBox(thumb(draft, field, opt), 'avatar'), h('span', {}, optName(opt))))), label(field)));
    }

    function draw() {
      keepFocus(() => {
        const done = step >= STEPS.length;
        preview.innerHTML = renderAvatar(draft, done ? { body: 'full', pose: 'wave', expression: 'happy', caption: 'Hi team!' } : { expression: 'happy' });
        preview.classList.toggle('is-full', done);
        progress.replaceChildren(...[...STEPS.map((s) => s.title), 'Done'].map((t, i) =>
          h('li', { class: i === step ? 'current' : i < step ? 'done' : '', 'aria-current': i === step ? 'step' : null }, t)));
        if (done) {
          body.replaceChildren(
            h('h3', {}, 'Looking good!'),
            h('p', {}, 'Save it and you get 70+ stickers of yourself. You can fine-tune everything later in the editor: clothes, accessories, poses, costumes and more.'));
        } else {
          const s = STEPS[step];
          body.replaceChildren(
            h('div', { class: 'row end wizard-tools' },
              h('button', { type: 'button', class: 'small', 'data-fk': 'w-dice', onclick: () => { draft = sanitizeAvatar(randomizeFields(draft, s.fields)); draw(); } }, icon('dice'), ' Surprise me')),
            ...s.fields.map(fieldPicker));
        }
        back.hidden = step === 0;
        next.hidden = done;
        finish.hidden = !done;
      });
    }

    async function save() {
      finish.disabled = true;
      finish.textContent = 'Saving…';
      try {
        const renders = state.user.shareEnabled ? await renderShareImages(draft) : undefined;
        state.user = (await api('PUT', '/api/me/avatar', { avatar: draft, renders })).user;
        state.draft = null;
        await markOnboarded();
        dlg.close();
        toast('Avatar saved. Click any sticker to copy it.');
      } catch (e) {
        toast(e.message, true);
        finish.disabled = false;
        finish.textContent = 'Save my avatar';
      }
    }

    const dlg = modal('wide wizard',
      h('div', { class: 'row space' },
        h('h2', { id: 'wizard-title' }, 'Welcome! Let’s make your avatar'),
        h('button', { type: 'button', class: 'link', onclick: () => { markOnboarded(); dlg.close(); } }, 'Skip for now')),
      progress,
      h('div', { class: 'wizard-main' }, h('div', { class: 'wizard-preview' }, preview), body),
      h('div', { class: 'row end' }, back, next, finish));
    dlg.setAttribute('aria-labelledby', 'wizard-title');
    dlg.dataset.sticky = '1';
    // Clicking the backdrop shouldn't throw away a half-made avatar; Esc and "Skip" still close it.
    dlg.addEventListener('cancel', () => markOnboarded());
    dlg.addEventListener('close', () => resolve());
    draw();
  });
}
