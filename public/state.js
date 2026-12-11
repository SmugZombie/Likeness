// App-wide state plus helpers that several views need.
import { renderAvatar, STICKERS, stickerGroup } from '/shared/avatar.js';
import { api, toast } from './lib/dom.js';
import { svgToPngBlob, blobToDataUrl, pool } from './lib/image.js';

export const state = {
  user: null,
  config: null, // { team: {stickers, colors, logo}, sso, chat }
  mine: null, // saved custom stickers
  draft: null, dirty: false,
  editorTab: 'Face', previewExpr: 'happy', previewBody: 'bust', previewPose: 'stand',
  history: [], future: [], locks: new Set(), costumeUntil: null,
};

export const shareBase = () => `${location.origin}/s/${state.user.shareToken}`;
export const teamLogo = () => state.config?.team?.logo || null;

/** Render one of the user's (or a teammate's) stickers, with the team logo available. */
export const renderSticker = (avatar, s, extra = {}) => renderAvatar(avatar, { ...s, logo: teamLogo(), ...extra });

export async function loadConfig() {
  state.config = await api('GET', '/api/config');
  return state.config;
}
export async function loadMine(force = false) {
  if (!state.mine || force) state.mine = (await api('GET', '/api/me/stickers')).stickers;
  return state.mine;
}

/** Every sticker the user can pick from: built-in, team, and their own saved ones. */
export function allStickers() {
  const team = (state.config?.team?.stickers || []).map((s) => ({ ...s, group: 'Team', kind: 'team' }));
  const mine = (state.mine || []).map((m) => ({ ...m.opts, id: `mine-${m.id}`, name: m.name, savedId: m.id, group: 'Mine', kind: 'mine' }));
  return [...STICKERS.map((s) => ({ ...s, group: stickerGroup(s), kind: 'builtin' })), ...team, ...mine];
}

/** Sticker ids that have server-side PNG renders (built-in + team). */
const renderable = () => [...STICKERS, ...(state.config?.team?.stickers || [])];

/** Render the avatar + every shared sticker to PNG data URLs for share links. */
export async function renderShareImages(avatar) {
  const list = renderable();
  const renders = { avatar: await blobToDataUrl(await svgToPngBlob(renderAvatar(avatar, { expression: 'happy' }), 320)) };
  await pool(list, 6, async (s) => { renders[s.id] = await blobToDataUrl(await svgToPngBlob(renderSticker(avatar, s), 320)); });
  return renders;
}

let refreshing = false;
/** If share links are on but the PNGs are out of date (e.g. a costume switched itself off), re-render quietly. */
export async function refreshRendersIfStale() {
  const u = state.user;
  if (!u || !u.shareEnabled || !u.rendersStale || refreshing) return;
  refreshing = true;
  try {
    const { user } = await api('PUT', '/api/me/renders', { renders: await renderShareImages(u.avatar) });
    state.user = user;
  } catch (e) { toast('Could not update share images: ' + e.message, true); }
  finally { refreshing = false; }
}

// ---------- favourites & recents ----------
let prefsTimer;
function savePrefs() {
  clearTimeout(prefsTimer);
  prefsTimer = setTimeout(async () => {
    try { state.user = (await api('PUT', '/api/me/prefs', state.user.prefs)).user; } catch (e) { toast(e.message, true); }
  }, 400);
}
export const isFavorite = (id) => state.user.prefs.favorites.includes(id);
export function toggleFavorite(id) {
  const p = state.user.prefs;
  p.favorites = isFavorite(id) ? p.favorites.filter((x) => x !== id) : [id, ...p.favorites];
  savePrefs();
  return isFavorite(id);
}
export function recordRecent(id) {
  if (!id) return;
  const p = state.user.prefs;
  p.recents = [id, ...p.recents.filter((x) => x !== id)].slice(0, 12);
  savePrefs();
}
