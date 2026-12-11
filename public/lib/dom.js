// Tiny DOM + API helpers shared by every view.

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v; // only ever used with renderer output (sanitised SVG)
    else if (k === 'value' && (tag === 'input' || tag === 'textarea' || tag === 'select')) el.value = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const c of children.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}

/** Wrap renderer SVG output. `alt` gives it an accessible name. */
export const svgBox = (svg, cls = 'avatar', alt = null) =>
  h('div', { class: cls, html: svg, role: alt ? 'img' : null, 'aria-label': alt, 'aria-hidden': alt ? null : 'true' });

export const label = (s) => String(s).replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());

let toastTimer;
/**
 * Show a short message. Pass `action: { label, run }` for an inline button such as "Undo";
 * toasts with an action stay up longer.
 */
export function toast(msg, isError = false, { action } = {}) {
  const t = document.getElementById('toast');
  t.replaceChildren(msg);
  if (action) {
    t.append(h('button', { type: 'button', class: 'toast-action', onclick: () => { t.className = ''; action.run(); } }, action.label));
  }
  t.className = 'show' + (isError ? ' error' : '') + (action ? ' has-action' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.className = ''), action ? 6000 : 2800);
}

export async function api(method, url, body) {
  const res = await fetch(url, {
    method, credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Request failed (${res.status})`), { status: res.status });
  return data;
}

export async function copyText(text, msg = 'Copied') {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch { secretDialog({ title: 'Copy this', message: 'Your browser blocked automatic copying. Select the text and copy it.', value: text }); }
}

/** A modal dialog. Returns the <dialog>; it removes itself on close. */
export function modal(cls, ...children) {
  const dlg = h('dialog', { class: 'card dialog ' + (cls || ''), onclose: () => dlg.remove() }, ...children);
  // Clicking the backdrop closes it, unless the dialog sets data-sticky.
  dlg.addEventListener('click', (e) => { if (e.target === dlg && !dlg.dataset.sticky) dlg.close(); });
  document.body.append(dlg);
  dlg.showModal();
  return dlg;
}

// ---------- in-app dialogs (replace window.confirm / window.prompt) ----------
function askDialog({ title, message, body = [], confirmLabel = 'OK', cancelLabel = 'Cancel', danger = false, onOpen, result }) {
  return new Promise((resolve) => {
    let value = null;
    const ok = h('button', { type: 'submit', class: danger ? 'danger' : 'primary' }, confirmLabel);
    const form = h('form', { method: 'dialog', class: 'ask', onsubmit: (e) => {
      e.preventDefault();
      if (ok.disabled) return;
      value = result();
      dlg.close();
    } },
      h('h2', {}, title),
      message ? h('p', { class: 'muted' }, message) : null,
      ...body,
      h('div', { class: 'row end' },
        cancelLabel ? h('button', { type: 'button', onclick: () => dlg.close() }, cancelLabel) : null,
        ok),
    );
    const dlg = modal('ask-dialog', form);
    const head = form.querySelector('h2'); head.id = 'ask-' + Math.random().toString(36).slice(2); dlg.setAttribute('aria-labelledby', head.id);
    dlg.addEventListener('close', () => resolve(value));
    onOpen?.(ok);
  });
}

/** Ask a yes/no question. Resolves true when confirmed. */
export async function confirmDialog({ title, message, confirmLabel = 'OK', danger = false }) {
  return (await askDialog({ title, message, confirmLabel, danger, result: () => true,
    onOpen: (ok) => ok.focus() })) === true;
}

/**
 * Ask for a line of text. Resolves the trimmed text, or null if cancelled.
 * `mustEqual` keeps the confirm button disabled until the text matches exactly (for "type your name to delete").
 */
export async function promptDialog({ title, message, label: text = '', value = '', confirmLabel = 'OK', danger = false, mustEqual = null, maxLength = 80, type = 'text' }) {
  const input = h('input', { type, value, maxlength: String(maxLength), autocomplete: type === 'password' ? 'current-password' : 'off', spellcheck: 'false', 'aria-label': text || title });
  return askDialog({
    title, message, confirmLabel, danger,
    body: [text ? h('label', {}, text, input) : input],
    result: () => (type === 'password' ? input.value : input.value.trim()) || null,
    onOpen: (ok) => {
      const check = () => { ok.disabled = mustEqual != null ? input.value.trim() !== mustEqual : !input.value.trim(); };
      input.addEventListener('input', check);
      check();
      input.focus();
      input.select();
    },
  });
}

/** Show a value the person must copy now (e.g. a temporary password), with a Copy button. */
export async function secretDialog({ title, message, value }) {
  const field = h('input', { type: 'text', value, readonly: '', class: 'mono', 'aria-label': title });
  await askDialog({
    title, message, confirmLabel: 'Done', cancelLabel: null,
    body: [h('div', { class: 'row' }, field, h('button', { type: 'button', onclick: () => copyText(value) }, 'Copy'))],
    result: () => true,
    onOpen: () => { field.focus(); field.select(); },
  });
}

/**
 * Keyboard support for a group of single-choice buttons (radio-group semantics, roving tabindex).
 * Arrow keys move and select, Home/End jump.
 */
export function radioGroup(container, name) {
  container.setAttribute('role', 'radiogroup');
  if (name) { container.setAttribute('aria-label', name); container.dataset.rg = name; }
  const items = () => [...container.querySelectorAll(':scope > [role=radio]')];
  const sync = () => {
    const list = items();
    const sel = list.find((b) => b.getAttribute('aria-checked') === 'true') || list[0];
    list.forEach((b) => b.setAttribute('tabindex', b === sel ? '0' : '-1'));
  };
  if (container._radioGroup) { sync(); return container; }
  container._radioGroup = true;
  container.addEventListener('keydown', (e) => {
    const list = items();
    const i = list.indexOf(document.activeElement);
    if (i < 0) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    let j = null;
    if (step) j = (i + step + list.length) % list.length;
    if (e.key === 'Home') j = 0;
    if (e.key === 'End') j = list.length - 1;
    if (j == null) return;
    e.preventDefault();
    const fk = list[j].dataset.fk;
    list[j].focus();
    list[j].click();
    // The click may re-render the group; refocus the matching item in the new DOM.
    if (fk) requestAnimationFrame(() => document.querySelector(`[data-fk="${CSS.escape(fk)}"]`)?.focus());
  });
  sync();
  return container;
}

export const radio = (attrs, selected, ...children) =>
  h('button', { ...attrs, type: 'button', role: 'radio', 'aria-checked': selected ? 'true' : 'false' }, ...children);

export const formatDate = (ms) => new Date(ms).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
export const formatDateTime = (ms) => new Date(ms).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

/** Re-render while keeping keyboard focus on the element with the same data-fk key. */
export function keepFocus(fn) {
  const key = document.activeElement?.dataset?.fk;
  fn();
  if (key) document.querySelector(`[data-fk="${CSS.escape(key)}"]`)?.focus();
}

// ---------- icons ----------
// Simple stroke icons (inline SVG is allowed by the CSP; inline styles are not).
const ICONS = {
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.8-1.2"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/>',
  compare: '<path d="M12 3v18"/><rect x="3" y="5" width="18" height="14" rx="2"/>',
  more: '<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>',
};
export const icon = (name) => h('span', { class: 'icon', 'aria-hidden': 'true',
  html: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>` });
