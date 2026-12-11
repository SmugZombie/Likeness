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
export function toast(msg, isError = false) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'show' + (isError ? ' error' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.className = ''), 2800);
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
  catch { window.prompt('Copy this:', text); }
}

/** A modal dialog. Returns the <dialog>; it removes itself on close. */
export function modal(cls, ...children) {
  const dlg = h('dialog', { class: 'card dialog ' + (cls || ''), onclose: () => dlg.remove() }, ...children);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  document.body.append(dlg);
  dlg.showModal();
  return dlg;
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
