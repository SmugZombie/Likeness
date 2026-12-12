// Likeness avatar renderer.
// Pure function: config -> SVG string. No network, no DOM, no dependencies.
// Shared by the browser (live editor) and the server (sticker links).

export const SKIN_TONES = ['#ffe0c7', '#f9d0b0', '#eebb94', '#d9a07a', '#c68a5e', '#a86d45', '#8a5433', '#6b3f24', '#4e2c18'];
export const HAIR_COLORS = ['#1c1410', '#3b2417', '#5e3a22', '#8b5a2b', '#b07c43', '#d9b26b', '#e8d3a0', '#a33a1f', '#c2522b', '#9a9a9a', '#e6e6e6', '#5b3fa0', '#2b6cb0', '#d6457a', '#2f9e6b'];
export const EYE_COLORS = ['#3b2417', '#5e3a22', '#2b6cb0', '#3e8e5a', '#6b7280', '#8b6f3a'];
export const OUTFIT_COLORS = ['#2563eb', '#16a34a', '#dc2626', '#f59e0b', '#7c3aed', '#0f172a', '#64748b', '#f1f5f9', '#db2777', '#0891b2', '#78350f', '#84cc16'];
export const BG_COLORS = ['#e0f2fe', '#fce7f3', '#dcfce7', '#fef3c7', '#ede9fe', '#f1f5f9', '#fee2e2', '#ccfbf1', 'none'];

export const ACCENT_COLORS = ['#f8fafc', '#0f172a', '#facc15', '#ef4444', '#22c55e', '#3b82f6', '#a855f7', '#f97316', '#ec4899', '#14b8a6'];
export const BOTTOM_COLORS = ['#1e3a8a', '#3b5998', '#334155', '#0f172a', '#78716c', '#d6c7a1', '#7f1d1d', '#365314', '#f1f5f9', '#be185d'];
export const SHOE_COLORS = ['#f8fafc', '#0f172a', '#7c2d12', '#dc2626', '#2563eb', '#a3a3a3', '#16a34a', '#facc15', '#ec4899'];

export const OPTIONS = {
  faceShape: ['oval', 'round', 'square', 'heart'],
  hairStyle: ['short', 'buzz', 'long', 'bob', 'curly', 'afro', 'bun', 'ponytail', 'braids', 'locs', 'waves', 'mohawk', 'swoop', 'bald',
    'pixie', 'sidePart', 'undercut', 'manBun', 'pigtails', 'spiky', 'longCurly', 'cornrows', 'flatTop', 'mullet', 'bangs', 'receding'],
  eyes: ['round', 'almond', 'wide', 'sleepy'],
  brows: ['straight', 'arched', 'thick', 'thin'],
  nose: ['button', 'pointed', 'wide', 'small'],
  facialHair: ['none', 'stubble', 'mustache', 'goatee', 'beard', 'chinstrap', 'soulPatch', 'handlebar', 'vandyke', 'longBeard', 'sideburns', 'horseshoe'],
  glasses: ['none', 'round', 'square', 'sunglasses'],
  headwear: ['none', 'beanie', 'cap', 'headphones', 'hijab', 'turban',
    'backwardsCap', 'bucketHat', 'fedora', 'beret', 'cowboy', 'headband', 'bandana', 'durag', 'sunHat', 'crown', 'kufi', 'kippah'],
  earrings: ['none', 'studs', 'hoops'],
  piercing: ['none', 'noseStud', 'noseRing', 'septum', 'brow'],
  hearingAid: ['none', 'behindEar', 'cochlear'],
  mask: ['none', 'surgical', 'cloth'],
  mobilityAid: ['none', 'cane', 'wheelchair'],
  outfit: ['tshirt', 'longsleeve', 'hoodie', 'collar', 'sweater', 'blazer', 'tank', 'dress', 'jersey',
    'polo', 'turtleneck', 'cardigan', 'flannel', 'denimJacket', 'puffer', 'overalls', 'sweaterVest'],
  pattern: ['plain', 'stripes', 'dots', 'plaid'],
  bottoms: ['jeans', 'chinos', 'joggers', 'shorts', 'skirt', 'cargo', 'leggings', 'wideLeg', 'maxiSkirt', 'rippedJeans', 'kilt'],
  shoes: ['sneakers', 'boots', 'dress', 'sandals', 'highTops', 'loafers', 'heels', 'hikingBoots', 'flipFlops', 'slippers'],
  bodyShape: ['petite', 'slim', 'average', 'curvy', 'broad', 'plus'],
  freckles: ['no', 'yes'],
  filter: ['none', 'zombie', 'skeleton', 'monster', 'vampire', 'alien', 'robot'],
  costume: ['none', 'santa', 'elf', 'reindeer', 'holidaySweater', 'witch', 'pumpkin', 'bunny', 'leprechaun', 'cupid', 'fourthOfJuly', 'pilgrim', 'newYear',
    'doctor', 'nurse', 'police', 'firefighter', 'swat', 'shopkeeper', 'coalMiner', 'dataScientist', 'nerd',
    'chef', 'pilot', 'astronaut', 'construction', 'mechanic', 'judge'],
};
/** Costumes that are work uniforms rather than holiday outfits (the editor lists them separately). */
export const UNIFORMS = ['doctor', 'nurse', 'police', 'firefighter', 'swat', 'shopkeeper', 'coalMiner', 'dataScientist', 'nerd',
  'chef', 'pilot', 'astronaut', 'construction', 'mechanic', 'judge'];

export const COLOR_FIELDS = {
  skin: SKIN_TONES,
  hairColor: HAIR_COLORS,
  eyeColor: EYE_COLORS,
  outfitColor: OUTFIT_COLORS,
  accentColor: ACCENT_COLORS,
  bottomColor: BOTTOM_COLORS,
  shoeColor: SHOE_COLORS,
  background: BG_COLORS,
};

export const EXPRESSIONS = ['neutral', 'happy', 'laugh', 'wink', 'smug', 'proud', 'love', 'kiss', 'starstruck', 'silly',
  'surprised', 'thinking', 'skeptical', 'nervous', 'sad', 'cry', 'angry', 'sleepy'];
export const PROPS = ['none', 'coffee', 'thumbsup', 'wave', 'party', 'heart', 'laptop', 'ooo', 'question', 'fire', 'sparkle', 'zzz', 'idea', 'check',
  'food', 'phone', 'rocket', 'thermometer', 'house', 'calendar', 'clock', 'logo'];
export const ANIMATIONS = ['none', 'bounce', 'wiggle', 'pulse', 'shake', 'blink', 'wave', 'confetti'];
export const CAPTION_STYLES = ['outline', 'banner', 'bubble'];
export const CAPTION_POSITIONS = ['bottom', 'top'];
export const CAPTION_SIZES = ['s', 'm', 'l'];
export const POSES = ['stand', 'wave', 'cheer', 'hips', 'shrug', 'point', 'think', 'thumbsup', 'hold'];
export const BODIES = ['bust', 'full'];

export const STICKER_GROUPS = ['Everyday', 'Full body', 'Status', 'Work', 'Spooky', 'Holidays'];
export const stickerGroup = (s) => s.group || (s.body === 'full' ? 'Full body' : 'Everyday');

export const STICKERS = [
  { id: 'hi', expression: 'happy', prop: 'wave', caption: 'Hi!', animation: 'wave' },
  { id: 'morning', expression: 'happy', prop: 'coffee', caption: 'Good morning' },
  { id: 'on-it', expression: 'happy', prop: 'thumbsup', caption: 'On it!' },
  { id: 'done', expression: 'wink', prop: 'check', caption: 'Done' },
  { id: 'lol', expression: 'laugh', prop: 'none', caption: 'LOL', animation: 'shake' },
  { id: 'party', expression: 'laugh', prop: 'party', caption: 'Woohoo!', animation: 'confetti' },
  { id: 'thanks', expression: 'love', prop: 'heart', caption: 'Thank you!', animation: 'pulse' },
  { id: 'amazing', expression: 'starstruck', prop: 'sparkle', caption: 'Amazing!' },
  { id: 'hmm', expression: 'thinking', prop: 'question', caption: 'Hmm...' },
  { id: 'really', expression: 'skeptical', prop: 'none', caption: 'Really?' },
  { id: 'idea', expression: 'surprised', prop: 'idea', caption: 'Idea!' },
  { id: 'mind-blown', expression: 'surprised', prop: 'sparkle', caption: 'Mind blown' },
  { id: 'ship-it', expression: 'wink', prop: 'fire', caption: 'Ship it' },
  { id: 'heads-down', expression: 'neutral', prop: 'laptop', caption: 'Heads down' },
  { id: 'ooo', expression: 'happy', prop: 'ooo', caption: 'Out of office' },
  { id: 'hehe', expression: 'silly', prop: 'none', caption: 'Hehe' },
  { id: 'love-it', expression: 'kiss', prop: 'heart', caption: 'Love it' },
  { id: 'uh-oh', expression: 'nervous', prop: 'none', caption: 'Uh oh' },
  { id: 'tired', expression: 'sleepy', prop: 'zzz', caption: 'Need sleep' },
  { id: 'oh-no', expression: 'sad', prop: 'none', caption: 'Oh no' },
  { id: 'sad-day', expression: 'cry', prop: 'none', caption: 'Sad day' },
  { id: 'grr', expression: 'angry', prop: 'none', caption: 'Grr' },
  // Full body
  { id: 'hello', body: 'full', pose: 'wave', expression: 'happy', prop: 'none', caption: 'Hello!', animation: 'wave' },
  { id: 'yay', body: 'full', pose: 'cheer', expression: 'laugh', prop: 'party', caption: 'Yay!', animation: 'bounce' },
  { id: 'great-job', body: 'full', pose: 'thumbsup', expression: 'proud', prop: 'none', caption: 'Great job!' },
  { id: 'nailed-it', body: 'full', pose: 'hips', expression: 'smug', prop: 'sparkle', caption: 'Nailed it' },
  { id: 'no-idea', body: 'full', pose: 'shrug', expression: 'skeptical', prop: 'none', caption: 'No idea' },
  { id: 'look', body: 'full', pose: 'point', expression: 'happy', prop: 'none', caption: 'Check this out' },
  { id: 'pondering', body: 'full', pose: 'think', expression: 'thinking', prop: 'question', caption: 'Let me think' },
  { id: 'coffee-time', body: 'full', pose: 'hold', expression: 'happy', prop: 'coffee', caption: 'Coffee time' },
  { id: 'deadline', body: 'full', pose: 'hold', expression: 'nervous', prop: 'laptop', caption: 'Deadline!' },
  { id: 'brb', body: 'full', pose: 'wave', expression: 'wink', prop: 'ooo', caption: 'BRB' },
  { id: 'on-fire', body: 'full', pose: 'cheer', expression: 'starstruck', prop: 'fire', caption: 'On fire!' },
  { id: 'gotta-go', body: 'full', pose: 'stand', expression: 'cry', prop: 'none', caption: 'Bye...' },
  // Status (edit the caption in the sticker dialog, e.g. the OOO date)
  { id: 'in-a-meeting', group: 'Status', expression: 'neutral', prop: 'laptop', caption: 'In a meeting' },
  { id: 'lunch', group: 'Status', expression: 'happy', prop: 'food', caption: 'Lunch' },
  { id: 'on-call', group: 'Status', expression: 'neutral', prop: 'phone', caption: 'On call' },
  { id: 'focus', group: 'Status', expression: 'thinking', prop: 'clock', caption: 'Focus time' },
  { id: 'running-late', group: 'Status', expression: 'nervous', prop: 'clock', caption: 'Running late' },
  { id: 'sick', group: 'Status', expression: 'sad', prop: 'thermometer', caption: 'Sick day' },
  { id: 'wfh', group: 'Status', expression: 'happy', prop: 'house', caption: 'Working from home' },
  { id: 'deploying', group: 'Status', expression: 'nervous', prop: 'rocket', caption: 'Deploying…', animation: 'shake' },
  { id: 'shipped', group: 'Status', expression: 'starstruck', prop: 'rocket', caption: 'Shipped!', animation: 'bounce' },
  { id: 'ooo-until', group: 'Status', expression: 'happy', prop: 'calendar', caption: 'OOO until Monday', template: 'OOO until {date}' },
  // Spooky (filters)
  { id: 'braaains', group: 'Spooky', filter: 'zombie', body: 'full', pose: 'point', expression: 'surprised', caption: 'Braaains' },
  { id: 'dead-tired', group: 'Spooky', filter: 'skeleton', expression: 'sleepy', prop: 'zzz', caption: 'Dead tired' },
  { id: 'spooky', group: 'Spooky', filter: 'skeleton', body: 'full', pose: 'cheer', expression: 'laugh', caption: 'Spooky!' },
  { id: 'rawr', group: 'Spooky', filter: 'monster', expression: 'angry', caption: 'Rawr!' },
  { id: 'bite', group: 'Spooky', filter: 'vampire', expression: 'smug', caption: 'I vant coffee' },
  { id: 'abducted', group: 'Spooky', filter: 'alien', expression: 'surprised', prop: 'question', caption: 'Take me to your leader' },
  { id: 'beep-boop', group: 'Spooky', filter: 'robot', body: 'full', pose: 'wave', expression: 'happy', caption: 'Beep boop' },
  // Work (uniforms)
  { id: 'doctors-orders', group: 'Work', costume: 'doctor', body: 'full', pose: 'point', expression: 'smug', caption: "Doctor's orders" },
  { id: 'get-well', group: 'Work', costume: 'nurse', expression: 'happy', prop: 'heart', caption: 'Get well soon' },
  { id: 'code-police', group: 'Work', costume: 'police', body: 'full', pose: 'hips', expression: 'skeptical', caption: 'Code review police' },
  { id: 'putting-out-fires', group: 'Work', costume: 'firefighter', body: 'full', pose: 'hips', expression: 'proud', prop: 'fire', caption: 'Putting out fires' },
  { id: 'incident-response', group: 'Work', costume: 'swat', body: 'full', pose: 'point', expression: 'angry', caption: 'Incident response' },
  { id: 'open-for-business', group: 'Work', costume: 'shopkeeper', body: 'full', pose: 'wave', expression: 'happy', caption: 'Open for business' },
  { id: 'back-to-the-mines', group: 'Work', costume: 'coalMiner', expression: 'sleepy', caption: 'Back to the mines' },
  { id: 'trust-the-data', group: 'Work', costume: 'dataScientist', expression: 'smug', prop: 'idea', caption: 'Trust the data' },
  { id: 'statistically-significant', group: 'Work', costume: 'dataScientist', body: 'full', pose: 'thumbsup', expression: 'starstruck', caption: 'Statistically significant' },
  { id: 'well-actually', group: 'Work', costume: 'nerd', expression: 'thinking', caption: 'Well, actually…' },
  { id: 'chefs-kiss', group: 'Work', costume: 'chef', expression: 'kiss', caption: "Chef's kiss" },
  { id: 'cleared-for-takeoff', group: 'Work', costume: 'pilot', body: 'full', pose: 'thumbsup', expression: 'proud', caption: 'Cleared for takeoff' },
  { id: 'to-the-moon', group: 'Work', costume: 'astronaut', expression: 'starstruck', prop: 'rocket', caption: 'To the moon!' },
  { id: 'under-construction', group: 'Work', costume: 'construction', body: 'full', pose: 'hips', expression: 'proud', caption: 'Under construction' },
  { id: 'fixed-it', group: 'Work', costume: 'mechanic', body: 'full', pose: 'thumbsup', expression: 'happy', caption: 'Fixed it!' },
  { id: 'approved', group: 'Work', costume: 'judge', expression: 'smug', prop: 'check', caption: 'Approved' },
  // Holidays (costumes)
  { id: 'ho-ho-ho', group: 'Holidays', costume: 'santa', body: 'full', pose: 'hips', expression: 'laugh', caption: 'Ho ho ho!' },
  { id: 'happy-holidays', group: 'Holidays', costume: 'holidaySweater', expression: 'happy', prop: 'sparkle', caption: 'Happy holidays' },
  { id: 'elfie', group: 'Holidays', costume: 'elf', expression: 'wink', prop: 'check', caption: 'Elf approved' },
  { id: 'reindeer', group: 'Holidays', costume: 'reindeer', expression: 'silly', caption: 'Sleigh it' },
  { id: 'new-year', group: 'Holidays', costume: 'newYear', body: 'full', pose: 'cheer', expression: 'starstruck', prop: 'party', caption: 'Happy New Year!' },
  { id: 'be-mine', group: 'Holidays', costume: 'cupid', body: 'full', pose: 'stand', expression: 'love', prop: 'heart', caption: 'Be mine' },
  { id: 'lucky', group: 'Holidays', costume: 'leprechaun', expression: 'wink', caption: 'Feeling lucky' },
  { id: 'hoppy', group: 'Holidays', costume: 'bunny', expression: 'happy', caption: 'Hoppy spring!' },
  { id: 'fourth', group: 'Holidays', costume: 'fourthOfJuly', body: 'full', pose: 'cheer', expression: 'laugh', prop: 'sparkle', caption: 'Happy 4th!' },
  { id: 'boo', group: 'Holidays', costume: 'witch', body: 'full', pose: 'hips', expression: 'smug', caption: 'Boo!' },
  { id: 'trick-or-treat', group: 'Holidays', costume: 'pumpkin', expression: 'laugh', caption: 'Trick or treat' },
  { id: 'thankful', group: 'Holidays', costume: 'pilgrim', expression: 'proud', caption: 'Thankful' },
];

// Field order matters for avatar codes: add new fields at the end.
export const DEFAULT_AVATAR = {
  faceShape: 'oval', skin: SKIN_TONES[2],
  hairStyle: 'short', hairColor: HAIR_COLORS[2],
  eyes: 'round', eyeColor: EYE_COLORS[0],
  brows: 'arched', nose: 'button',
  facialHair: 'none', glasses: 'none', headwear: 'none', earrings: 'none',
  piercing: 'none', hearingAid: 'none', mask: 'none', mobilityAid: 'none',
  outfit: 'tshirt', outfitColor: OUTFIT_COLORS[0], accentColor: ACCENT_COLORS[0], pattern: 'plain',
  bottoms: 'jeans', bottomColor: BOTTOM_COLORS[0], shoes: 'sneakers', shoeColor: SHOE_COLORS[0],
  bodyShape: 'average', background: BG_COLORS[0], freckles: 'no', filter: 'none', costume: 'none',
};

const HEX = /^#[0-9a-fA-F]{6}$/;

/** Normalise untrusted input into a safe, complete config. Unknown keys are dropped. */
export function sanitizeAvatar(input) {
  const src = input && typeof input === 'object' ? input : {};
  const out = {};
  for (const [key, allowed] of Object.entries(OPTIONS)) {
    out[key] = allowed.includes(src[key]) ? src[key] : DEFAULT_AVATAR[key];
  }
  for (const key of Object.keys(COLOR_FIELDS)) {
    const v = src[key];
    if (key === 'background' && v === 'none') out[key] = 'none';
    else out[key] = typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : DEFAULT_AVATAR[key];
  }
  return out;
}

/** Re-roll only `fields` of `cfg` (e.g. one editor tab), keeping everything else. */
export function randomizeFields(cfg, fields, rand = Math.random) {
  const r = randomAvatar(rand);
  const next = { ...cfg };
  for (const f of fields) if (f in r) next[f] = r[f];
  // randomAvatar keeps some fields at 'none' (masks, mobility aids). When those are re-rolled on their own, pick any option.
  for (const f of fields) if (r[f] === 'none' && OPTIONS[f] && OPTIONS[f].length > 1 && fields.length === 1) next[f] = OPTIONS[f][Math.floor(rand() * OPTIONS[f].length)];
  return next;
}

export function randomAvatar(rand = Math.random) {
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const cfg = {};
  for (const [k, v] of Object.entries(OPTIONS)) cfg[k] = pick(v);
  for (const [k, v] of Object.entries(COLOR_FIELDS)) cfg[k] = pick(v.filter((c) => c !== 'none'));
  // Keep accessories from piling up on every random roll.
  if (rand() < 0.6) cfg.glasses = 'none';
  if (rand() < 0.65) cfg.headwear = 'none';
  if (rand() < 0.6) cfg.facialHair = 'none';
  if (rand() < 0.7) cfg.freckles = 'no';
  if (rand() < 0.85) cfg.piercing = 'none';
  if (rand() < 0.9) cfg.hearingAid = 'none';
  cfg.mask = 'none'; // hides expressions, so only by choice
  cfg.mobilityAid = 'none';
  if (rand() < 0.65) cfg.pattern = 'plain';
  cfg.filter = 'none';
  cfg.costume = 'none';
  return cfg;
}

export function escapeXml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

const INK = '#2a1d17';
let clipSeq = 0; // clipPath ids must be unique when many SVGs are inlined on one page
const MIRROR = 'matrix(-1 0 0 1 200 0)';
const both = (left) => `<g>${left}</g><g transform="${MIRROR}">${left}</g>`;

/** Filled shapes only, so stroke-only marks (parts, shine lines) don't widen the clip. */
function clipGeom(svg) {
  return svg.replace(/<(path|circle|ellipse|rect|polygon)\b[^>]*\/>/g, (tag) => {
    if (/fill="none"/.test(tag) || !/\sfill="/.test(tag)) return '';
    return tag
      .replace(/\s(?:fill|stroke|stroke-width|stroke-linecap|stroke-linejoin|stroke-dasharray|stroke-opacity|fill-opacity|opacity)="[^"]*"/g, '')
      .replace(/\/>$/, ' fill="#000"/>');
  });
}
/** Far-side shadow, plus a crown highlight when the style doesn't already draw one. */
function formLight(svg, color, crown = true) {
  if (!svg) return '';
  const geom = clipGeom(svg);
  if (!/<(path|circle|ellipse|rect|polygon)\b/.test(geom)) return svg;
  const clip = `lk${++clipSeq}`;
  const gid = `lk${++clipSeq}`;
  const light = shade(color, 0.48);
  const dark = shade(color, -0.42);
  const shine = crown
    ? `<ellipse cx="82" cy="46" rx="32" ry="16" fill="${light}" opacity="0.4"/><ellipse cx="74" cy="42" rx="14" ry="6" fill="#ffffff" opacity="0.16"/>`
    : '';
  return `${svg}<defs><clipPath id="${clip}">${geom}</clipPath>`
    + `<linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="48%" stop-color="${dark}" stop-opacity="0"/><stop offset="100%" stop-color="${dark}" stop-opacity="0.55"/></linearGradient></defs>`
    + `<g clip-path="url(#${clip})"><rect x="0" y="0" width="200" height="200" fill="url(#${gid})"/>${shine}</g>`;
}

// ---------- face ----------
const FACE_CLIP = {
  round: '<ellipse cx="100" cy="96" rx="47" ry="49"/>',
  square: '<rect x="55" y="44" width="90" height="102" rx="28"/>',
  heart: '<path d="M100 148C72 141 56 121 55 95C54 62 74 43 100 43C126 43 146 62 145 95C144 121 128 141 100 148Z"/>',
  oval: '<ellipse cx="100" cy="94" rx="44" ry="53"/>',
};

function faceShape(shape, fill, warm = true) {
  const key = FACE_CLIP[shape] ? shape : 'oval';
  const cid = `lk${++clipSeq}`;
  const gid = `lk${++clipSeq}`;
  const hi = shade(fill, warm ? 0.22 : 0.1);
  const shadow = warm ? mix(fill, '#5c2e24', 0.34) : shade(fill, -0.32);
  let base;
  switch (key) {
    case 'round': base = `<ellipse cx="100" cy="96" rx="47" ry="49" fill="${fill}"/>`; break;
    case 'square': base = `<rect x="55" y="44" width="90" height="102" rx="28" fill="${fill}"/>`; break;
    case 'heart': base = `<path d="M100 148C72 141 56 121 55 95C54 62 74 43 100 43C126 43 146 62 145 95C144 121 128 141 100 148Z" fill="${fill}"/>`; break;
    default: base = `<ellipse cx="100" cy="94" rx="44" ry="53" fill="${fill}"/>`;
  }
  const defs = `<defs><clipPath id="${cid}">${FACE_CLIP[key]}</clipPath>`
    + `<linearGradient id="${gid}" x1="18%" y1="12%" x2="88%" y2="92%">`
    + `<stop offset="0%" stop-color="${hi}" stop-opacity="0.55"/><stop offset="42%" stop-color="${fill}" stop-opacity="0"/>`
    + `<stop offset="58%" stop-color="${fill}" stop-opacity="0"/><stop offset="100%" stop-color="${shadow}" stop-opacity="0.42"/></linearGradient></defs>`;
  const volume = `<g clip-path="url(#${cid})"><rect x="50" y="38" width="100" height="118" fill="url(#${gid})"/></g>`;
  return defs + base + volume;
}

// ---------- hair ----------
function curlRing(cx, cy, rx, ry, from, to, n, r, fill) {
  let s = '';
  for (let i = 0; i <= n; i++) {
    const a = (from + ((to - from) * i) / n) * (Math.PI / 180);
    s += `<circle cx="${(cx + rx * Math.cos(a)).toFixed(1)}" cy="${(cy + ry * Math.sin(a)).toFixed(1)}" r="${r}" fill="${fill}"/>`;
  }
  return s;
}

const HAIR_CROWN_SKIP = new Set(['bald', 'swoop', 'sidePart', 'undercut', 'flatTop', 'covered', 'mohawk', 'cornrows', 'bangs']);

function hairBack(style, c) {
  switch (style) {
    case 'long': return `<path d="M47 95C43 45 70 29 100 29C130 29 157 45 153 95L158 172C138 182 62 182 42 172Z" fill="${c}"/>`;
    case 'bob': return `<path d="M47 92C43 44 70 29 100 29C130 29 157 44 153 92L153 136C141 142 130 139 127 131L73 131C70 139 59 142 47 136Z" fill="${c}"/>`;
    case 'afro': return `<ellipse cx="100" cy="76" rx="70" ry="60" fill="${c}"/>` + curlRing(100, 76, 66, 56, 160, 380, 18, 13, c);
    case 'curly': return curlRing(100, 82, 52, 50, 150, 390, 16, 11, c);
    case 'ponytail': return `<path d="M138 62C176 70 178 128 160 166C152 146 150 116 134 92Z" fill="${c}"/>`;
    case 'bun': return `<circle cx="100" cy="27" r="19" fill="${c}"/>`;
    case 'braids': return `<path d="M49 92C45 46 71 30 100 30C129 30 155 46 151 92L147 112H53Z" fill="${c}"/>`
      + both([104, 116, 128, 140, 152, 164].map((y, i) => `<ellipse cx="${50 - (i % 2)}" cy="${y}" rx="8" ry="7.5" fill="${c}" stroke="${shade(c, -0.25)}" stroke-width="1.2"/>`).join('') + `<path d="M46 172L50 182L54 172Z" fill="${shade(c, 0.25)}"/>`);
    case 'locs': return `<path d="M48 92C44 46 71 30 100 30C129 30 156 46 152 92Z" fill="${c}"/>`
      + both([[44, 150], [52, 162], [60, 140], [68, 120]].map(([x, len]) => `<rect x="${x - 4.5}" y="64" width="9" height="${len - 64}" rx="4.5" fill="${c}" stroke="${shade(c, -0.25)}" stroke-width="1"/>`).join(''));
    case 'waves': return `<path d="M46 94C42 44 70 28 100 28C130 28 158 44 154 94C158 110 150 120 156 134C146 142 140 132 132 138H68C60 132 54 142 44 134C50 120 42 110 46 94Z" fill="${c}"/>`;
    case 'manBun': return `<circle cx="100" cy="30" r="14" fill="${c}"/><path d="M89 40Q100 46 111 40" stroke="${shade(c, -0.35)}" stroke-width="3" fill="none"/>`;
    case 'pigtails': return both(`<path d="M54 70C30 78 24 120 34 154C40 132 46 112 60 92Z" fill="${c}"/><circle cx="52" cy="74" r="5" fill="${shade(c, 0.35)}"/>`);
    case 'longCurly': return `<path d="M44 96C40 44 70 26 100 26C130 26 160 44 156 96L162 162C140 176 60 176 38 162Z" fill="${c}"/>`
      + curlRing(100, 162, 62, 14, 0, 180, 10, 11, c) + both(curlRing(46, 120, 8, 40, 90, 270, 5, 10, c));
    case 'mullet': return `<path d="M50 90C50 50 74 32 100 32C126 32 150 50 150 90L156 150C142 158 128 152 122 140H78C72 152 58 158 44 150Z" fill="${c}"/>`;
    case 'bangs': return `<path d="M47 95C43 45 70 29 100 29C130 29 157 45 153 95L156 166C138 176 62 176 44 166Z" fill="${c}"/>`;
    default: return '';
  }
}

function hairFrontDraw(style, c) {
  switch (style) {
    case 'short': return `<path d="M52 92C47 48 72 31 100 31C131 31 153 49 148 92C145 75 137 64 125 59C110 66 84 67 70 61C62 68 55 78 52 92Z" fill="${c}"/>`;
    case 'buzz': return `<path d="M55 84C54 52 75 40 100 40C125 40 146 52 145 84C138 68 122 60 100 60C78 60 62 68 55 84Z" fill="${c}" opacity="0.9"/>`;
    case 'long': return `<path d="M52 98C49 48 74 31 100 31C126 31 151 48 148 98C141 70 122 56 101 51C79 56 59 70 52 98Z" fill="${c}"/>`;
    case 'bob': return `<path d="M52 90C49 44 74 30 100 30C126 30 151 44 148 90L141 74C121 69 79 69 59 74Z" fill="${c}"/>`;
    case 'curly': return `<path d="M54 82C54 50 76 36 100 36C124 36 146 50 146 82C138 66 120 58 100 58C80 58 62 66 54 82Z" fill="${c}"/>` + curlRing(100, 60, 42, 18, 180, 360, 9, 9, c);
    case 'afro': return `<path d="M54 80C56 54 76 42 100 42C124 42 144 54 146 80C136 66 120 60 100 60C80 60 64 66 54 80Z" fill="${c}"/>`;
    case 'braids': return `<path d="M52 90C48 46 74 32 100 32C126 32 152 46 148 90C144 70 128 58 100 54C72 58 56 70 52 90Z" fill="${c}"/><path d="M100 33V54" stroke="${shade(c, -0.3)}" stroke-width="2"/>`;
    case 'locs': return `<path d="M52 90C48 46 74 32 100 32C126 32 152 46 148 90C140 68 122 58 100 58C78 58 60 68 52 90Z" fill="${c}"/>`
      + [64, 78, 92, 108, 122, 136].map((x) => `<rect x="${x - 4}" y="${44 + Math.abs(100 - x) / 6}" width="8" height="${22 - Math.abs(100 - x) / 5}" rx="4" fill="${c}" stroke="${shade(c, -0.25)}" stroke-width="1"/>`).join('');
    case 'waves': return `<path d="M52 96C48 48 74 31 100 31C126 31 152 48 148 96C144 80 136 70 124 64C116 72 108 62 100 66C92 62 84 72 76 64C64 70 56 80 52 96Z" fill="${c}"/>`;
    case 'bun':
    case 'ponytail': return `<path d="M52 90C49 47 74 33 100 33C126 33 151 47 148 90C142 70 124 58 100 57C76 58 58 70 52 90Z" fill="${c}"/>`;
    case 'mohawk': return `<path d="M56 82C56 52 76 42 100 42C124 42 144 52 144 82C136 68 120 61 100 61C80 61 64 68 56 82Z" fill="${c}" opacity="0.35"/><path d="M89 64C86 40 92 16 100 10C108 16 114 40 111 64Z" fill="${c}"/>`;
    case 'swoop': return `<path d="M52 94C46 50 70 30 102 30C132 30 154 48 148 88C140 70 128 60 116 56C100 72 74 78 58 80C55 84 53 89 52 94Z" fill="${c}"/><path d="M60 52C80 30 120 26 140 44C120 38 90 42 66 60Z" fill="${shade(c, 0.18)}" opacity="0.6"/>`;
    case 'pixie': return `<path d="M52 88C48 46 72 30 100 30C130 30 152 48 148 86C142 70 132 60 120 56C112 64 96 72 76 70C70 76 60 80 52 88Z" fill="${c}"/><path d="M80 68Q96 64 112 56M96 40Q112 44 124 54" stroke="${shade(c, -0.3)}" stroke-width="1.6" fill="none" opacity="0.7"/>`;
    case 'sidePart': return `<path d="M52 92C47 46 72 30 100 30C130 30 153 46 148 92C146 74 140 62 128 56C110 50 84 50 74 56C63 63 55 76 52 92Z" fill="${c}"/><path d="M80 31Q83 44 76 56" stroke="${shade(c, -0.35)}" stroke-width="2" fill="none"/><path d="M84 52Q112 40 140 60" stroke="${shade(c, 0.2)}" stroke-width="2.5" fill="none" opacity="0.6"/>`;
    case 'undercut': return both(`<path d="M54 90C53 68 57 56 66 50L68 88Z" fill="${c}" opacity="0.4"/>`) + `<path d="M60 72C52 34 78 20 104 20C132 20 152 36 144 68C132 54 112 50 92 56C78 54 66 60 60 72Z" fill="${c}"/><path d="M76 40Q104 26 136 42" stroke="${shade(c, 0.2)}" stroke-width="2.5" fill="none" opacity="0.6"/>`;
    case 'manBun': return `<path d="M52 90C49 47 74 33 100 33C126 33 151 47 148 90C142 70 124 58 100 57C76 58 58 70 52 90Z" fill="${c}"/><path d="M66 56Q100 40 134 56M72 46Q100 34 128 46" stroke="${shade(c, -0.3)}" stroke-width="1.6" fill="none" opacity="0.6"/>`;
    case 'pigtails': return `<path d="M52 90C48 46 74 32 100 32C126 32 152 46 148 90C144 70 128 58 100 54C72 58 56 70 52 90Z" fill="${c}"/><path d="M100 33V54" stroke="${shade(c, -0.3)}" stroke-width="2"/>`;
    case 'spiky': return `<path d="M54 82C54 54 74 42 100 42C126 42 146 54 146 82C136 66 120 60 100 60C80 60 64 66 54 82Z" fill="${c}"/><path d="M56 66L58 36L72 52L76 22L88 46L98 14L106 44L120 20L122 48L138 30L140 58L146 68Z" fill="${c}"/>`;
    case 'longCurly': return `<path d="M52 96C48 48 74 31 100 31C126 31 152 48 148 96C141 70 122 56 101 51C79 56 59 70 52 96Z" fill="${c}"/>` + curlRing(100, 46, 46, 16, 180, 360, 10, 9, c);
    case 'cornrows': return `<path d="M54 86C53 50 75 36 100 36C125 36 147 50 146 86C139 68 122 60 100 60C78 60 61 68 54 86Z" fill="${c}"/>`
      + [64, 78, 92, 108, 122, 136].map((x) => `<path d="M${x} ${62 + Math.abs(100 - x) / 4}Q${100 + (x - 100) * 0.7} 46 ${100 + (x - 100) * 0.45} 37" stroke="${shade(c, -0.4)}" stroke-width="2.6" stroke-dasharray="3 2" fill="none"/>`).join('');
    case 'flatTop': return `<path d="M56 84C56 62 58 48 62 20H138C142 48 144 62 144 84C136 68 120 62 100 62C80 62 64 68 56 84Z" fill="${c}"/><path d="M62 20H138" stroke="${shade(c, 0.25)}" stroke-width="3" opacity="0.6"/>`;
    case 'mullet': return `<path d="M52 92C47 48 72 31 100 31C131 31 153 49 148 92C145 75 137 64 125 59C110 66 84 67 70 61C62 68 55 78 52 92Z" fill="${c}"/>`;
    case 'bangs': return `<path d="M52 98C48 46 74 30 100 30C126 30 152 46 148 98L144 72C120 76 80 76 56 72Z" fill="${c}"/><path d="M76 74V62M92 76V60M108 76V60M124 74V62" stroke="${shade(c, -0.3)}" stroke-width="1.4" opacity="0.6"/>`;
    case 'receding': return both(`<path d="M52 94C50 70 54 56 64 48C66 62 63 76 58 94Z" fill="${c}"/>`) + `<path d="M64 48C76 38 124 38 136 48C120 44 80 44 64 48Z" fill="${c}" opacity="0.5"/>`;
    default: return `<path d="M70 52Q80 46 92 48" stroke="#ffffff" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.35"/>`;
  }
}

function hairFront(style, c) {
  return hairFrontDraw(style, c);
}

// ---------- eyes ----------
const HEART_D = 'M0 12C-12 4-15-3-11-8C-7-12-2-10 0-6C2-10 7-12 11-8C15-3 12 4 0 12Z';
const LID_AMOUNT = { sleepy: 1.1, smug: 0.95, skeptical: 0.75 };

function eye(shape, color, expr, isRight) {
  const cx = 82, cy = 92;
  const line = (d) => `<path d="${d}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const closedHappy = line('M74 93Q82 85 90 93');
  if (expr === '_blink') return line('M73 92Q82 96 91 92');
  if (['laugh', 'kiss', 'proud'].includes(expr)) return closedHappy;
  if (expr === 'wink' && isRight) return closedHappy;
  if (expr === 'silly' && isRight) return line('M76 87L88 92L76 97');
  if (expr === 'cry') return line('M74 90Q82 97 90 90');
  if (expr === 'love') return `<path d="M82 99C74 93 72 88 75 85C78 82 81 84 82 86C83 84 86 82 89 85C92 88 90 93 82 99Z" fill="#e11d48"/>`;
  if (expr === 'starstruck') return `<path d="M82 81L85 88.5L93 89L87 94L89 102L82 97.5L75 102L77 94L71 89L79 88.5Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.4" stroke-linejoin="round"/>`;
  let rx = 8, ry = 8;
  if (shape === 'almond') { rx = 9; ry = 5.5; }
  if (shape === 'wide') { rx = 9.5; ry = 9.5; }
  if (expr === 'surprised') { rx += 1.5; ry += 2.5; }
  const look = expr === 'thinking' ? { x: 2.5, y: -3 }
    : expr === 'smug' || expr === 'skeptical' ? { x: 2.5, y: 0 }
    : expr === 'nervous' ? { x: -2, y: 0 } : { x: 0, y: 0 };
  const ir = expr === 'nervous' ? Math.min(ry, 3.2) : Math.min(ry, 5);
  const px = cx + look.x, py = cy + look.y;
  // The right eye is mirrored, so flip x and both catchlights stay on the upper left.
  const flip = isRight ? -1 : 1;
  const rim = shade(color, -0.38);
  const clip = `lk${++clipSeq}`;
  let s = `<defs><clipPath id="${clip}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath></defs>`
    + `<g clip-path="url(#${clip})">`
    + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#ffffff"/>`
    + `<circle cx="${px}" cy="${py}" r="${ir}" fill="${color}"/>`
    + `<circle cx="${px}" cy="${py}" r="${ir}" fill="none" stroke="${rim}" stroke-width="0.95"/>`
    + `<circle cx="${px}" cy="${py}" r="${(ir * 0.45).toFixed(2)}" fill="#111111"/>`
    + `<ellipse cx="${cx}" cy="${(cy - ry * 0.55).toFixed(2)}" rx="${(rx * 0.92).toFixed(2)}" ry="${(ry * 0.42).toFixed(2)}" fill="#1c1410" opacity="0.14"/>`
    + `<circle cx="${(px - 1.7 * flip).toFixed(2)}" cy="${(py - 1.5).toFixed(2)}" r="1.35" fill="#ffffff"/>`
    + `<circle cx="${(px + 0.9 * flip).toFixed(2)}" cy="${(py + 1.15).toFixed(2)}" r="0.55" fill="#ffffff" opacity="0.8"/>`
    + `</g>`
    + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
  const amount = LID_AMOUNT[expr] ?? (shape === 'sleepy' ? 0.8 : 0);
  if (amount) {
    const lidY = cy - ry + ry * amount;
    s += `<path d="M${cx - rx - 1} ${cy - ry - 1}H${cx + rx + 1}V${lidY}H${cx - rx - 1}Z" fill="var(--lid)"/>`
      + `<path d="M${cx - rx} ${lidY}H${cx + rx}" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
  }
  return s;
}

function eyes(cfg, expr) {
  const lid = shade(cfg.skin, -0.06);
  const l = eye(cfg.eyes, cfg.eyeColor, expr, false).replace(/var\(--lid\)/g, lid);
  const r = eye(cfg.eyes, cfg.eyeColor, expr, true).replace(/var\(--lid\)/g, lid);
  return `<g>${l}</g><g transform="${MIRROR}">${r}</g>`;
}

// ---------- brows ----------
const BROW_TF = {
  angry: 'rotate(14 82 77) translate(0 2)',
  sad: 'rotate(-12 82 77)', cry: 'rotate(-14 82 77)', nervous: 'rotate(-10 82 77) translate(0 -2)',
  surprised: 'translate(0 -6)', starstruck: 'translate(0 -4)', proud: 'translate(0 -2)', kiss: 'translate(0 -2)',
  smug: 'rotate(5 82 77) translate(0 1)',
};
// Asymmetric expressions: [viewer-left brow, viewer-right brow]
const BROW_PAIR = {
  thinking: ['translate(0 -3) rotate(-6 82 77)', ''],
  skeptical: ['translate(0 -5) rotate(-8 82 77)', 'rotate(10 82 77) translate(0 2)'],
};
function brows(style, color, expr) {
  let d = 'M72 78Q82 72 92 77', w = 3;
  if (style === 'straight') d = 'M72 77L92 77';
  if (style === 'thick') { d = 'M71 78Q82 73 93 77'; w = 5.5; }
  if (style === 'thin') { d = 'M73 78Q82 71 91 76'; w = 1.8; }
  const p = (tf) => `<path d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"${tf ? ` transform="${tf}"` : ''}/>`;
  if (BROW_PAIR[expr]) return `<g>${p(BROW_PAIR[expr][0])}</g><g transform="${MIRROR}">${p(BROW_PAIR[expr][1])}</g>`;
  return both(p(BROW_TF[expr] || ''));
}

// ---------- nose / mouth ----------
function nose(style, skin) {
  const s = shade(skin, -0.28);
  const bridge = `<path d="M98 97Q100 103 99 108" stroke="${shade(skin, 0.12)}" stroke-width="1.3" fill="none" stroke-linecap="round" opacity="0.55"/>`;
  switch (style) {
    case 'pointed': return bridge + `<path d="M100 96L94 111Q98 114 103 112" stroke="${s}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'wide': return bridge + `<path d="M92 109Q100 116 108 109" stroke="${s}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="95" cy="110" r="1.6" fill="${s}"/><circle cx="105" cy="110" r="1.6" fill="${s}"/>`;
    case 'small': return bridge + `<ellipse cx="100" cy="109" rx="3.5" ry="2.5" fill="${s}" opacity="0.6"/>`;
    default: return bridge + `<path d="M96 110Q100 114 104 110" stroke="${s}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  }
}

function lipColor(skin) {
  return mix(mix(skin, '#e06b78', 0.5), '#b84d5c', 0.25);
}

function mouth(expr, skin) {
  const st = (w = 3) => `stroke="${INK}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  const lip = skin ? `<path d="M88 122Q100 131 112 122" fill="${lipColor(skin)}" opacity="0.38"/>` : '';
  const open = `<path d="M83 119Q100 147 117 119Z" fill="#5b1a1a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M90 133Q100 127 110 133Q104 141 100 141Q96 141 90 133Z" fill="#e06b78"/><path d="M85 120H115" stroke="#ffffff" stroke-width="3"/>`;
  switch (expr) {
    case 'happy':
    case 'love': return lip + `<path d="M86 121Q100 136 114 121" ${st()}/>`;
    case 'laugh':
    case 'starstruck': return open;
    case 'wink': return lip + `<path d="M87 124Q102 133 115 119" ${st()}/>`;
    case 'sad': return `<path d="M88 130Q100 120 112 130" ${st()}/>`;
    case 'surprised': return `<ellipse cx="100" cy="127" rx="6.5" ry="8.5" fill="#5b1a1a" stroke="${INK}" stroke-width="2"/>`;
    case 'thinking': return `<path d="M90 127Q99 125 110 121" ${st()}/>`;
    case 'angry': return `<path d="M87 129Q100 122 113 129" ${st(3.4)}/>`;
    case 'sleepy': return `<ellipse cx="100" cy="126" rx="4" ry="5" fill="#5b1a1a"/>`;
    case 'silly': return `<path d="M95 127Q95 141 101 141Q107 141 106 127Z" fill="#e06b78" stroke="${INK}" stroke-width="1.8"/><path d="M86 121Q100 136 114 121" ${st()}/>`;
    case 'cry': return `<path d="M86 133Q100 115 114 133Q100 126 86 133Z" fill="#5b1a1a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
    case 'nervous': return `<path d="M84 127Q88 123 92 127T100 127T108 127T116 127" ${st(2.6)}/>`;
    case 'skeptical': return `<path d="M89 127L111 123" ${st()}/>`;
    case 'kiss': return `<path d="M97 119Q105 121 100 125Q106 129 97 132" ${st(2.8)}/>`;
    case 'smug': return `<path d="M90 126Q104 128 114 119" ${st()}/>`;
    case 'proud': return `<path d="M84 120Q100 141 116 120Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M86 122H114" stroke="${INK}" stroke-width="1.2" opacity="0.4"/>`;
    default: return lip + `<path d="M89 124Q100 128 111 124" ${st()}/>`;
  }
}

// Little extras that sell an expression: tears, sweat drops, kiss hearts.
function expressionExtras(expr) {
  switch (expr) {
    case 'cry': return both(`<path d="M79 97Q74 112 77 126Q80 131 83 126Q85 112 81 97Z" fill="#60a5fa" opacity="0.85"/>`);
    case 'nervous': return `<path d="M138 58Q131 71 134 77Q138 82 142 77Q145 71 138 58Z" fill="#7dd3fc" stroke="#0284c7" stroke-width="1"/>`;
    case 'kiss': return `<path transform="translate(126 112) scale(0.6)" d="${HEART_D}" fill="#f43f5e"/>`;
    case 'angry': return `<path d="M134 62l6 6M140 62l-6 6M131 65h12M137 59v12" stroke="#ef4444" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>`;
    default: return '';
  }
}

function facialHair(style, c) {
  const mustache = `<path d="M85 119Q92 112 100 116Q108 112 115 119Q108 121 100 118Q92 121 85 119Z" fill="${c}"/>`;
  switch (style) {
    case 'stubble': return { under: `<path d="M57 104C60 140 80 150 100 150C120 150 140 140 143 104C138 124 126 134 100 134C74 134 62 124 57 104Z" fill="${c}" opacity="0.22"/><path d="M84 118Q100 112 116 118L114 122Q100 118 86 122Z" fill="${c}" opacity="0.22"/>`, over: '' };
    case 'mustache': return { under: '', over: mustache };
    case 'goatee': return { under: `<path d="M91 133Q100 129 109 133L107 147Q100 152 93 147Z" fill="${c}"/>`, over: mustache };
    case 'beard': return { under: `<path d="M55 98C57 142 80 154 100 154C120 154 143 142 145 98C141 117 131 129 120 132C111 128 89 128 80 132C69 129 59 117 55 98Z" fill="${c}"/>`, over: mustache };
    case 'chinstrap': return { under: `<path d="M56 100C58 140 80 152 100 152C120 152 142 140 144 100C140 126 124 144 100 144C76 144 60 126 56 100Z" fill="${c}"/>`, over: '' };
    case 'soulPatch': return { under: `<path d="M96 134Q100 131 104 134L102 142Q100 144 98 142Z" fill="${c}"/>`, over: '' };
    case 'handlebar': return { under: '', over: `<path d="M100 116C94 112 84 113 78 118C74 121 72 116 70 111C69 120 76 127 84 122C90 119 96 119 100 118C104 119 110 119 116 122C124 127 131 120 130 111C128 116 126 121 122 118C116 113 106 112 100 116Z" fill="${c}"/>` };
    case 'vandyke': return { under: `<path d="M90 134Q100 130 110 134L101 156Z" fill="${c}"/>`, over: mustache };
    case 'longBeard': return { under: `<path d="M55 98C57 150 78 176 100 180C122 176 143 150 145 98C141 117 131 129 120 132C111 128 89 128 80 132C69 129 59 117 55 98Z" fill="${c}"/><path d="M92 146Q96 162 94 172M108 146Q104 162 106 172" stroke="${shade(c, -0.3)}" stroke-width="1.5" fill="none" opacity="0.6"/>`, over: mustache };
    case 'sideburns': return { under: both(`<path d="M55 84L64 86L63 118L56 112Z" fill="${c}"/>`), over: '' };
    case 'horseshoe': return { under: '', over: `<path d="M84 119Q92 112 100 116Q108 112 116 119L118 140H112L111 122Q100 118 89 122L88 140H82Z" fill="${c}"/>` };
    default: return { under: '', over: '' };
  }
}

// ---------- accessories ----------
function glasses(style) {
  switch (style) {
    case 'round': return both(`<circle cx="82" cy="92" r="13" fill="#ffffff" fill-opacity="0.12" stroke="${INK}" stroke-width="2.6"/>`) + `<path d="M95 91Q100 87 105 91" stroke="${INK}" stroke-width="2.6" fill="none"/>`;
    case 'square': return both(`<rect x="67" y="81" width="29" height="22" rx="5" fill="#ffffff" fill-opacity="0.12" stroke="${INK}" stroke-width="2.6"/><path d="M67 88L56 86" stroke="${INK}" stroke-width="2.6"/>`) + `<path d="M96 90H104" stroke="${INK}" stroke-width="2.6"/>`;
    case 'sunglasses': return both(`<path d="M64 83H97V92C97 101 91 106 82 106C71 106 64 99 64 90Z" fill="#111827"/><path d="M70 87L78 87" stroke="#ffffff" stroke-width="2" opacity="0.5" stroke-linecap="round"/><path d="M64 86L55 85" stroke="#111827" stroke-width="3"/>`) + `<path d="M97 86H103" stroke="#111827" stroke-width="3"/>`;
    default: return '';
  }
}

function headwear(style, outfitColor) {
  const c = outfitColor === '#f1f5f9' ? '#64748b' : outfitColor;
  switch (style) {
    case 'beanie': return `<path d="M51 78C50 36 74 22 100 22C126 22 150 36 149 78Z" fill="${c}"/><rect x="47" y="66" width="106" height="16" rx="8" fill="${shade(c, -0.2)}"/><circle cx="100" cy="20" r="9" fill="${shade(c, 0.3)}"/>`;
    case 'cap': return `<path d="M53 70C53 34 76 26 100 26C124 26 147 34 147 70Z" fill="${c}"/><path d="M53 70C80 64 120 64 147 70L147 74C120 68 80 68 53 74Z" fill="${shade(c, -0.25)}"/><path d="M53 70C40 70 26 74 22 80C40 82 70 78 98 70Z" fill="${shade(c, -0.15)}"/><circle cx="100" cy="27" r="3" fill="${shade(c, -0.3)}"/>`;
    case 'hijab': {
      const h = c === '#0f172a' ? '#334155' : c;
      return `<path fill-rule="evenodd" d="M100 20C142 20 162 52 160 100C159 128 152 148 142 160L166 200H34L58 160C48 148 41 128 40 100C38 52 58 20 100 20ZM100 46C76 46 60 66 60 96C60 128 78 146 100 146C122 146 140 128 140 96C140 66 124 46 100 46Z" fill="${h}"/>`
        + `<path d="M60 96C60 66 76 46 100 46C124 46 140 66 140 96" stroke="${shade(h, -0.2)}" stroke-width="2.5" fill="none"/><path d="M58 160Q100 178 142 160" stroke="${shade(h, -0.2)}" stroke-width="2" fill="none" opacity="0.6"/>`;
    }
    case 'turban': return `<path d="M50 78C44 34 72 14 100 14C128 14 156 34 150 78C134 62 118 58 100 66C82 58 66 62 50 78Z" fill="${c}"/>`
      + `<path d="M56 62C76 40 120 30 146 58M54 46C80 26 116 24 140 38" stroke="${shade(c, -0.2)}" stroke-width="2.4" fill="none"/><path d="M100 66L92 40L100 20L108 40Z" fill="${shade(c, 0.18)}"/>`;
    case 'headphones': return `<path d="M50 96C46 40 72 22 100 22C128 22 154 40 150 96" stroke="#1f2937" stroke-width="7" fill="none"/>` + both(`<rect x="40" y="84" width="16" height="30" rx="7" fill="#1f2937"/><rect x="44" y="89" width="8" height="20" rx="4" fill="${c}"/>`);
    case 'backwardsCap': return `<path d="M53 72C53 34 76 26 100 26C124 26 147 34 147 72Z" fill="${c}"/><path d="M53 72C80 66 120 66 147 72L147 76C120 70 80 70 53 76Z" fill="${shade(c, -0.25)}"/><path d="M86 72Q86 58 100 58Q114 58 114 72Z" fill="${shade(c, -0.4)}"/><path d="M88 64H112" stroke="${shade(c, 0.3)}" stroke-width="2"/><circle cx="100" cy="27" r="3" fill="${shade(c, -0.3)}"/>`;
    case 'bucketHat': return `<path d="M58 66C58 34 78 26 100 26C122 26 142 34 142 66Z" fill="${c}"/><path d="M40 78Q100 56 160 78L152 88Q100 68 48 88Z" fill="${shade(c, -0.18)}"/><path d="M62 52Q100 44 138 52" stroke="${shade(c, -0.25)}" stroke-width="1.6" fill="none" stroke-dasharray="3 2"/>`;
    case 'fedora': return `<path d="M60 64C60 40 66 24 100 24C134 24 140 40 140 64Z" fill="${shade(c, -0.15)}"/><path d="M82 28Q100 40 118 28" stroke="${shade(c, -0.4)}" stroke-width="2" fill="none"/><rect x="60" y="52" width="80" height="10" fill="${shade(c, -0.5)}"/><ellipse cx="100" cy="66" rx="60" ry="8" fill="${shade(c, -0.25)}"/>`;
    case 'beret': return `<ellipse cx="92" cy="48" rx="52" ry="20" fill="${c}" transform="rotate(-8 92 48)"/><path d="M56 64Q100 54 142 58" stroke="${shade(c, -0.25)}" stroke-width="3" fill="none"/><path d="M98 28L100 20" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
    case 'cowboy': return `<path d="M64 60C62 34 70 20 84 22Q100 32 116 22C130 20 138 34 136 60Z" fill="#a16207"/><rect x="63" y="50" width="74" height="8" fill="#422006"/><path d="M18 58Q32 74 60 66Q100 58 140 66Q168 74 182 58Q184 78 150 82Q100 74 50 82Q16 78 18 58Z" fill="#854d0e"/>`;
    case 'headband': return `<path d="M53 66Q100 50 147 66L147 77Q100 61 53 77Z" fill="${c}"/><path d="M53 71Q100 55 147 71" stroke="#ffffff" stroke-width="2" opacity="0.5" fill="none"/>`;
    case 'bandana': return `<path d="M52 74C50 38 74 24 100 24C126 24 150 38 148 74Q100 60 52 74Z" fill="${c}"/><path d="M146 64L166 56L162 74ZM146 68L166 80L154 84Z" fill="${shade(c, -0.15)}"/>`
      + [[74, 46], [100, 36], [126, 46], [88, 58], [114, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#ffffff" opacity="0.85"/>`).join('');
    case 'durag': return `<path d="M146 76Q162 112 152 152L142 150Q148 112 136 80Z" fill="${shade(c, -0.2)}"/><path d="M52 80C50 36 74 22 100 22C126 22 150 36 148 80Q100 64 52 80Z" fill="${c}"/><path d="M100 22V68" stroke="${shade(c, -0.25)}" stroke-width="2"/><path d="M70 40Q84 30 98 30" stroke="#ffffff" stroke-width="3" opacity="0.3" fill="none" stroke-linecap="round"/>`;
    case 'sunHat': return `<path d="M62 64C62 34 80 24 100 24C120 24 138 34 138 64Z" fill="#fde68a"/><rect x="62" y="52" width="76" height="9" fill="${c}"/><path d="M6 74Q100 40 194 74Q180 88 100 78Q20 88 6 74Z" fill="#fcd34d"/>`;
    case 'crown': return `<path d="M60 56L64 20L82 40L100 10L118 40L136 20L140 56Z" fill="#facc15" stroke="#a16207" stroke-width="2" stroke-linejoin="round"/><circle cx="100" cy="44" r="5" fill="#dc2626"/><circle cx="76" cy="48" r="3.5" fill="#2563eb"/><circle cx="124" cy="48" r="3.5" fill="#2563eb"/>`;
    case 'kufi': return `<path d="M58 62C58 38 76 28 100 28C124 28 142 38 142 62Q100 54 58 62Z" fill="${c}"/><path d="M62 54Q100 46 138 54M70 42Q100 34 130 42" stroke="${shade(c, 0.35)}" stroke-width="1.8" stroke-dasharray="2 3" fill="none"/>`;
    case 'kippah': return `<path d="M70 44C74 24 126 24 130 44Q100 36 70 44Z" fill="${c}"/><path d="M73 41Q100 33 127 41" stroke="${shade(c, 0.35)}" stroke-width="1.6" fill="none" stroke-dasharray="3 2"/>`;
    default: return '';
  }
}

function piercing(style) {
  const gold = 'stroke="#d4a017" stroke-width="1.8" fill="none" stroke-linecap="round"';
  switch (style) {
    case 'noseStud': return `<circle cx="107.5" cy="108" r="1.9" fill="#facc15" stroke="#a16207" stroke-width="0.7"/>`;
    case 'noseRing': return `<path d="M106.5 109.5a3.6 3.6 0 1 0 3.8 3.2" ${gold}/>`;
    case 'septum': return `<path d="M96.5 113.5Q100 120 103.5 113.5" ${gold}/>`;
    case 'brow': return `<circle cx="125" cy="70" r="1.8" fill="#cbd5e1" stroke="#64748b" stroke-width="0.6"/><circle cx="127" cy="80" r="1.8" fill="#cbd5e1" stroke="#64748b" stroke-width="0.6"/>`;
    default: return '';
  }
}

function hearingAid(style) {
  const aid = (c) => `<path d="M50 86Q43 92 46 106" stroke="${c}" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M50 86Q57 84 57 96" stroke="#94a3b8" stroke-width="1.4" fill="none"/>`;
  if (style === 'behindEar') return both(aid('#64748b'));
  if (style === 'cochlear') return aid('#475569') + `<circle cx="46" cy="72" r="6.5" fill="#475569" stroke="#1f2937" stroke-width="1"/><circle cx="46" cy="72" r="2.2" fill="#94a3b8"/><path d="M47 79Q49 83 49 87" stroke="#475569" stroke-width="1.6" fill="none"/>`;
  return '';
}

function faceMask(style, cfg) {
  if (style === 'none') return '';
  const fill = style === 'cloth' ? (cfg.accentColor === '#f8fafc' ? cfg.outfitColor : cfg.accentColor) : '#bfdbfe';
  const line = style === 'cloth' ? shade(fill, -0.25) : '#93c5fd';
  return both(`<path d="M66 106L55 98M68 128L56 104" stroke="${line}" stroke-width="1.6" fill="none"/>`)
    + `<path d="M64 104Q100 97 136 104L133 130Q100 150 67 130Z" fill="${fill}" stroke="${line}" stroke-width="1.4"/>`
    + (style === 'surgical' ? `<path d="M68 112Q100 106 132 112M68 120Q100 115 132 120" stroke="${line}" stroke-width="1.4" fill="none"/>` : '');
}

function earrings(style) {
  if (style === 'studs') return both(`<circle cx="55" cy="112" r="2.6" fill="#facc15" stroke="#a16207" stroke-width="0.8"/>`);
  if (style === 'hoops') return both(`<circle cx="55" cy="118" r="6" fill="none" stroke="#facc15" stroke-width="2"/>`);
  return '';
}

let patternSeq = 0;
/** Overlay a fabric pattern on the given path. Pattern ids are unique per render call. */
function patternOverlay(kind, base, accent, d) {
  if (kind === 'plain' || !d) return '';
  const c = accent === base ? shade(base, 0.45) : accent;
  const id = `lkp${++patternSeq}`;
  let tile;
  if (kind === 'stripes') tile = `<pattern id="${id}" patternUnits="userSpaceOnUse" width="10" height="10"><rect width="10" height="4" fill="${c}" opacity="0.6"/></pattern>`;
  else if (kind === 'dots') tile = `<pattern id="${id}" patternUnits="userSpaceOnUse" width="12" height="12"><circle cx="6" cy="6" r="2" fill="${c}" opacity="0.75"/></pattern>`;
  else tile = `<pattern id="${id}" patternUnits="userSpaceOnUse" width="16" height="16"><rect width="16" height="5" fill="${c}" opacity="0.35"/><rect width="5" height="16" fill="${c}" opacity="0.35"/><rect x="11" width="1.5" height="16" fill="${shade(base, -0.35)}" opacity="0.5"/></pattern>`;
  return `<defs>${tile}</defs><path d="${d}" fill="url(#${id})"/>`;
}

// Head-and-shoulders clothing.
function outfit(cfg) {
  const { outfit: style, outfitColor: color, skin, accentColor: accent, pattern } = cfg;
  const dark = shade(color, -0.22), light = shade(color, 0.25);
  const BODY = 'M28 200C30 168 56 152 86 148H114C144 152 170 168 172 200Z';
  const TANK = 'M60 200C62 178 68 164 76 152H84Q100 176 116 152H124C132 164 138 178 140 200Z';
  const body = `<path d="${BODY}" fill="${color}"/>` + patternOverlay(pattern, color, accent, BODY);
  const crew = `<path d="M86 148Q100 164 114 148Z" fill="${skin}"/><path d="M85 148Q100 166 115 148" stroke="${dark}" stroke-width="4" fill="none"/>`;
  switch (style) {
    case 'hoodie': return body + `<path d="M64 154Q100 186 136 154Q124 144 100 144Q76 144 64 154Z" fill="${dark}"/><path d="M92 166L90 186M108 166L110 186" stroke="${light}" stroke-width="2.5" stroke-linecap="round"/>`;
    case 'collar': return body + `<path d="M86 148L100 172L114 148Z" fill="${skin}"/><path d="M84 146L100 172L88 176L76 156Z" fill="${accent}"/><path d="M116 146L100 172L112 176L124 156Z" fill="${accent}"/><path d="M100 172V200" stroke="${dark}" stroke-width="1.5"/><circle cx="100" cy="184" r="1.8" fill="${dark}"/>`;
    case 'sweater': return body + `<path d="M84 148Q100 162 116 148" stroke="${dark}" stroke-width="7" fill="none"/><path d="M40 182H160" stroke="${light}" stroke-width="3" opacity="0.5" stroke-dasharray="6 5"/>`;
    case 'longsleeve': return body + crew + `<path d="M58 166L52 200M142 166L148 200" stroke="${dark}" stroke-width="1.5" opacity="0.6"/>`;
    case 'blazer': return body + `<path d="M84 148H116L100 200Z" fill="${accent}"/><path d="M88 147L100 160L112 147" stroke="${shade(accent, -0.25)}" stroke-width="2" fill="none"/>`
      + both(`<path d="M84 147L100 196L84 200L70 160Z" fill="${dark}"/>`) + `<circle cx="100" cy="196" r="2" fill="${shade(color, -0.45)}"/>`;
    case 'tank': return `<path d="${BODY}" fill="${skin}"/><path d="${TANK}" fill="${color}"/>` + patternOverlay(pattern, color, accent, TANK);
    case 'dress': {
      const D = 'M66 200C68 180 72 166 78 156L80 150H86V160Q100 172 114 160V150H120L122 156C128 166 132 180 134 200Z';
      return `<path d="${BODY}" fill="${skin}"/><path d="${D}" fill="${color}"/>` + patternOverlay(pattern, color, accent, D) + `<path d="M86 160Q100 172 114 160" stroke="${dark}" stroke-width="2" fill="none"/>`;
    }
    case 'jersey': return body + `<path d="M86 148L100 170L114 148Z" fill="${skin}"/><path d="M85 147L100 170L115 147" stroke="${accent}" stroke-width="5" fill="none" stroke-linejoin="round"/>`
      + both(`<path d="M44 172L60 158" stroke="${accent}" stroke-width="5"/>`) + `<text x="100" y="196" text-anchor="middle" font-family="LikenessCaption,system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-weight="900" font-size="20" fill="${accent}">1</text>`;
    case 'polo': return body + `<path d="M88 148L100 166L112 148Z" fill="${skin}"/>` + both(`<path d="M84 146L100 164L90 172L76 154Z" fill="${light}"/>`) + `<path d="M100 164V186" stroke="${dark}" stroke-width="1.5"/><circle cx="100" cy="172" r="1.6" fill="${dark}"/><circle cx="100" cy="180" r="1.6" fill="${dark}"/>`;
    case 'turtleneck': return body + `<path d="M58 166L52 200M142 166L148 200" stroke="${dark}" stroke-width="1.5" opacity="0.5"/>`;
    case 'cardigan': return body + `<path d="M86 148H114L110 200H90Z" fill="${accent}"/><path d="M88 148Q100 160 112 148Z" fill="${skin}"/>` + both(`<path d="M86 148L90 200" stroke="${dark}" stroke-width="3"/><circle cx="84" cy="176" r="2" fill="${dark}"/><circle cx="85" cy="190" r="2" fill="${dark}"/>`);
    case 'flannel': return `<path d="${BODY}" fill="${color}"/>` + patternOverlay('plaid', color, accent === color ? shade(color, 0.5) : accent, BODY) + `<path d="M88 148H112L108 200H92Z" fill="${shade(accent, -0.1)}"/><path d="M89 148Q100 158 111 148Z" fill="${skin}"/>` + both(`<path d="M84 146L92 164L86 170L76 154Z" fill="${dark}"/>`);
    case 'denimJacket': return body + `<path d="M88 148H112L108 200H92Z" fill="${accent}"/><path d="M89 148Q100 158 111 148Z" fill="${skin}"/>` + both(`<path d="M82 146L92 166L84 172L72 154Z" fill="${dark}"/><rect x="62" y="172" width="18" height="14" rx="2" fill="none" stroke="${light}" stroke-width="1.5"/><path d="M90 168V200" stroke="#d4a017" stroke-width="1.3" stroke-dasharray="3 2"/>`);
    case 'puffer': return body + `<path d="M42 172H158M34 188H166" stroke="${dark}" stroke-width="2" opacity="0.7"/><path d="M80 150Q100 160 120 150L118 140Q100 148 82 140Z" fill="${dark}"/><path d="M100 152V200" stroke="${light}" stroke-width="2"/>`;
    case 'overalls': return `<path d="${BODY}" fill="${accent}"/><path d="M86 148Q100 164 114 148Z" fill="${skin}"/><path d="M78 170H122V200H78Z" fill="${color}"/>` + patternOverlay(pattern, color, accent, 'M78 170H122V200H78Z') + both(`<path d="M80 172L84 150" stroke="${color}" stroke-width="8" stroke-linecap="round"/><circle cx="82" cy="174" r="2.6" fill="#d4a017"/>`) + `<rect x="92" y="178" width="16" height="12" rx="2" fill="none" stroke="${dark}" stroke-width="1.5"/>`;
    case 'sweaterVest': return `<path d="${BODY}" fill="${accent}"/>` + both(`<path d="M84 146L100 166L90 172L76 154Z" fill="${shade(accent, -0.08)}" stroke="${shade(accent, -0.25)}" stroke-width="1"/>`) + `<path d="M60 200C62 180 68 166 76 158L100 192L124 158C132 166 138 180 140 200Z" fill="${color}"/>` + patternOverlay(pattern, color, accent, 'M60 200C62 180 68 166 76 158L100 192L124 158C132 166 138 180 140 200Z') + `<path d="M76 158L100 192L124 158" stroke="${dark}" stroke-width="3" fill="none"/>`;
    default: return body + `<path d="M86 148Q100 164 114 148Z" fill="${skin}"/><path d="M85 148Q100 166 115 148" stroke="${dark}" stroke-width="3" fill="none"/>`;
  }
}

// ---------- full body ----------
const BODY_W = { petite: [24, 17], slim: [27, 19], average: [32, 22], curvy: [30, 30], broad: [38, 27], plus: [41, 35] }; // [shoulder half-width, hip half-width]
const TOP_Y = 98, SHOULDER_Y = 108, WAIST_Y = 196, ANKLE_Y = 320;
const HEAD_TF = 'translate(38 6) scale(0.62)'; // places the 200x200 head art on the 200x340 canvas
// Arm joints as offsets from each shoulder: [elbowX, elbowY, handX, handY]. Left = viewer's left.
const POSE_ARMS = {
  stand: { l: [-7, 42, -9, 82], r: [7, 42, 9, 82] },
  wave: { l: [-7, 42, -9, 82], r: [26, -14, 34, -52] },
  cheer: { l: [-24, -26, -30, -64], r: [24, -26, 30, -64] },
  hips: { l: [-24, 40, 4, 82], r: [24, 40, -4, 82] },
  shrug: { l: [-12, 40, -38, 28], r: [12, 40, 38, 28] },
  point: { l: [-7, 42, -9, 82], r: [32, 10, 62, 2] },
  think: { l: [-7, 42, -9, 82], r: [16, 40, -14, -10] },
  thumbsup: { l: [-7, 42, -9, 82], r: [20, 38, 30, 6] },
  hold: { l: [-4, 42, 16, 66], r: [4, 42, -16, 66] },
};
const SLEEVES = { tshirt: 'short', jersey: 'short', polo: 'short', overalls: 'short', tank: 'none', dress: 'none' }; // others: long
const SHIRT_UNDER = new Set(['overalls', 'sweaterVest']); // sleeves come from the shirt underneath

function torsoPath(w, hw, bottom = WAIST_Y) {
  return `M${100 - w} ${TOP_Y + 16}Q${100 - w} ${TOP_Y + 2} ${100 - w + 12} ${TOP_Y}H${100 + w - 12}Q${100 + w} ${TOP_Y + 2} ${100 + w} ${TOP_Y + 16}L${100 + hw + 3} ${bottom}H${100 - hw - 3}Z`;
}

function fullTop(cfg, w, hw) {
  const { outfit: style, outfitColor: color, skin, accentColor: accent, pattern } = cfg;
  const dark = shade(color, -0.22), light = shade(color, 0.25);
  const T = torsoPath(w, hw);
  const base = (d = T) => `<path d="${d}" fill="${color}"/>` + patternOverlay(pattern, color, accent, d);
  const y = TOP_Y;
  const crew = `<path d="M90 ${y}Q100 ${y + 12} 110 ${y}Z" fill="${skin}"/><path d="M89 ${y}Q100 ${y + 13} 111 ${y}" stroke="${dark}" stroke-width="3" fill="none"/>`;
  switch (style) {
    case 'hoodie': return base() + `<path d="M80 ${y + 2}Q100 ${y + 22} 120 ${y + 2}Q112 ${y - 6} 100 ${y - 6}Q88 ${y - 6} 80 ${y + 2}Z" fill="${dark}"/><path d="M95 ${y + 12}L94 ${y + 32}M105 ${y + 12}L106 ${y + 32}" stroke="${light}" stroke-width="2" stroke-linecap="round"/><path d="M84 ${y + 64}H116L120 ${y + 90}H80Z" fill="${dark}" opacity="0.6"/>`;
    case 'collar': return base() + `<path d="M92 ${y}L100 ${y + 14}L108 ${y}Z" fill="${skin}"/>` + both(`<path d="M90 ${y - 2}L100 ${y + 14}L92 ${y + 18}L84 ${y + 6}Z" fill="${accent}"/>`) + `<path d="M100 ${y + 14}V${WAIST_Y}" stroke="${dark}" stroke-width="1.2"/>${[34, 52, 70].map((o) => `<circle cx="100" cy="${y + o}" r="1.5" fill="${dark}"/>`).join('')}<rect x="${100 - hw - 3}" y="${WAIST_Y - 7}" width="${2 * hw + 6}" height="7" fill="#3f2a1d"/><rect x="96" y="${WAIST_Y - 7}" width="8" height="7" fill="#d4a017"/>`;
    case 'sweater': return base() + `<path d="M88 ${y}Q100 ${y + 11} 112 ${y}" stroke="${dark}" stroke-width="5" fill="none"/><path d="M${100 - hw - 3} ${WAIST_Y - 5}H${100 + hw + 3}" stroke="${dark}" stroke-width="10"/>`;
    case 'longsleeve': return base() + crew;
    case 'blazer': return base() + `<path d="M88 ${y}H112L100 ${y + 58}Z" fill="${accent}"/>` + both(`<path d="M88 ${y}L100 ${y + 58}L88 ${y + 66}L82 ${y + 12}Z" fill="${dark}"/>`) + `<circle cx="100" cy="${y + 68}" r="2" fill="${shade(color, -0.45)}"/><circle cx="100" cy="${y + 82}" r="2" fill="${shade(color, -0.45)}"/>`;
    case 'tank': {
      const K = `M${100 - w + 9} ${y}H${100 - w + 17}Q100 ${y + 22} ${100 + w - 17} ${y}H${100 + w - 9}L${100 + hw + 3} ${WAIST_Y}H${100 - hw - 3}Z`;
      return `<path d="${T}" fill="${skin}"/>` + base(K);
    }
    case 'dress': {
      const D = `M${100 - w + 10} ${y}H${100 - w + 15}Q100 ${y + 22} ${100 + w - 15} ${y}H${100 + w - 10}L${100 + hw + 2} ${WAIST_Y - 10}L${100 + hw + 24} 266H${100 - hw - 24}L${100 - hw - 2} ${WAIST_Y - 10}Z`;
      return `<path d="${T}" fill="${skin}"/>` + base(D) + `<path d="M${100 - hw - 2} ${WAIST_Y - 12}H${100 + hw + 2}" stroke="${accent === color ? dark : accent}" stroke-width="5"/>`;
    }
    case 'jersey': return base() + `<path d="M90 ${y}L100 ${y + 16}L110 ${y}Z" fill="${skin}"/><path d="M89 ${y}L100 ${y + 16}L111 ${y}" stroke="${accent}" stroke-width="3.5" fill="none" stroke-linejoin="round"/>`
      + both(`<path d="M${100 - w + 3} ${y + 14}L${100 - hw - 2} ${WAIST_Y}" stroke="${accent}" stroke-width="4"/>`) + `<text x="100" y="${y + 60}" text-anchor="middle" font-family="LikenessCaption,system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-weight="900" font-size="30" fill="${accent}">1</text>`;
    case 'polo': return base() + `<path d="M92 ${y}L100 ${y + 12}L108 ${y}Z" fill="${skin}"/>` + both(`<path d="M90 ${y - 2}L100 ${y + 12}L93 ${y + 17}L84 ${y + 5}Z" fill="${light}"/>`) + `<path d="M100 ${y + 12}V${y + 30}" stroke="${dark}" stroke-width="1.2"/><circle cx="100" cy="${y + 20}" r="1.4" fill="${dark}"/><circle cx="100" cy="${y + 27}" r="1.4" fill="${dark}"/>`;
    case 'turtleneck': return base() + `<path d="M${100 - hw - 3} ${WAIST_Y - 5}H${100 + hw + 3}" stroke="${dark}" stroke-width="6"/>`;
    case 'cardigan': return base() + `<path d="M90 ${y}H110L107 ${WAIST_Y}H93Z" fill="${accent}"/><path d="M91 ${y}Q100 ${y + 11} 109 ${y}Z" fill="${skin}"/>` + both(`<path d="M90 ${y}L93 ${WAIST_Y}" stroke="${dark}" stroke-width="2.5"/>${[30, 50, 70].map((o) => `<circle cx="88" cy="${y + o}" r="1.6" fill="${dark}"/>`).join('')}`);
    case 'flannel': return `<path d="${T}" fill="${color}"/>` + patternOverlay('plaid', color, accent === color ? shade(color, 0.5) : accent, T) + `<path d="M91 ${y}H109L106 ${WAIST_Y}H94Z" fill="${shade(accent, -0.1)}"/><path d="M92 ${y}Q100 ${y + 10} 108 ${y}Z" fill="${skin}"/>` + both(`<path d="M90 ${y - 2}L96 ${y + 14}L91 ${y + 18}L84 ${y + 5}Z" fill="${dark}"/>`);
    case 'denimJacket': return base() + `<path d="M91 ${y}H109L106 ${WAIST_Y}H94Z" fill="${accent}"/><path d="M92 ${y}Q100 ${y + 10} 108 ${y}Z" fill="${skin}"/>` + both(`<path d="M89 ${y - 2}L96 ${y + 15}L90 ${y + 19}L82 ${y + 5}Z" fill="${dark}"/><rect x="${100 - w + 10}" y="${y + 24}" width="${w - 18}" height="12" rx="2" fill="none" stroke="${light}" stroke-width="1.3"/><path d="M${100 - hw - 3} ${WAIST_Y - 8}H94" stroke="${dark}" stroke-width="5"/>`);
    case 'puffer': return base() + [22, 44, 66, 88].map((o) => `<path d="M${100 - w + 2} ${y + o}H${100 + w - 2}" stroke="${dark}" stroke-width="1.8" opacity="0.7"/>`).join('') + `<path d="M86 ${y + 4}Q100 ${y + 12} 114 ${y + 4}L113 ${y - 6}Q100 ${y + 2} 87 ${y - 6}Z" fill="${dark}"/><path d="M100 ${y + 8}V${WAIST_Y}" stroke="${light}" stroke-width="1.8"/>`;
    case 'overalls': {
      const B = `M${100 - hw - 1} ${y + 46}H${100 + hw + 1}L${100 + hw + 3} ${WAIST_Y}H${100 - hw - 3}Z`;
      return `<path d="${T}" fill="${accent}"/><path d="M90 ${y}Q100 ${y + 12} 110 ${y}Z" fill="${skin}"/><path d="${B}" fill="${color}"/>` + patternOverlay(pattern, color, accent, B)
        + both(`<path d="M${100 - hw + 3} ${y + 48}L${100 - w + 12} ${y + 2}" stroke="${color}" stroke-width="6" stroke-linecap="round"/><circle cx="${100 - hw + 4}" cy="${y + 50}" r="2.3" fill="#d4a017"/>`) + `<rect x="93" y="${y + 56}" width="14" height="12" rx="2" fill="none" stroke="${dark}" stroke-width="1.3"/>`;
    }
    case 'sweaterVest': {
      const V = `M${100 - w + 8} ${y + 2}L100 ${y + 44}L${100 + w - 8} ${y + 2}L${100 + w - 4} ${y + 20}L${100 + hw + 3} ${WAIST_Y}H${100 - hw - 3}L${100 - w + 4} ${y + 20}Z`;
      return `<path d="${T}" fill="${accent}"/>` + both(`<path d="M90 ${y - 2}L100 ${y + 12}L93 ${y + 17}L84 ${y + 5}Z" fill="${shade(accent, -0.08)}" stroke="${shade(accent, -0.25)}" stroke-width="1"/>`) + `<path d="${V}" fill="${color}"/>` + patternOverlay(pattern, color, accent, V) + `<path d="M${100 - w + 8} ${y + 2}L100 ${y + 44}L${100 + w - 8} ${y + 2}" stroke="${dark}" stroke-width="2.5" fill="none"/>`;
    }
    default: return base() + `<path d="M90 ${y}Q100 ${y + 12} 110 ${y}Z" fill="${skin}"/><path d="M89 ${y}Q100 ${y + 13} 111 ${y}" stroke="${dark}" stroke-width="2.5" fill="none"/>`;
  }
}

function fullBottoms(cfg, hw) {
  const { bottoms, bottomColor: c, skin } = cfg;
  const dark = shade(c, -0.25), light = shade(c, 0.3);
  const L0 = 100 - hw, R0 = 100 + hw;
  const legs = both(`<rect x="${L0 + 1}" y="${WAIST_Y - 8}" width="${hw - 4}" height="${ANKLE_Y - WAIST_Y + 6}" rx="6" fill="${skin}"/>`);
  if (cfg.outfit === 'dress') return legs;
  const pants = `M${L0 - 3} ${WAIST_Y - 8}H${R0 + 3}L${R0 + 1} ${ANKLE_Y}H102L100 ${WAIST_Y + 30}L98 ${ANKLE_Y}H${L0 - 1}Z`;
  switch (bottoms) {
    case 'shorts': return legs + `<path d="M${L0 - 3} ${WAIST_Y - 8}H${R0 + 3}L${R0 + 5} 252H102L100 ${WAIST_Y + 30}L98 252H${L0 - 5}Z" fill="${c}"/>` + both(`<path d="M${L0 - 4} 246H98" stroke="${dark}" stroke-width="2"/>`);
    case 'skirt': return legs + `<path d="M${L0 - 3} ${WAIST_Y - 8}H${R0 + 3}L${R0 + 18} 258H${L0 - 18}Z" fill="${c}"/><path d="M${L0 - 3} ${WAIST_Y - 6}H${R0 + 3}" stroke="${dark}" stroke-width="4"/>` + both(`<path d="M${100 - hw / 2} ${WAIST_Y + 2}L${100 - hw / 2 - 8} 256" stroke="${dark}" stroke-width="1.5" opacity="0.6"/>`);
    case 'joggers': return `<path d="${pants}" fill="${c}"/>` + both(`<rect x="${L0 - 1}" y="${ANKLE_Y - 12}" width="${hw - 1}" height="12" rx="3" fill="${dark}"/>`) + `<path d="M97 ${WAIST_Y - 6}L95 ${WAIST_Y + 10}M103 ${WAIST_Y - 6}L105 ${WAIST_Y + 10}" stroke="${light}" stroke-width="1.6" stroke-linecap="round"/>`;
    case 'chinos': return `<path d="${pants}" fill="${c}"/>` + both(`<path d="M${100 - hw / 2 - 1} ${WAIST_Y + 6}V${ANKLE_Y - 2}" stroke="${dark}" stroke-width="1.2" opacity="0.7"/>`);
    case 'cargo': return `<path d="${pants}" fill="${c}"/>` + both(`<rect x="${L0 - 3}" y="${WAIST_Y + 38}" width="11" height="18" rx="2" fill="${dark}"/><path d="M${L0 - 3} ${WAIST_Y + 42}H${L0 + 8}" stroke="${light}" stroke-width="1.2"/>`);
    case 'leggings': return both(`<rect x="${L0}" y="${WAIST_Y - 8}" width="${hw - 2}" height="${ANKLE_Y - WAIST_Y + 6}" rx="6" fill="${c}"/>`) + `<rect x="${L0 - 2}" y="${WAIST_Y - 8}" width="${2 * hw + 4}" height="14" rx="4" fill="${c}"/><path d="M${L0 - 2} ${WAIST_Y - 2}H${R0 + 2}" stroke="${dark}" stroke-width="2"/>`;
    case 'wideLeg': return `<path d="M${L0 - 3} ${WAIST_Y - 8}H${R0 + 3}L${R0 + 12} ${ANKLE_Y}H103L100 ${WAIST_Y + 30}L97 ${ANKLE_Y}H${L0 - 12}Z" fill="${c}"/>` + both(`<path d="M${100 - hw / 2 - 1} ${WAIST_Y + 8}L${100 - hw / 2 - 5} ${ANKLE_Y - 2}" stroke="${dark}" stroke-width="1.2" opacity="0.6"/>`);
    case 'maxiSkirt': return legs + `<path d="M${L0 - 3} ${WAIST_Y - 8}H${R0 + 3}L${R0 + 22} ${ANKLE_Y - 8}H${L0 - 22}Z" fill="${c}"/><path d="M${L0 - 3} ${WAIST_Y - 6}H${R0 + 3}" stroke="${dark}" stroke-width="4"/>` + both(`<path d="M${100 - hw / 2} ${WAIST_Y + 4}L${100 - hw / 2 - 12} ${ANKLE_Y - 10}" stroke="${dark}" stroke-width="1.5" opacity="0.5"/>`);
    case 'rippedJeans': return `<path d="${pants}" fill="${c}"/>` + both(`<path d="M${L0 + 2} 250H${L0 + 13}L${L0 + 11} 256H${L0 + 3}Z" fill="${skin}"/><path d="M${L0 + 2} 251H${L0 + 13}M${L0 + 3} 254H${L0 + 12}" stroke="#ffffff" stroke-width="1" opacity="0.8"/><path d="M${L0 + 5} 222H${L0 + 12}" stroke="${skin}" stroke-width="2.5"/>`);
    case 'kilt': {
      const K = `M${L0 - 3} ${WAIST_Y - 8}H${R0 + 3}L${R0 + 10} 256H${L0 - 10}Z`;
      return legs + `<path d="${K}" fill="${c}"/>` + patternOverlay('plaid', c, shade(c, 0.5), K) + `<rect x="94" y="${WAIST_Y + 2}" width="12" height="14" rx="3" fill="#78350f"/>` + both(`<rect x="${L0}" y="${ANKLE_Y - 36}" width="${hw - 2}" height="30" rx="3" fill="#f1f5f9"/>`);
    }
    default: return `<path d="${pants}" fill="${c}"/>` + both(`<path d="M${100 - hw / 2 - 1} ${WAIST_Y + 12}V${ANKLE_Y - 2}" stroke="${light}" stroke-width="1.2" stroke-dasharray="3 2" opacity="0.8"/><path d="M${L0} ${WAIST_Y + 4}Q${L0 + 8} ${WAIST_Y + 8} ${L0 + 12} ${WAIST_Y - 6}" stroke="${light}" stroke-width="1.2" fill="none"/>`);
  }
}

function fullShoes(cfg, hw) {
  const { shoes, shoeColor: c, skin } = cfg;
  const cx = 100 + hw / 2 + 1.5; // right foot; mirrored for the left
  const sole = c === '#f8fafc' ? '#cbd5e1' : '#ffffff';
  const st = `stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"`;
  let s;
  switch (shoes) {
    case 'boots': s = `<path d="M${cx - 10} 300H${cx + 6}V316Q${cx + 16} 318 ${cx + 16} 328H${cx - 10}Z" fill="${c}" ${st}/><rect x="${cx - 10}" y="325" width="26" height="4" rx="1.5" fill="#3f2a1d"/>`; break;
    case 'dress': s = `<path d="M${cx - 8} 317H${cx + 4}Q${cx + 16} 319 ${cx + 17} 327H${cx - 8}Z" fill="${c}" ${st}/><rect x="${cx - 8}" y="325" width="6" height="4" fill="${INK}"/><path d="M${cx + 2} 320L${cx + 9} 322" stroke="#ffffff" stroke-width="1.4" opacity="0.6"/>`; break;
    case 'sandals': s = `<path d="M${cx - 8} 317H${cx + 4}Q${cx + 14} 319 ${cx + 14} 326H${cx - 8}Z" fill="${skin}"/><path d="M${cx - 6} 319L${cx + 8} 324M${cx - 6} 324L${cx + 2} 318" stroke="${c}" stroke-width="2.6"/><rect x="${cx - 9}" y="325" width="25" height="3.5" rx="1.5" fill="#8b5a2b"/>`; break;
    case 'highTops': s = `<path d="M${cx - 9} 303H${cx + 5}V314Q${cx + 15} 317 ${cx + 16} 327H${cx - 9}Z" fill="${c}" ${st}/><rect x="${cx - 9}" y="324" width="25" height="5" rx="2.5" fill="${sole}" ${st}/><path d="M${cx - 4} 308H${cx + 3}M${cx - 4} 312H${cx + 3}M${cx - 4} 316H${cx + 4}" stroke="${sole}" stroke-width="1.4"/><circle cx="${cx - 5}" cy="320" r="2.6" fill="${sole}"/>`; break;
    case 'loafers': s = `<path d="M${cx - 8} 318H${cx + 5}Q${cx + 16} 320 ${cx + 17} 327H${cx - 8}Z" fill="${c}" ${st}/><path d="M${cx + 1} 320H${cx + 8}" stroke="${shade(c, -0.35)}" stroke-width="2"/><rect x="${cx - 8}" y="326" width="25" height="2.5" rx="1" fill="${shade(c, -0.45)}"/>`; break;
    case 'heels': s = `<path d="M${cx - 7} 316L${cx + 4} 321Q${cx + 14} 322 ${cx + 17} 327H${cx - 1}Q${cx - 4} 322 ${cx - 7} 322Z" fill="${c}" ${st}/><path d="M${cx - 7} 320L${cx - 6} 329" stroke="${c === '#f8fafc' ? INK : c}" stroke-width="2.4" stroke-linecap="round"/>`; break;
    case 'hikingBoots': s = `<path d="M${cx - 10} 298H${cx + 6}V315Q${cx + 16} 317 ${cx + 17} 326H${cx - 10}Z" fill="${c}" ${st}/><rect x="${cx - 11}" y="324" width="29" height="6" rx="2" fill="#292524"/><path d="M${cx - 5} 302L${cx + 3} 306M${cx + 3} 302L${cx - 5} 306M${cx - 5} 308L${cx + 3} 312M${cx + 3} 308L${cx - 5} 312" stroke="#facc15" stroke-width="1.3"/><rect x="${cx - 10}" y="297" width="16" height="4" rx="2" fill="${shade(c, 0.3)}"/>`; break;
    case 'flipFlops': s = `<path d="M${cx - 8} 318H${cx + 4}Q${cx + 14} 320 ${cx + 14} 326H${cx - 8}Z" fill="${skin}"/><rect x="${cx - 10}" y="325" width="27" height="3.5" rx="1.75" fill="${c}" ${st}/><path d="M${cx - 6} 325L${cx + 2} 319L${cx + 8} 325" stroke="${c === '#f8fafc' ? '#94a3b8' : c}" stroke-width="2.2" fill="none"/>`; break;
    case 'slippers': s = `<ellipse cx="${cx + 3}" cy="323" rx="14" ry="6.5" fill="${c}" ${st}/>` + [[-6, 318], [0, 316.5], [6, 317], [11, 319]].map(([dx, y]) => `<circle cx="${cx + dx}" cy="${y}" r="3.4" fill="${shade(c, 0.35)}"/>`).join(''); break;
    default: s = `<path d="M${cx - 9} 315H${cx + 5}Q${cx + 15} 317 ${cx + 16} 327H${cx - 9}Z" fill="${c}" ${st}/><rect x="${cx - 9}" y="324" width="25" height="5" rx="2.5" fill="${sole}" ${st}/><path d="M${cx - 2} 317L${cx + 4} 321" stroke="${sole}" stroke-width="1.6"/>`;
  }
  return both(s);
}

// Which hand shape each pose uses.
function handKind(pose, side) {
  if (side === 'r' && pose === 'wave') return 'open';
  if (side === 'r' && pose === 'point') return 'point';
  if (pose === 'cheer') return 'open';
  if (pose === 'hips' || pose === 'thumbsup' && side === 'r' || pose === 'think' && side === 'r') return 'fist';
  return 'mitten';
}
/** A cartoon hand at H, pointing away from the elbow E. The thumb always faces the body. */
function hand(H, E, kind, skin, edge) {
  const a = Math.atan2(H[1] - E[1], H[0] - E[0]);
  const ts = Math.sign(-Math.sin(a) * (100 - H[0])) || 1;
  const st = `fill="${skin}" stroke="${edge}" stroke-width="1.2"`;
  let g;
  if (kind === 'open') {
    g = [-38, -13, 12, 37].map((d) => `<rect x="4" y="-2" width="11" height="4.2" rx="2.1" ${st} transform="rotate(${d})"/>`).join('')
      + `<rect x="0" y="-2" width="9" height="4.2" rx="2.1" ${st} transform="rotate(${78 * ts})"/>`
      + `<circle cx="2.5" r="6.8" ${st}/>`;
  } else if (kind === 'point') {
    g = `<rect x="3" y="-2.1" width="13" height="4.2" rx="2.1" ${st}/><circle cx="1" r="6.6" ${st}/>`
      + `<path d="M-1 ${2.5 * ts}Q3 ${4 * ts} 6 ${2.2 * ts}" stroke="${edge}" stroke-width="1.1" fill="none"/>`;
  } else if (kind === 'fist') {
    g = `<circle cx="1" r="7" ${st}/><path d="M5 -3.5V3.5M2.5 -5V5" stroke="${edge}" stroke-width="0.9" opacity="0.7"/>`
      + `<ellipse cx="0" cy="${4.8 * ts}" rx="4.2" ry="2.4" ${st}/>`;
  } else {
    g = `<path d="M-5 -6.6Q6 -8.8 9.2 -3Q11 0 9.2 3Q6 8.8 -5 6.6Z" ${st}/>`
      + `<ellipse cx="1.5" cy="${6 * ts}" rx="4.6" ry="2.5" ${st} transform="rotate(${28 * ts} 1.5 ${6 * ts})"/>`;
  }
  return `<g transform="translate(${H[0].toFixed(1)} ${H[1].toFixed(1)}) rotate(${(a * 180 / Math.PI).toFixed(1)})">${g}</g>`;
}

function arms(cfg, pose, w, waveT = null) {
  const skin = cfg.skin, edge = shade(skin, -0.3);
  const sleeve = SLEEVES[cfg.outfit] || 'long';
  const sleeveColor = SHIRT_UNDER.has(cfg.outfit) ? cfg.accentColor : cfg.outfitColor;
  const P = POSE_ARMS[pose] || POSE_ARMS.stand;
  const out = { arms: '', hands: '', handR: null, handL: null };
  for (const side of ['l', 'r']) {
    const sx = side === 'l' ? 100 - w + 5 : 100 + w - 5, sy = SHOULDER_Y;
    let [ex, ey, hx, hy] = P[side];
    if (waveT != null && pose === 'wave' && side === 'r') { hx += 11 * Math.sin(waveT * 2 * Math.PI); hy += 3 * Math.cos(waveT * 2 * Math.PI); }
    const E = [sx + ex, sy + ey], H = [sx + hx, sy + hy];
    const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const path = (pts) => 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L');
    out.arms += `<path d="${path([[sx, sy], E, H])}" stroke="${skin}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (sleeve === 'long') out.arms += `<path d="${path([[sx, sy], E, lerp(E, H, 0.8)])}" stroke="${sleeveColor}" stroke-width="14.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (sleeve === 'short') out.arms += `<path d="${path([[sx, sy], lerp([sx, sy], E, 0.55)])}" stroke="${sleeveColor}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
    if (sleeve === 'long') {
      out.arms += `<path d="${path([lerp(E, H, 0.74), lerp(E, H, 0.8)])}" stroke="${shade(sleeveColor, -0.22)}" stroke-width="14.5" fill="none"/>`; // cuff
      if (side === 'r') out.arms += `<path d="${path([[sx, sy], E, lerp(E, H, 0.75)])}" stroke="#000000" stroke-width="14.5" fill="none" stroke-linecap="round" opacity="0.06"/>`;
    }
    if (pose === 'thumbsup' && side === 'r') out.hands += `<rect x="${H[0] - 2.5}" y="${H[1] - 15}" width="5.5" height="13" rx="2.7" fill="${skin}" stroke="${edge}" stroke-width="1.2"/>`;
    out.hands += hand(H, E, handKind(pose, side), skin, edge);
    if (pose === 'wave' && side === 'r') out.hands += `<path d="M${H[0] + 12} ${H[1] - 8}Q${H[0] + 18} ${H[1]} ${H[0] + 13} ${H[1] + 9}M${H[0] + 18} ${H[1] - 13}Q${H[0] + 26} ${H[1]} ${H[0] + 19} ${H[1] + 13}" stroke="#64748b" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    out[side === 'l' ? 'handL' : 'handR'] = H;
  }
  return out;
}

// Things held in a hand when drawn full-body.
function heldProp(name, a) {
  const [hx, hy] = a.handR || [0, 0];
  switch (name) {
    case 'coffee': return `<g transform="translate(${(hx + 3).toFixed(1)} ${(hy - 6).toFixed(1)})"><path d="M-9 -12H9L7 9Q7 11 5 11H-5Q-7 11 -7 9Z" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/><path d="M8.5 -7C15 -7 15 3 7.5 3" stroke="${INK}" stroke-width="1.5" fill="none"/><rect x="-8.4" y="-6" width="16.8" height="6" fill="#b45309"/><path d="M-3 -16C-5 -20 -1 -21 -3 -25M3 -16C1 -20 5 -21 3 -25" stroke="#94a3b8" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>`;
    case 'laptop': return `<g transform="translate(100 ${(hy + 2).toFixed(1)})"><path d="M-32 -26H32L36 4H-36Z" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/><circle cy="-11" r="3" fill="#ffffff"/><path d="M-40 4H40" stroke="#475569" stroke-width="3" stroke-linecap="round"/></g>`;
    case 'ooo': return `<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)})"><path d="M0 4V-12" stroke="#92400e" stroke-width="3"/><rect x="-24" y="-40" width="48" height="29" rx="3" fill="#fef3c7" stroke="#92400e" stroke-width="1.8"/><text y="-28" text-anchor="middle" font-family="LikenessCaption,system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-weight="800" font-size="9.5" fill="#92400e">GONE</text><text y="-17" text-anchor="middle" font-family="LikenessCaption,system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-weight="800" font-size="8" fill="#92400e">FISHIN'</text></g>`;
    default: return '';
  }
}

// ---------- props ----------
const LOGO_RE = /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/;
export const isLogo = (v) => typeof v === 'string' && v.length < 200_000 && LOGO_RE.test(v);

function prop(name, skin, logo, wave = 0) {
  const hand = (x, y) => `<rect x="${x}" y="${y}" width="30" height="26" rx="9" fill="${skin}" stroke="${shade(skin, -0.3)}" stroke-width="1.5"/>`;
  switch (name) {
    case 'coffee': return `<path d="M132 146H168L164 188C164 192 161 194 157 194H143C139 194 136 192 136 188Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/><path d="M167 156C178 156 178 174 165 174" stroke="${INK}" stroke-width="2.4" fill="none"/><rect x="134" y="160" width="32" height="12" fill="#b45309"/><path d="M142 140C138 132 146 130 142 122M152 140C148 132 156 130 152 122M162 140C158 132 166 130 162 122" stroke="#94a3b8" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    case 'thumbsup': return `<path d="M140 152V124C140 116 152 116 152 126L151 152Z" fill="${skin}" stroke="${shade(skin, -0.3)}" stroke-width="1.5"/>` + hand(134, 150) + `<path d="M137 159H158M137 167H158" stroke="${shade(skin, -0.3)}" stroke-width="1.3"/>`;
    case 'wave': return `<g transform="rotate(${(-15 + wave).toFixed(1)} 160 130)"><rect x="146" y="118" width="28" height="30" rx="10" fill="${skin}" stroke="${shade(skin, -0.3)}" stroke-width="1.5"/>${[148, 155, 162, 169].map((x, i) => `<rect x="${x}" y="${98 + (i === 0 || i === 3 ? 6 : 0)}" width="6" height="26" rx="3" fill="${skin}" stroke="${shade(skin, -0.3)}" stroke-width="1.2"/>`).join('')}</g><path d="M180 96Q188 104 184 116M188 90Q198 104 192 122" stroke="#64748b" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    case 'party': return `<g transform="rotate(14 112 30)"><path d="M112 -6L92 40H132Z" fill="#a855f7"/><path d="M104 14L120 14M98 28L126 28" stroke="#facc15" stroke-width="4"/><circle cx="112" cy="-6" r="5" fill="#f43f5e"/></g>` + [[24, 40, '#f43f5e'], [170, 30, '#22c55e'], [180, 80, '#3b82f6'], [20, 100, '#facc15'], [36, 150, '#a855f7'], [166, 140, '#f97316']].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="8" height="4" rx="1" fill="${c}" transform="rotate(${i * 37} ${x} ${y})"/>`).join('');
    case 'heart': return [[160, 60, 1.2], [36, 70, 0.8], [150, 150, 0.9], [176, 112, 0.6]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 12C-12 4-15-3-11-8C-7-12-2-10 0-6C2-10 7-12 11-8C15-3 12 4 0 12Z" fill="#f43f5e"/>`).join('');
    case 'laptop': return `<path d="M40 150H160L168 196H32Z" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><circle cx="100" cy="172" r="6" fill="#ffffff" opacity="0.9"/><path d="M24 196H176" stroke="#475569" stroke-width="4" stroke-linecap="round"/>`;
    case 'ooo': return `<path d="M150 200V170" stroke="#92400e" stroke-width="5"/><rect x="120" y="128" width="66" height="44" rx="5" fill="#fef3c7" stroke="#92400e" stroke-width="2.4"/><text x="153" y="148" text-anchor="middle" font-family="LikenessCaption,system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-weight="800" font-size="13" fill="#92400e">GONE</text><text x="153" y="164" text-anchor="middle" font-family="LikenessCaption,system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-weight="800" font-size="11" fill="#92400e">FISHIN'</text>`;
    case 'question': return `<text x="166" y="66" text-anchor="middle" font-family="LikenessCaption,system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-weight="900" font-size="48" fill="#6366f1" stroke="#ffffff" stroke-width="3" paint-order="stroke">?</text>`;
    case 'fire': return [[30, 190, 1], [170, 190, 1.1]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0C-18 0-22-18-12-32C-10-22-4-22-4-28C-4-40 4-48 2-58C16-46 22-28 16-14C14-20 10-20 10-16C14-6 10 0 0 0Z" fill="#f97316"/><path d="M0 0C-8 0-10-8-5-16C-4-11 0-11 0-15C6-9 8-3 0 0Z" fill="#fde047"/></g>`).join('');
    case 'sparkle': return [[30, 46, 1], [168, 40, 1.3], [176, 120, 0.8], [24, 120, 0.7]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-14L3-3L14 0L3 3L0 14L-3 3L-14 0L-3-3Z" fill="#facc15" stroke="#ca8a04" stroke-width="1"/>`).join('');
    case 'zzz': return `<g font-family="LikenessCaption,system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-weight="900" fill="#6366f1" stroke="#ffffff" stroke-width="2" paint-order="stroke"><text x="150" y="60" font-size="18">z</text><text x="162" y="44" font-size="24">z</text><text x="176" y="26" font-size="30">Z</text></g>`;
    case 'idea': return `<g transform="translate(166 40)"><circle r="18" fill="#fde047" stroke="#ca8a04" stroke-width="2"/><rect x="-8" y="16" width="16" height="10" rx="2" fill="#94a3b8"/><path d="M-5 4L0 -6L5 4" stroke="#ca8a04" stroke-width="2" fill="none"/></g><path d="M140 22L132 16M166 4V-4M192 22L200 16M146 48L136 52" stroke="#ca8a04" stroke-width="2.4" stroke-linecap="round"/>`;
    case 'check': return `<circle cx="164" cy="46" r="22" fill="#22c55e" stroke="#ffffff" stroke-width="3"/><path d="M153 46L161 54L176 38" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'food': return `<path d="M150 156L176 116M158 158L188 122" stroke="#92400e" stroke-width="3" stroke-linecap="round"/><path d="M128 160H188Q186 192 158 194Q130 192 128 160Z" fill="#f8fafc" stroke="${INK}" stroke-width="2.4"/><path d="M134 160Q140 150 146 160Q152 150 158 160Q164 150 170 160Q176 150 182 160" stroke="#fbbf24" stroke-width="3" fill="none"/><path d="M136 172H180" stroke="#ef4444" stroke-width="3" opacity="0.7"/>`;
    case 'phone': return `<rect x="146" y="122" width="30" height="52" rx="6" fill="#1f2937"/><rect x="150" y="128" width="22" height="38" rx="2" fill="#60a5fa"/><circle cx="161" cy="169.5" r="2" fill="#94a3b8"/><path d="M182 120Q188 126 182 132M188 114Q198 126 188 138" stroke="#64748b" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    case 'rocket': return `<g transform="translate(164 52) rotate(35)"><path d="M-4 16Q0 36 4 16Z" fill="#f97316"/><path d="M-2.5 16Q0 26 2.5 16Z" fill="#fde047"/><path d="M-6 8L-14 20L-6 16ZM6 8L14 20L6 16Z" fill="#ef4444"/><path d="M0 -28C9 -18 10 4 6 16H-6C-10 4 -9 -18 0 -28Z" fill="#e2e8f0" stroke="${INK}" stroke-width="1.6"/><circle cy="-6" r="4.5" fill="#60a5fa" stroke="${INK}" stroke-width="1.4"/></g><circle cx="138" cy="96" r="3" fill="#cbd5e1"/><circle cx="130" cy="108" r="2" fill="#cbd5e1"/>`;
    case 'thermometer': return `<g transform="translate(110 125) rotate(-25)"><rect x="2" y="-3" width="34" height="6" rx="3" fill="#f8fafc" stroke="#64748b" stroke-width="1.2"/><rect x="2" y="-1.2" width="20" height="2.4" fill="#ef4444"/><circle r="4.5" fill="#ef4444"/></g>`;
    case 'house': return `<g transform="translate(158 162)"><path d="M-28 2L0 -24L28 2Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.5" stroke-linejoin="round"/><rect x="-21" y="0" width="42" height="32" fill="#fde68a" stroke="#92400e" stroke-width="1.6"/><rect x="-6" y="13" width="12" height="19" fill="#92400e"/><rect x="9" y="5" width="8" height="8" fill="#93c5fd" stroke="#92400e"/></g>`;
    case 'calendar': return `<g transform="translate(164 46)"><rect x="-21" y="-18" width="42" height="40" rx="5" fill="#ffffff" stroke="#475569" stroke-width="2"/><path d="M-21 -13a5 5 0 0 1 5-5H16a5 5 0 0 1 5 5V-6H-21Z" fill="#ef4444"/><path d="M-11 -23v9M11 -23v9" stroke="#475569" stroke-width="3" stroke-linecap="round"/><text y="16" text-anchor="middle" font-family="LikenessCaption,system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-weight="900" font-size="17" fill="#1e293b">31</text></g>`;
    case 'clock': return `<g transform="translate(164 46)"><circle r="21" fill="#ffffff" stroke="#475569" stroke-width="2.6"/>${[0, 90, 180, 270].map((a) => `<path d="M0 -17V-14" stroke="#94a3b8" stroke-width="2" transform="rotate(${a})"/>`).join('')}<path d="M0 -12V0L9 6" stroke="#1e293b" stroke-width="3" stroke-linecap="round" fill="none"/></g>`;
    case 'logo': return isLogo(logo) ? `<image href="${logo}" x="136" y="128" width="56" height="56" preserveAspectRatio="xMidYMid meet"/>` : '';
    default: return '';
  }
}

// ---------- filters & costumes ----------
// A "look" adjusts the config (skin, clothes…) and adds overlay layers. Layers:
//  back (behind head), ears, paint (face paint, under eyes), over (after mouth), top (on top of hair; hats),
//  bustBack / fullBack (behind the body), bustBody / fullBody(w, hw) (on the clothes), fullLegs(hw).
const BONE = '#f1ede4', NIGHT = '#111827';
const font = 'font-family="LikenessCaption,system-ui,-apple-system,Segoe UI,Roboto,sans-serif"';
const ribsBust = `<path d="M100 158V200" stroke="${BONE}" stroke-width="4" stroke-linecap="round"/>` + both(`<path d="M97 166Q82 160 70 172M97 178Q82 172 70 186M97 190Q84 186 74 198" stroke="${BONE}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
const ribsFull = `<path d="M100 112V188" stroke="${BONE}" stroke-width="3" stroke-linecap="round"/>` + both(`<path d="M98 122Q88 118 80 126M98 136Q87 132 79 141M98 150Q88 146 81 156M98 164Q89 161 83 170" stroke="${BONE}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`) + `<path d="M88 182Q100 196 112 182" stroke="${BONE}" stroke-width="3" fill="none"/>`;
const fang = (len) => both(`<path d="M92 122L95 ${122 + len}L98 122Z" fill="#ffffff" stroke="${INK}" stroke-width="0.8"/>`);

const FILTERS = {
  zombie: {
    cfg: (c) => ({ skin: mix(c.skin, '#7fa36b', 0.65), eyeColor: '#9ca3af', outfitColor: mix(c.outfitColor, '#6b7280', 0.5), bottomColor: mix(c.bottomColor, '#6b7280', 0.4) }),
    paint: () => both(`<ellipse cx="82" cy="101" rx="10" ry="4" fill="#3f4f35" opacity="0.4"/>`) + `<ellipse cx="124" cy="116" rx="7" ry="5" fill="#5b6b48" opacity="0.5"/>`,
    over: () => `<path d="M112 60L130 74M115 62l-3 4M120 66l-3 4M125 70l-3 4" stroke="#3f2a2a" stroke-width="2" stroke-linecap="round"/><path d="M64 112l8 6" stroke="#3f2a2a" stroke-width="2"/>`,
    bustBody: () => `<path d="M46 188l6-8 4 8 6-8M134 184l6-8 4 8 6-8" stroke="#1f2937" stroke-width="2.2" fill="none" opacity="0.6"/>`,
    fullBody: (c, w, hw) => `<path d="M${100 - hw} 190l5-8 4 8 5-8 4 8M${100 + 4} 150l5-6 4 6" stroke="#1f2937" stroke-width="2" fill="none" opacity="0.6"/>`,
  },
  skeleton: {
    cfg: () => ({ skin: BONE, hairStyle: 'bald', facialHair: 'none', outfit: 'longsleeve', outfitColor: NIGHT, bottomColor: NIGHT, pattern: 'plain', bottoms: 'joggers' }),
    paint: () => both(`<ellipse cx="82" cy="92" rx="13.5" ry="12.5" fill="#1f2937" opacity="0.9"/><path d="M62 114Q72 122 82 119" stroke="#9ca3af" stroke-width="3" fill="none" opacity="0.6"/>`),
    over: () => `<path d="M100 103L95 114H105Z" fill="#1f2937"/><path d="M87 124H113" stroke="#1f2937" stroke-width="1.6"/>${[91, 95.5, 100, 104.5, 109].map((x) => `<path d="M${x} 120V129" stroke="#1f2937" stroke-width="1.4"/>`).join('')}`,
    bustBody: () => ribsBust,
    fullBody: () => ribsFull,
    fullLegs: (c, hw) => both(`<path d="M${100 - hw / 2 - 1} 206V250M${100 - hw / 2 - 1} 260V306" stroke="${BONE}" stroke-width="3" stroke-linecap="round"/><circle cx="${100 - hw / 2 - 1}" cy="255" r="4" fill="${BONE}"/>`),
  },
  monster: {
    cfg: () => ({ skin: '#a78bfa', eyeColor: '#facc15' }),
    paint: () => both(`<circle cx="66" cy="76" r="3" fill="#7c3aed" opacity="0.6"/><circle cx="72" cy="66" r="2" fill="#7c3aed" opacity="0.6"/><circle cx="64" cy="120" r="2.5" fill="#7c3aed" opacity="0.6"/>`),
    over: () => fang(7),
    top: () => both(`<path d="M68 52Q54 34 62 12Q70 32 82 44Z" fill="#fde68a" stroke="#a16207" stroke-width="1.6"/>`),
  },
  vampire: {
    cfg: (c) => ({ skin: mix(c.skin, '#ece8f4', 0.7), eyeColor: '#dc2626', outfit: 'blazer', outfitColor: NIGHT, accentColor: '#f8fafc' }),
    back: () => both(`<path d="M30 168L44 66L86 140Z" fill="#7f1d1d"/><path d="M36 160L46 82L80 140Z" fill="#b91c1c"/>`),
    over: () => fang(9),
    paint: () => both(`<ellipse cx="82" cy="101" rx="9" ry="3" fill="#6b21a8" opacity="0.25"/>`),
  },
  alien: {
    cfg: () => ({ skin: '#86efac', hairStyle: 'bald', facialHair: 'none', glasses: 'none' }),
    over: () => both(`<path d="M64 90Q70 74 94 85Q92 104 78 104Q64 102 64 90Z" fill="${NIGHT}"/><ellipse cx="74" cy="88" rx="3.5" ry="2.2" fill="#ffffff" opacity="0.85"/>`),
    top: () => both(`<path d="M88 46Q82 26 72 16" stroke="#4ade80" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="71" cy="14" r="5.5" fill="#facc15"/>`),
  },
  robot: {
    cfg: () => ({ skin: '#cbd5e1', hairStyle: 'bald', facialHair: 'none', glasses: 'none' }),
    paint: () => `<path d="M58 70H142M58 132H142" stroke="#94a3b8" stroke-width="1.5"/>` + both(`<circle cx="56" cy="99" r="4" fill="#64748b"/><path d="M54 99h4" stroke="#cbd5e1" stroke-width="1.2"/>`),
    over: () => `<rect x="63" y="81" width="74" height="22" rx="11" fill="#0f172a"/>` + both(`<circle cx="82" cy="92" r="5" fill="#22d3ee"/><circle cx="82" cy="92" r="8" fill="#22d3ee" opacity="0.25"/>`),
    top: () => `<path d="M100 44V22" stroke="#64748b" stroke-width="3.5"/><circle cx="100" cy="18" r="5.5" fill="#ef4444"/>`,
  },
};

const santaBeard = `<path d="M55 98C57 146 80 160 100 160C120 160 143 146 145 98C141 117 131 129 120 132C111 128 89 128 80 132C69 129 59 117 55 98Z" fill="#f8fafc" stroke="#e2e8f0"/><path d="M84 119Q92 110 100 115Q108 110 116 119Q108 123 100 119Q92 123 84 119Z" fill="#ffffff" stroke="#e2e8f0"/>`;
const topHat = (body, band, extra = '') => `<rect x="66" y="10" width="68" height="46" rx="3" fill="${body}"/><rect x="48" y="52" width="104" height="11" rx="5.5" fill="${body}"/><rect x="66" y="42" width="68" height="9" fill="${band}"/>${extra}`;
const belt = (w, hw) => `<rect x="${100 - hw - 3}" y="${WAIST_Y - 9}" width="${2 * hw + 6}" height="8" fill="${NIGHT}"/><rect x="95" y="${WAIST_Y - 10}" width="10" height="10" rx="1.5" fill="none" stroke="#facc15" stroke-width="2"/>`;
const flakes = (pts) => pts.map(([x, y]) => `<path d="M${x - 4} ${y}H${x + 4}M${x} ${y - 4}V${y + 4}M${x - 3} ${y - 3}L${x + 3} ${y + 3}M${x - 3} ${y + 3}L${x + 3} ${y - 3}" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round"/>`).join('');

const COSTUMES = {
  santa: {
    cfg: () => ({ outfit: 'longsleeve', outfitColor: '#dc2626', accentColor: '#f8fafc', pattern: 'plain', bottoms: 'chinos', bottomColor: '#dc2626', shoes: 'boots', shoeColor: NIGHT }),
    top: () => `<path d="M52 64C58 22 112 6 150 38L174 78L148 62C140 56 120 50 100 50C80 50 60 56 52 64Z" fill="#dc2626"/><rect x="47" y="56" width="106" height="15" rx="7.5" fill="#ffffff"/><circle cx="174" cy="80" r="9" fill="#ffffff"/>`,
    paint: () => santaBeard, // under the mouth so expressions still show
    bustBody: () => `<path d="M94 160H106V200H94Z" fill="#ffffff"/>`,
    fullBody: (c, w, hw) => `<path d="M95 112H105V${WAIST_Y}H95Z" fill="#ffffff"/>` + belt(w, hw),
  },
  elf: {
    cfg: () => ({ outfit: 'tshirt', outfitColor: '#16a34a', accentColor: '#dc2626', pattern: 'plain', bottoms: 'chinos', bottomColor: '#dc2626', shoes: 'dress', shoeColor: '#16a34a' }),
    ears: (c) => both(`<path d="M52 104L32 74L60 94Z" fill="${c.skin}" stroke="${shade(c.skin, -0.15)}" stroke-width="1.5"/>`),
    top: () => `<path d="M53 64Q66 30 100 28Q132 26 170 8Q142 40 147 64Z" fill="#16a34a"/><rect x="49" y="57" width="102" height="12" rx="6" fill="#dc2626"/><circle cx="170" cy="9" r="6.5" fill="#facc15" stroke="#a16207"/>`,
    bustBody: () => `<path d="M60 156l8 10 8-10 8 10 8-10 8 10 8-10 8 10 8-10 8 10 8-10" stroke="#dc2626" stroke-width="4" fill="none" stroke-linejoin="round"/>`,
    fullBody: (c, w, hw) => belt(w, hw),
  },
  reindeer: {
    cfg: () => ({ outfitColor: '#92400e', accentColor: '#fde68a', pattern: 'plain' }),
    top: () => `<path d="M58 66Q100 40 142 66" stroke="#78350f" stroke-width="4" fill="none"/>` + both(`<path d="M68 52C62 34 58 22 46 12M62 34L46 32M65 42L54 46M52 16L44 2" stroke="#92400e" stroke-width="5" fill="none" stroke-linecap="round"/>`),
    over: () => `<circle cx="100" cy="109" r="7" fill="#ef4444"/><circle cx="98" cy="106.5" r="2" fill="#ffffff" opacity="0.8"/>`,
  },
  holidaySweater: {
    cfg: () => ({ outfit: 'sweater', outfitColor: '#b91c1c', accentColor: '#f8fafc', pattern: 'plain' }),
    bustBody: () => `<path d="M40 176l8-7 8 7 8-7 8 7 8-7 8 7 8-7 8 7 8-7 8 7 8-7 8 7 8-7 8 7" stroke="#ffffff" stroke-width="2.5" fill="none"/><path d="M100 178l-8 14h16Z" fill="#16a34a"/>` + flakes([[60, 190], [140, 190], [76, 164], [124, 164]]),
    fullBody: () => `<path d="M${76} 134l6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6" stroke="#ffffff" stroke-width="2.2" fill="none"/><path d="M100 144l-9 16h18Z" fill="#16a34a"/>` + flakes([[84, 170], [116, 170], [86, 118], [114, 118]]),
  },
  witch: {
    cfg: () => ({ outfit: 'dress', outfitColor: '#4c1d95', accentColor: '#22c55e', pattern: 'plain', shoes: 'boots', shoeColor: NIGHT }),
    top: () => `<path d="M58 66L94 4Q102 -2 108 8L142 66Z" fill="#1f2937"/><path d="M62 58H138L142 66H58Z" fill="#7c3aed"/><path d="M20 68Q100 52 180 68Q100 82 20 68Z" fill="#111827"/><rect x="94" y="56" width="12" height="10" rx="1" fill="none" stroke="#facc15" stroke-width="2"/>`,
  },
  pumpkin: {
    cfg: () => ({ outfit: 'longsleeve', outfitColor: '#f97316', accentColor: '#15803d', pattern: 'plain', bottomColor: NIGHT }),
    top: () => `<path d="M100 40Q98 28 108 20" stroke="#15803d" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M106 24Q118 16 124 24Q114 30 106 24Z" fill="#22c55e"/>`,
    bustBody: () => `<path d="M78 170l6-10 6 10ZM110 170l6-10 6 10Z" fill="${NIGHT}"/><path d="M74 182l8 6 6-6 6 6 6-6 6 6 6-6 6 6 8-6-6 12H80Z" fill="${NIGHT}"/>`,
    fullBody: () => `<path d="M86 136l5-9 5 9ZM104 136l5-9 5 9Z" fill="${NIGHT}"/><path d="M82 148l6 5 4-5 4 5 4-5 4 5 4-5 6-5-4 12H86Z" fill="${NIGHT}"/>`,
  },
  bunny: {
    cfg: () => ({ outfitColor: '#f9a8d4', accentColor: '#f8fafc', pattern: 'plain' }),
    top: () => both(`<path d="M76 52C64 16 70 4 79 4C90 6 90 28 88 52Z" fill="#f8fafc" stroke="#e5e7eb" stroke-width="1.5"/><path d="M79 46C72 18 75 10 80 10C85 12 85 28 84 46Z" fill="#f9a8d4"/>`),
    over: () => `<path d="M96 108Q100 104 104 108Q100 113 96 108Z" fill="#f472b6"/>` + both(`<path d="M90 112L72 108M90 115L72 117" stroke="#64748b" stroke-width="1.2" stroke-linecap="round"/>`),
  },
  leprechaun: {
    cfg: () => ({ outfit: 'blazer', outfitColor: '#15803d', accentColor: '#f8fafc', pattern: 'plain' }),
    top: () => topHat('#15803d', NIGHT, `<rect x="91" y="40" width="18" height="13" rx="2" fill="none" stroke="#facc15" stroke-width="3"/><g transform="translate(140 24)">${[0, 120, 240].map((a) => `<circle cx="0" cy="-5" r="5" fill="#22c55e" transform="rotate(${a})"/>`).join('')}</g>`),
  },
  cupid: {
    cfg: () => ({ outfitColor: '#f472b6', accentColor: '#f8fafc', pattern: 'dots' }),
    top: () => `<path d="M58 66Q100 22 142 66" stroke="#ec4899" stroke-width="3.5" fill="none"/>` + both(`<path d="M76 40L70 18" stroke="#ec4899" stroke-width="2.5"/><path transform="translate(70 14) scale(0.65)" d="${HEART_D}" fill="#e11d48"/>`),
    bustBack: () => both(`<path d="M44 172C14 146 2 170 8 196H44Z" fill="#ffffff" stroke="#e5e7eb" stroke-width="1.5"/>`),
    fullBack: () => both(`<path d="M76 118C46 92 18 108 22 142C34 132 50 134 76 146Z" fill="#ffffff" stroke="#e5e7eb" stroke-width="1.5"/><path d="M74 126C54 112 38 116 34 128" stroke="#e5e7eb" stroke-width="1.5" fill="none"/>`),
  },
  fourthOfJuly: {
    cfg: () => ({ outfit: 'tshirt', outfitColor: '#dc2626', accentColor: '#f8fafc', pattern: 'stripes', bottoms: 'shorts', bottomColor: '#1e3a8a' }),
    top: () => topHat('#f8fafc', '#1d4ed8', `${[74, 90, 106, 122].map((x) => `<rect x="${x}" y="10" width="6" height="32" fill="#dc2626"/>`).join('')}${[78, 92, 106, 120].map((x) => `<text x="${x}" y="50" ${font} font-size="8" fill="#ffffff">★</text>`).join('')}`),
  },
  pilgrim: {
    cfg: () => ({ outfit: 'collar', outfitColor: '#1f2937', accentColor: '#f8fafc', pattern: 'plain' }),
    top: () => `<path d="M64 60L70 14H130L136 60Z" fill="#1f2937"/><rect x="46" y="55" width="108" height="10" rx="5" fill="#1f2937"/><rect x="68" y="42" width="64" height="9" fill="#78350f"/><rect x="92" y="40" width="16" height="13" rx="1.5" fill="none" stroke="#facc15" stroke-width="3"/>`,
  },
  newYear: {
    cfg: () => ({ outfit: 'blazer', outfitColor: NIGHT, accentColor: '#f8fafc', pattern: 'plain' }),
    top: () => topHat('#eab308', NIGHT, `<path d="M76 18l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1Z" fill="#fef9c3"/><path d="M118 30l2 4 4 .5-3 3 1 4-4-2-4 2 1-4-3-3 4-.5Z" fill="#fef9c3"/>`),
    bustBody: () => `<path d="M100 166l-6 6 6 6 6-6Z" fill="#eab308"/>`,
  },
};

// ---------- uniforms ----------
const GOLD = '#facc15', REFLECT = '#e5e7eb';
const star5 = (cx, cy, r, fill) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `<path d="M${pts.join('L')}Z" fill="${fill}" stroke="${shade(fill, -0.3)}" stroke-width="0.8"/>`;
};
const idBadge = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-8" y="-10" width="16" height="20" rx="2" fill="#f8fafc" stroke="#94a3b8"/><rect x="-5" y="-6" width="10" height="7" rx="1" fill="#cbd5e1"/><path d="M-5 4H5M-5 7H2" stroke="#94a3b8" stroke-width="1.2"/></g>`;
const pens = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M2 -8V2M7 -10V2M12 -7V2" stroke-width="2.5" stroke-linecap="round" stroke="#1d4ed8"/><path d="M7 -10V-6" stroke="#dc2626" stroke-width="2.5" stroke-linecap="round"/><path d="M12 -7V-4" stroke="#16a34a" stroke-width="2.5" stroke-linecap="round"/><rect x="0" y="0" width="14" height="13" rx="1.5" fill="#e0f2fe" stroke="#94a3b8"/></g>`;
const hardHat = (fill, brim) => `<path d="M50 70C48 30 74 16 100 16C126 16 152 30 150 70Z" fill="${fill}"/><path d="M100 17V66" stroke="${brim}" stroke-width="6"/><rect x="40" y="63" width="120" height="10" rx="5" fill="${brim}"/>`;
const chart = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="0" y="10" width="5" height="8" fill="#38bdf8"/><rect x="7" y="5" width="5" height="13" fill="#38bdf8"/><rect x="14" y="0" width="5" height="18" fill="#38bdf8"/><path d="M-1 11L8 4L15 -2L22 -7" stroke="${GOLD}" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
const bowTie = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0L-13 -8V8ZM0 0L13 -8V8Z" fill="#dc2626"/><circle r="3.5" fill="#b91c1c"/></g>`;

Object.assign(COSTUMES, {
  doctor: {
    cfg: () => ({ outfit: 'blazer', outfitColor: '#f8fafc', accentColor: '#93c5fd', pattern: 'plain', bottoms: 'chinos', bottomColor: '#334155', shoes: 'dress', shoeColor: NIGHT }),
    bustBody: () => `<path d="M86 150Q72 170 84 186Q92 194 100 188M114 150Q126 168 120 180" stroke="#334155" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="120" cy="184" r="5.5" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>` + pens(128, 182),
    fullBody: (c, w, hw) => both(`<path d="M${100 - hw - 3} ${WAIST_Y - 1}L${100 - hw - 7} ${WAIST_Y + 44}H99V${WAIST_Y - 1}Z" fill="#f8fafc" stroke="#e2e8f0"/>`)
      + `<path d="M91 ${TOP_Y + 2}Q84 ${TOP_Y + 22} 92 ${TOP_Y + 32}Q97 ${TOP_Y + 36} 100 ${TOP_Y + 32}M109 ${TOP_Y + 2}Q116 ${TOP_Y + 18} 112 ${TOP_Y + 26}" stroke="#334155" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="112" cy="${TOP_Y + 29}" r="3.8" fill="#cbd5e1" stroke="#334155" stroke-width="1.6"/>` + pens(100 + w * 0.35, TOP_Y + 30, 0.7),
  },
  nurse: {
    cfg: () => ({ outfit: 'tshirt', outfitColor: '#0891b2', accentColor: '#0891b2', pattern: 'plain', bottoms: 'chinos', bottomColor: '#0891b2', shoes: 'sneakers', shoeColor: '#f8fafc' }),
    top: () => `<path d="M53 68C51 30 76 18 100 18C124 18 149 30 147 68C132 60 116 57 100 57C84 57 68 60 53 68Z" fill="#0891b2"/><path d="M53 68C68 60 84 57 100 57C116 57 132 60 147 68" stroke="#0e7490" stroke-width="3" fill="none"/>${[[76, 34], [100, 28], [124, 34], [88, 46], [112, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#a5f3fc"/>`).join('')}`,
    bustBody: () => `<path d="M85 148L100 174L115 148Z" fill="#0e7490"/><path d="M84 147L100 174L116 147" stroke="#0e7490" stroke-width="3" fill="none"/><path d="M58 176H78V196H58Z" fill="none" stroke="#0e7490" stroke-width="2"/>` + idBadge(132, 184),
    fullBody: (c, w) => `<path d="M89 ${TOP_Y - 1}L100 ${TOP_Y + 18}L111 ${TOP_Y - 1}" stroke="#0e7490" stroke-width="2.5" fill="none"/><path d="M${100 - w * 0.62} ${TOP_Y + 24}h13v13h-13Z" fill="none" stroke="#0e7490" stroke-width="1.6"/>` + idBadge(100 + w * 0.45, TOP_Y + 32, 0.7),
  },
  police: {
    cfg: () => ({ outfit: 'collar', outfitColor: '#1e3a8a', accentColor: '#1e3a8a', pattern: 'plain', bottoms: 'chinos', bottomColor: '#172554', shoes: 'dress', shoeColor: NIGHT }),
    top: () => `<path d="M42 42Q100 14 158 42L148 64H52Z" fill="#1e3a8a"/><rect x="52" y="56" width="96" height="11" fill="${NIGHT}"/><path d="M58 66Q100 78 142 66L138 76Q100 88 62 76Z" fill="${NIGHT}"/>` + star5(100, 44, 9, GOLD),
    bustBody: () => `<path d="M97 168H103L106 194L100 200L94 194Z" fill="${NIGHT}"/>` + star5(68, 180, 8, GOLD) + both(`<path d="M38 172L56 160" stroke="${NIGHT}" stroke-width="5" stroke-linecap="round"/>`) + `<rect x="126" y="168" width="10" height="16" rx="2" fill="${NIGHT}"/><path d="M131 168V160" stroke="${NIGHT}" stroke-width="2"/>`,
    fullBody: (c, w, hw) => `<path d="M98.5 ${TOP_Y + 12}H101.5L103 ${TOP_Y + 52}L100 ${TOP_Y + 56}L97 ${TOP_Y + 52}Z" fill="${NIGHT}"/>` + star5(100 - w * 0.5, TOP_Y + 22, 5.5, GOLD) + belt(w, hw),
  },
  firefighter: {
    cfg: () => ({ outfit: 'longsleeve', outfitColor: '#b08d57', accentColor: '#b08d57', pattern: 'plain', bottoms: 'chinos', bottomColor: '#b08d57', shoes: 'boots', shoeColor: NIGHT }),
    top: () => `<path d="M50 70C48 30 74 16 100 16C126 16 152 30 150 70Z" fill="#dc2626"/><path d="M100 17V60" stroke="#b91c1c" stroke-width="7"/><path d="M34 72Q100 56 166 72L162 82Q100 68 38 82Z" fill="#b91c1c"/><path d="M86 26H114L116 50L100 60L84 50Z" fill="${GOLD}" stroke="#a16207" stroke-width="1.5"/><text x="100" y="47" text-anchor="middle" ${font} font-weight="900" font-size="15" fill="#b91c1c">1</text>`,
    bustBody: () => `<path d="M32 184H168" stroke="${GOLD}" stroke-width="9"/><path d="M32 184H168" stroke="${REFLECT}" stroke-width="3"/><path d="M100 152V200" stroke="#8a6d3f" stroke-width="3"/>${[160, 174, 192].map((y) => `<rect x="103" y="${y}" width="7" height="3" rx="1" fill="#57534e"/>`).join('')}`,
    fullBody: (c, w, hw) => `<path d="M${100 - hw - 2} ${WAIST_Y - 26}H${100 + hw + 2}" stroke="${GOLD}" stroke-width="7"/><path d="M${100 - hw - 2} ${WAIST_Y - 26}H${100 + hw + 2}" stroke="${REFLECT}" stroke-width="2.4"/><path d="M100 ${TOP_Y + 8}V${WAIST_Y}" stroke="#8a6d3f" stroke-width="2"/>`,
    fullLegs: (c, hw) => both(`<rect x="${100 - hw - 1}" y="${ANKLE_Y - 36}" width="${hw - 1}" height="6" fill="${GOLD}"/><rect x="${100 - hw - 1}" y="${ANKLE_Y - 34}" width="${hw - 1}" height="2" fill="${REFLECT}"/>`),
  },
  swat: {
    cfg: () => ({ outfit: 'longsleeve', outfitColor: '#1f2937', accentColor: '#1f2937', pattern: 'plain', bottoms: 'chinos', bottomColor: '#1f2937', shoes: 'boots', shoeColor: NIGHT }),
    top: () => `<path d="M46 78C42 30 72 12 100 12C128 12 158 30 154 78Q140 66 100 64Q60 66 46 78Z" fill="#111827"/><rect x="64" y="38" width="72" height="16" rx="8" fill="#374151"/>` + both(`<ellipse cx="82" cy="46" rx="10" ry="5" fill="#0ea5e9" opacity="0.55"/>`),
    bustBody: () => `<path d="M48 200C50 176 64 162 82 158H118C136 162 150 176 152 200Z" fill="#111827"/><text x="100" y="186" text-anchor="middle" ${font} font-weight="900" font-size="15" letter-spacing="1" fill="#f8fafc">SWAT</text>` + both(`<rect x="58" y="190" width="14" height="10" rx="2" fill="#374151"/>`),
    fullBody: (c, w, hw) => `<path d="M${100 - w + 5} ${TOP_Y + 4}H${100 + w - 5}L${100 + hw + 4} ${WAIST_Y - 10}H${100 - hw - 4}Z" fill="#111827"/><text x="100" y="${TOP_Y + 36}" text-anchor="middle" ${font} font-weight="900" font-size="${Math.min(13, w * 0.38).toFixed(1)}" fill="#f8fafc">SWAT</text>` + both(`<rect x="${100 - hw - 1}" y="${WAIST_Y - 26}" width="${hw * 0.55}" height="12" rx="2" fill="#374151"/>`) + belt(w, hw),
  },
  shopkeeper: {
    cfg: () => ({ outfit: 'collar', outfitColor: '#b91c1c', accentColor: '#1f2937', pattern: 'plaid', bottoms: 'chinos', bottomColor: '#78350f', shoes: 'dress', shoeColor: '#3f2a1d' }),
    bustBody: () => both(`<path d="M76 168L88 150" stroke="#15803d" stroke-width="5" stroke-linecap="round"/>`) + `<path d="M72 166H128V200H72Z" fill="#15803d"/><path d="M84 182H116V200" stroke="#166534" stroke-width="2" fill="none"/><rect x="106" y="171" width="18" height="8" rx="2" fill="#fef9c3"/><path d="M109 175H121" stroke="#a16207" stroke-width="1.2"/>`,
    fullBody: (c, w, hw) => both(`<path d="M${100 - hw + 4} ${TOP_Y + 24}L92 ${TOP_Y}" stroke="#15803d" stroke-width="3.5" stroke-linecap="round"/>`)
      + `<path d="M${100 - hw + 2} ${TOP_Y + 22}H${100 + hw - 2}V${WAIST_Y - 8}L${100 + hw + 6} ${WAIST_Y + 54}H${100 - hw - 6}L${100 - hw + 2} ${WAIST_Y - 8}Z" fill="#15803d"/><path d="M${100 - hw - 2} ${WAIST_Y - 8}H${100 + hw + 2}" stroke="#166534" stroke-width="3"/><path d="M${100 - hw / 2} ${WAIST_Y + 10}h${hw}v14h-${hw}Z" fill="none" stroke="#166534" stroke-width="1.6"/><rect x="${100 + hw * 0.1}" y="${TOP_Y + 28}" width="${hw * 0.7}" height="6" rx="1.5" fill="#fef9c3"/>`,
  },
  coalMiner: {
    cfg: () => ({ outfit: 'longsleeve', outfitColor: '#57534e', accentColor: '#57534e', pattern: 'plain', bottoms: 'jeans', bottomColor: '#1e3a8a', shoes: 'boots', shoeColor: '#3f2a1d' }),
    top: () => hardHat('#facc15', '#eab308') + `<rect x="86" y="38" width="28" height="18" rx="5" fill="#374151"/><circle cx="100" cy="47" r="6.5" fill="#fef9c3"/><circle cx="100" cy="47" r="10" fill="#fef9c3" opacity="0.3"/>`,
    paint: () => `<ellipse cx="76" cy="118" rx="9" ry="3.5" fill="#1c1917" opacity="0.22"/><ellipse cx="128" cy="76" rx="7" ry="3" fill="#1c1917" opacity="0.2"/><ellipse cx="116" cy="132" rx="5" ry="2.5" fill="#1c1917" opacity="0.18"/>`,
    bustBody: () => both(`<path d="M78 170L84 150" stroke="#1e3a8a" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="170" r="2.5" fill="${GOLD}"/>`) + `<path d="M76 170H124V200H76Z" fill="#1e3a8a"/><path d="M90 178H110V190H90Z" fill="none" stroke="#1e40af" stroke-width="1.6"/><circle cx="58" cy="186" r="5" fill="#1c1917" opacity="0.25"/>`,
    fullBody: (c, w, hw) => both(`<path d="M${100 - hw + 4} ${TOP_Y + 30}L${100 - w + 10} ${TOP_Y}" stroke="#1e3a8a" stroke-width="3.5" stroke-linecap="round"/>`) + `<path d="M${100 - hw + 2} ${TOP_Y + 28}H${100 + hw - 2}V${WAIST_Y}H${100 - hw + 2}Z" fill="#1e3a8a"/><path d="M93 ${TOP_Y + 36}h14v10h-14Z" fill="none" stroke="#1e40af" stroke-width="1.4"/>`,
  },
  dataScientist: {
    cfg: (c) => ({ outfit: 'hoodie', outfitColor: '#334155', accentColor: '#334155', pattern: 'plain', glasses: c.glasses === 'none' ? 'square' : c.glasses, bottoms: 'jeans', shoes: 'sneakers' }),
    bustBody: () => chart(124, 174, 0.9) + both(`<path d="M86 150L96 180" stroke="#6366f1" stroke-width="2.5"/>`) + idBadge(100, 190, 0.9),
    fullBody: (c, w) => chart(100 + w * 0.2, TOP_Y + 46, 0.6) + both(`<path d="M91 ${TOP_Y}L98 ${TOP_Y + 26}" stroke="#6366f1" stroke-width="1.8"/>`) + idBadge(100, TOP_Y + 32, 0.6),
  },
  nerd: {
    cfg: () => ({ outfit: 'collar', outfitColor: '#93c5fd', accentColor: '#f8fafc', pattern: 'plain', glasses: 'square', bottoms: 'chinos', bottomColor: '#c2a36b', shoes: 'dress', shoeColor: '#78350f' }),
    top: () => `<rect x="95" y="84" width="10" height="12" rx="1.5" fill="#f8fafc" stroke="#cbd5e1"/><path d="M96 88H104M96 92H104" stroke="#cbd5e1" stroke-width="0.8"/>`,
    bustBody: () => bowTie(100, 168) + pens(122, 180),
    fullBody: (c, w, hw) => both(`<path d="M${100 - w + 9} ${TOP_Y + 1}L${100 - hw + 5} ${WAIST_Y}" stroke="#dc2626" stroke-width="3"/>`) + bowTie(100, TOP_Y + 8, 0.55) + pens(100 + w * 0.2, TOP_Y + 26, 0.6),
  },
  chef: {
    cfg: () => ({ outfit: 'longsleeve', outfitColor: '#f8fafc', accentColor: '#f8fafc', pattern: 'plain', bottoms: 'chinos', bottomColor: '#334155', shoes: 'dress', shoeColor: NIGHT }),
    top: () => `<path d="M60 58C44 48 48 22 68 24C70 8 92 4 100 16C108 4 130 8 132 24C152 22 156 48 140 58Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/><rect x="58" y="50" width="84" height="18" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/><path d="M78 30V50M100 24V50M122 30V50" stroke="#e2e8f0" stroke-width="1.5"/>`,
    bustBody: () => `<path d="M86 150Q100 166 114 150L110 162Q100 170 90 162Z" fill="#dc2626"/><path d="M100 164L92 200M100 164L108 200" stroke="#e2e8f0" stroke-width="1.5"/>` + [174, 186, 198].map((y) => `<circle cx="88" cy="${y}" r="2.2" fill="#94a3b8"/><circle cx="112" cy="${y}" r="2.2" fill="#94a3b8"/>`).join(''),
    fullBody: (c, w) => `<path d="M90 ${TOP_Y}Q100 ${TOP_Y + 10} 110 ${TOP_Y}L107 ${TOP_Y + 8}Q100 ${TOP_Y + 13} 93 ${TOP_Y + 8}Z" fill="#dc2626"/>` + [22, 38, 54, 70].map((o) => `<circle cx="${100 - w * 0.25}" cy="${TOP_Y + o}" r="1.6" fill="#94a3b8"/><circle cx="${100 + w * 0.25}" cy="${TOP_Y + o}" r="1.6" fill="#94a3b8"/>`).join(''),
  },
  pilot: {
    cfg: () => ({ outfit: 'blazer', outfitColor: '#1e293b', accentColor: '#f8fafc', pattern: 'plain', bottoms: 'chinos', bottomColor: '#1e293b', shoes: 'dress', shoeColor: NIGHT }),
    top: () => `<path d="M42 42Q100 14 158 42L148 64H52Z" fill="#1e293b"/><rect x="52" y="56" width="96" height="11" fill="${NIGHT}"/><path d="M60 61H140" stroke="${GOLD}" stroke-width="2"/><path d="M58 66Q100 78 142 66L138 76Q100 88 62 76Z" fill="${NIGHT}"/><path d="M66 72Q100 82 134 72" stroke="${GOLD}" stroke-width="1.6" fill="none"/>`
      + `<g transform="translate(100 42)"><path d="M0 0L-20 -5L-17 0L-20 5ZM0 0L20 -5L17 0L20 5Z" fill="${GOLD}"/><circle r="5" fill="${GOLD}"/></g>`,
    bustBody: () => `<path d="M97 166H103L105 194L100 200L95 194Z" fill="${NIGHT}"/>`
      + both(`<g transform="rotate(-26 52 168)"><rect x="38" y="163" width="28" height="9" rx="2" fill="${NIGHT}"/><path d="M48 163V172M54 163V172M60 163V172" stroke="${GOLD}" stroke-width="1.8"/></g>`)
      + `<g transform="translate(130 176)"><path d="M0 0L-12 -3L-10 0L-12 3ZM0 0L12 -3L10 0L12 3Z" fill="${GOLD}"/><circle r="3" fill="${GOLD}"/></g>`,
    fullBody: (c, w) => `<path d="M98.5 ${TOP_Y + 6}H101.5L103 ${TOP_Y + 44}L100 ${TOP_Y + 48}L97 ${TOP_Y + 44}Z" fill="${NIGHT}"/>`
      + both(`<rect x="${100 - w + 2}" y="${TOP_Y - 1}" width="${w * 0.45}" height="5" rx="1.5" fill="${NIGHT}"/><path d="M${100 - w + 6} ${TOP_Y - 1}v5M${100 - w + 10} ${TOP_Y - 1}v5" stroke="${GOLD}" stroke-width="1.4"/>`)
      + `<g transform="translate(${100 + w * 0.5} ${TOP_Y + 18}) scale(0.65)"><path d="M0 0L-12 -3L-10 0L-12 3ZM0 0L12 -3L10 0L12 3Z" fill="${GOLD}"/><circle r="3" fill="${GOLD}"/></g>`,
  },
  astronaut: {
    cfg: () => ({ outfit: 'longsleeve', outfitColor: '#f1f5f9', accentColor: '#f1f5f9', pattern: 'plain', bottoms: 'joggers', bottomColor: '#f1f5f9', shoes: 'boots', shoeColor: '#cbd5e1' }),
    // A glass bubble helmet over the whole head, so the face still shows.
    top: () => `<circle cx="100" cy="94" r="76" fill="#bae6fd" fill-opacity="0.18" stroke="#cbd5e1" stroke-width="5"/><path d="M52 60Q62 34 90 24" stroke="#ffffff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.75"/><circle cx="132" cy="40" r="4" fill="#ffffff" opacity="0.7"/>`,
    bustBack: () => both(`<rect x="22" y="150" width="30" height="50" rx="6" fill="#94a3b8"/>`),
    fullBack: (c, w) => `<rect x="${100 - w - 6}" y="${TOP_Y + 2}" width="${2 * w + 12}" height="70" rx="8" fill="#94a3b8"/>`,
    bustBody: () => `<path d="M60 162Q100 176 140 162" stroke="#94a3b8" stroke-width="7" fill="none"/><rect x="84" y="178" width="32" height="20" rx="3" fill="#cbd5e1" stroke="#94a3b8"/><circle cx="92" cy="188" r="3" fill="#ef4444"/><circle cx="100" cy="188" r="3" fill="#22c55e"/><circle cx="108" cy="188" r="3" fill="#3b82f6"/>`
      + `<circle cx="58" cy="184" r="9" fill="#1d4ed8"/>` + star5(58, 184, 5, '#f8fafc'),
    fullBody: (c, w, hw) => `<path d="M${100 - w + 4} ${TOP_Y + 4}Q100 ${TOP_Y + 14} ${100 + w - 4} ${TOP_Y + 4}" stroke="#94a3b8" stroke-width="4" fill="none"/><rect x="92" y="${TOP_Y + 26}" width="16" height="12" rx="2" fill="#cbd5e1" stroke="#94a3b8" stroke-width="0.8"/><circle cx="96" cy="${TOP_Y + 32}" r="1.6" fill="#ef4444"/><circle cx="100" cy="${TOP_Y + 32}" r="1.6" fill="#22c55e"/><circle cx="104" cy="${TOP_Y + 32}" r="1.6" fill="#3b82f6"/>`
      + `<circle cx="${100 - w * 0.55}" cy="${TOP_Y + 22}" r="5" fill="#1d4ed8"/>` + star5(100 - w * 0.55, TOP_Y + 22, 3, '#f8fafc') + `<path d="M${100 - hw - 3} ${WAIST_Y - 4}H${100 + hw + 3}" stroke="#94a3b8" stroke-width="6"/>`,
    fullLegs: (c, hw) => both(`<path d="M${100 - hw} 262H99" stroke="#cbd5e1" stroke-width="5"/>`),
  },
  construction: {
    cfg: () => ({ outfit: 'tshirt', outfitColor: '#475569', accentColor: '#475569', pattern: 'plain', bottoms: 'jeans', bottomColor: '#1e3a8a', shoes: 'boots', shoeColor: '#92400e' }),
    top: () => hardHat('#f97316', '#ea580c'),
    bustBody: () => both(`<path d="M50 200C52 178 64 164 80 157L94 200Z" fill="#f97316"/><path d="M52 188H90" stroke="${REFLECT}" stroke-width="5"/><path d="M70 160L72 200" stroke="${REFLECT}" stroke-width="5"/>`),
    fullBody: (c, w, hw) => both(`<path d="M${100 - w + 5} ${TOP_Y + 1}L95 ${TOP_Y + 18}V${WAIST_Y - 4}H${100 - hw - 3}Z" fill="#f97316"/><path d="M${100 - hw - 2} ${WAIST_Y - 22}H95" stroke="${REFLECT}" stroke-width="4"/><path d="M${100 - w * 0.55} ${TOP_Y + 4}V${WAIST_Y - 4}" stroke="${REFLECT}" stroke-width="3.5"/>`),
  },
  mechanic: {
    cfg: () => ({ outfit: 'collar', outfitColor: '#1e40af', accentColor: '#1e40af', pattern: 'plain', bottoms: 'chinos', bottomColor: '#1e40af', shoes: 'boots', shoeColor: NIGHT }),
    paint: () => `<ellipse cx="124" cy="118" rx="8" ry="3" fill="#1c1917" opacity="0.22" transform="rotate(-15 124 118)"/>`,
    bustBody: () => `<ellipse cx="66" cy="182" rx="13" ry="7" fill="#f8fafc" stroke="#dc2626" stroke-width="1.6"/><path d="M58 182H74" stroke="#94a3b8" stroke-width="1.6"/><path d="M118 178H140V198H118Z" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="1.5"/>`
      + `<g transform="translate(126 176) rotate(12)"><rect x="-2" y="-6" width="4.5" height="16" fill="#94a3b8"/><path d="M-6 -12A6 6 0 1 0 6 -12L3 -12V-7H-3V-12Z" fill="#94a3b8"/></g>`,
    fullBody: (c, w, hw) => `<ellipse cx="${100 - w * 0.5}" cy="${TOP_Y + 22}" rx="7" ry="4" fill="#f8fafc" stroke="#dc2626" stroke-width="1"/>` + belt(w, hw)
      + `<g transform="translate(${100 + hw * 0.6} ${WAIST_Y + 22}) rotate(10) scale(0.8)"><rect x="-2" y="-6" width="4.5" height="16" fill="#94a3b8"/><path d="M-6 -12A6 6 0 1 0 6 -12L3 -12V-7H-3V-12Z" fill="#94a3b8"/></g>`,
  },
  judge: {
    cfg: () => ({ outfit: 'longsleeve', outfitColor: NIGHT, accentColor: NIGHT, pattern: 'plain', bottoms: 'chinos', bottomColor: '#1f2937', shoes: 'dress', shoeColor: NIGHT }),
    bustBody: () => `<path d="M86 149L100 184L114 149Z" fill="#f8fafc"/><path d="M93 156L100 176L107 156" stroke="#cbd5e1" stroke-width="1.4" fill="none"/>` + both(`<path d="M76 158Q86 180 84 200M58 172Q64 186 62 200" stroke="#1f2937" stroke-width="2.5" fill="none"/>`),
    // The robe falls past the knees, over the trousers.
    fullBody: (c, w, hw) => `<path d="M${100 - w} ${TOP_Y + 14}Q${100 - w} ${TOP_Y} ${100 - w + 12} ${TOP_Y}H${100 + w - 12}Q${100 + w} ${TOP_Y} ${100 + w} ${TOP_Y + 14}L${100 + hw + 16} 292H${100 - hw - 16}Z" fill="${NIGHT}"/>`
      + both(`<path d="M${100 - hw * 0.4} ${TOP_Y + 30}L${100 - hw * 0.6 - 4} 290M${100 - hw - 2} ${WAIST_Y}L${100 - hw - 12} 290" stroke="#1f2937" stroke-width="2" fill="none"/>`)
      + `<path d="M93 ${TOP_Y}L100 ${TOP_Y + 18}L107 ${TOP_Y}Z" fill="#f8fafc"/>`,
  },
});

function lookFor(cfg, opts) {
  const filter = OPTIONS.filter.includes(opts.filter) ? opts.filter : cfg.filter;
  const costume = OPTIONS.costume.includes(opts.costume) ? opts.costume : cfg.costume;
  const F = FILTERS[filter] || {}, C = COSTUMES[costume] || {};
  let c = { ...cfg };
  if (F.cfg) c = { ...c, ...F.cfg(c) };
  if (C.cfg) c = { ...c, ...C.cfg(c) };
  // Skin-affecting filters keep their colouring even when a costume changes the clothes.
  if (F.cfg && C.cfg) c = { ...c, ...Object.fromEntries(Object.entries(F.cfg(cfg)).filter(([k]) => ['skin', 'eyeColor', 'hairStyle', 'facialHair', 'glasses'].includes(k))) };
  if (C.top) c.headwear = 'none';
  const layer = (name, ...args) => (F[name] ? F[name](c, ...args) : '') + (C[name] ? C[name](c, ...args) : '');
  return { cfg: c, layer, filter, costume };
}

/** All the face/head layers, in the 200x200 head frame. */
function headLayers(cfg, expr, look, blink = false) {
  const skinShadow = shade(cfg.skin, -0.12);
  const fh = facialHair(cfg.facialHair, cfg.hairColor);
  const blush = ['happy', 'laugh', 'love', 'wink', 'kiss', 'proud', 'starstruck', 'silly'].includes(expr) && look.filter === 'none';
  const warmSkin = look.filter === 'none' || look.filter === 'vampire';
  const wrapped = cfg.headwear === 'hijab'; // covers hair, ears and earrings
  const hairStyle = wrapped ? 'covered' : cfg.hairStyle;
  const litHair = (svg, crown) => (!svg || hairStyle === 'bald' ? (svg || '') : formLight(svg, cfg.hairColor, crown));
  return {
    back: look.layer('back') + (wrapped ? '' : litHair(hairBack(hairStyle, cfg.hairColor), true)),
    front: [
      `<path d="M86 124H114V152Q100 160 86 152Z" fill="${skinShadow}"/>`,
      cfg.outfit === 'turtleneck' ? `<path d="M83 128H117V154Q100 163 83 154Z" fill="${cfg.outfitColor}"/><path d="M83 134H117M83 140H117M83 146H117" stroke="${shade(cfg.outfitColor, -0.2)}" stroke-width="1.5"/>` : '',
      wrapped ? '' : both(`<ellipse cx="56" cy="99" rx="8" ry="12" fill="${cfg.skin}"/><path d="M55 93Q50 99 55 106" stroke="${skinShadow}" stroke-width="2" fill="none"/>`),
      look.layer('ears'),
      faceShape(cfg.faceShape, cfg.skin, warmSkin),
      cfg.freckles === 'yes' ? both([[72, 106], [77, 109], [70, 111], [76, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="${shade(cfg.skin, -0.35)}"/>`).join('')) : '',
      blush ? both(`<ellipse cx="72" cy="110" rx="7" ry="4" fill="#f472b6" opacity="0.3"/>`) : '',
      look.layer('paint'),
      fh.under,
      eyes(cfg, blink ? '_blink' : expr),
      brows(cfg.brows, shade(cfg.hairColor, -0.1), expr),
      nose(cfg.nose, cfg.skin),
      piercing(cfg.piercing),
      mouth(expr, cfg.skin),
      fh.over,
      faceMask(cfg.mask, cfg),
      look.layer('over'),
      expressionExtras(expr),
      wrapped ? '' : litHair(hairFront(hairStyle, cfg.hairColor), !HAIR_CROWN_SKIP.has(hairStyle)),
      wrapped ? '' : earrings(cfg.earrings),
      wrapped ? '' : hearingAid(cfg.hearingAid),
      glasses(cfg.glasses),
      headwear(cfg.headwear, cfg.outfitColor),
      look.layer('top'),
    ].join(''),
  };
}

const HELD = ['coffee', 'laptop', 'ooo'];
function defaultPose(propName) {
  return { coffee: 'hold', laptop: 'hold', ooo: 'wave', wave: 'wave', thumbsup: 'thumbsup' }[propName] || 'stand';
}

// ---------- mobility aids (full body) ----------
const KNEE_Y = WAIST_Y + 26, SEAT_SHIN_END = 304, SEAT_SHOE_DY = -14;
function wheelchair(part, w, hw) {
  const frame = '#1f2937', rim = '#94a3b8';
  const wx = hw + 24;
  if (part === 'back') {
    return both(`<path d="M${100 - w - 4} 104V206" stroke="${frame}" stroke-width="4" stroke-linecap="round"/><rect x="${100 - w - 7}" y="98" width="7" height="12" rx="3" fill="#374151"/>`)
      + `<rect x="${100 - w}" y="116" width="${2 * w}" height="84" rx="6" fill="#374151"/>`
      + both(`<ellipse cx="${100 - wx}" cy="262" rx="10" ry="58" fill="none" stroke="${frame}" stroke-width="6"/><ellipse cx="${100 - wx}" cy="262" rx="6" ry="50" fill="none" stroke="${rim}" stroke-width="2"/><circle cx="${100 - wx}" cy="262" r="3.5" fill="${rim}"/>`)
      + `<rect x="${100 - hw - 12}" y="${WAIST_Y - 4}" width="${2 * hw + 24}" height="${KNEE_Y - WAIST_Y + 8}" rx="6" fill="#374151"/>`;
  }
  return both(`<rect x="${100 - wx - 2}" y="${WAIST_Y - 4}" width="${wx - hw - 4}" height="6" rx="3" fill="${frame}"/><path d="M${100 - hw - 9} ${KNEE_Y + 4}L${100 - hw - 6} 314" stroke="${frame}" stroke-width="3"/><circle cx="${100 - hw - 10}" cy="322" r="4.5" fill="${frame}"/>`)
    + `<rect x="${100 - hw - 10}" y="314" width="${2 * hw + 20}" height="5" rx="2" fill="${frame}"/>`;
}

/** Legs for someone sitting, seen from the front: a foreshortened lap, knees, then shins. */
function seatedBottoms(cfg, hw) {
  const { bottoms, bottomColor: c, skin } = cfg;
  const L0 = 100 - hw, R0 = 100 + hw;
  const dress = cfg.outfit === 'dress';
  const skirtLike = ['skirt', 'kilt', 'maxiSkirt'].includes(bottoms);
  const bareShins = dress || ['shorts', 'skirt', 'kilt'].includes(bottoms);
  const shin = bareShins ? skin : c;
  const knee = bottoms === 'shorts' && !dress ? skin : shade(dress ? skin : c, -0.08);
  let s = both(`<rect x="${L0 + 1}" y="${KNEE_Y}" width="${hw - 4}" height="${SEAT_SHIN_END - KNEE_Y}" rx="6" fill="${shin}"/>`);
  if (bottoms === 'joggers' && !dress) s += both(`<rect x="${L0}" y="${SEAT_SHIN_END - 12}" width="${hw - 2}" height="12" rx="3" fill="${shade(c, -0.25)}"/>`);
  if (!dress) {
    const flare = skirtLike ? 12 : 7;
    s += `<path d="M${L0 - 3} ${WAIST_Y - 8}H${R0 + 3}L${R0 + flare} ${KNEE_Y + (skirtLike ? 6 : 0)}Q100 ${KNEE_Y + 8} ${L0 - flare} ${KNEE_Y + (skirtLike ? 6 : 0)}Z" fill="${c}"/>`;
  }
  if (!skirtLike || dress) s += both(`<ellipse cx="${100 - hw / 2 - 1}" cy="${KNEE_Y}" rx="${hw / 2 + 2}" ry="7" fill="${knee}"/>`);
  return s;
}

function cane(a) {
  const [hx, hy] = a.handL || [60, 190];
  const low = hy > 160;
  const x = low ? hx : 52, y = low ? hy : 196;
  return `<path d="M${(x - 9).toFixed(1)} ${(y + 6).toFixed(1)}Q${(x - 9).toFixed(1)} ${(y - 6).toFixed(1)} ${x.toFixed(1)} ${(y - 4).toFixed(1)}L${(x - 2).toFixed(1)} 330" stroke="#7c4a1e" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="${(x - 5).toFixed(1)}" y="328" width="6" height="4" rx="1" fill="#1f2937"/>`;
}

function renderFull(cfg, expr, propName, poseOpt, head, look, logo, waveT) {
  const pose = POSES.includes(poseOpt) ? poseOpt : defaultPose(propName);
  const [w, hw] = BODY_W[cfg.bodyShape] || BODY_W.average;
  const a = arms(cfg, pose, w, waveT);
  const chair = cfg.mobilityAid === 'wheelchair';
  let ambient = '';
  if (propName === 'fire') ambient = `<g transform="translate(0 136)">${prop('fire', cfg.skin)}</g>`;
  else if (!HELD.includes(propName) && propName !== 'wave' && propName !== 'thumbsup') ambient = `<g transform="${HEAD_TF}">${prop(propName, cfg.skin, logo)}</g>`;
  return [
    `<ellipse cx="100" cy="330" rx="${chair ? 70 : 50}" ry="5" fill="#000000" opacity="0.12"/>`,
    chair ? wheelchair('back', w, hw) : '',
    `<g transform="${HEAD_TF}">${head.back}</g>`,
    look.layer('fullBack', w, hw),
    chair ? seatedBottoms(cfg, hw) : fullBottoms(cfg, hw),
    chair ? '' : look.layer('fullLegs', hw),
    chair ? `<g transform="translate(0 ${SEAT_SHOE_DY})">${fullShoes(cfg, hw)}</g>` : fullShoes(cfg, hw),
    chair ? wheelchair('front', w, hw) : '',
    fullTop(cfg, w, hw),
    look.layer('fullBody', w, hw),
    // Soft shading on the far side of the torso gives the figure some depth.
    ['tank', 'dress'].includes(cfg.outfit) ? '' : `<path d="M${(100 + w * 0.45).toFixed(1)} ${TOP_Y + 1}H${100 + w - 10}Q${100 + w} ${TOP_Y + 2} ${100 + w} ${TOP_Y + 16}L${100 + hw + 3} ${WAIST_Y}H${(100 + hw * 0.45).toFixed(1)}Z" fill="#000000" opacity="0.07"/>`,
    a.arms,
    `<g transform="${HEAD_TF}">${head.front}</g>`,
    HELD.includes(propName) ? heldProp(propName, a) : '',
    cfg.mobilityAid === 'cane' ? cane(a) : '',
    a.hands,
    ambient,
  ].join('');
}

// ---------- captions ----------
const CAPTION_BAND = { s: 30, m: 36, l: 46 };
const CAPTION_FONT = { s: 15, m: 21, l: 27 };
const FONT = 'LikenessCaption,system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
/** The bundled caption font (Inter, OFL). Exports embed it so text looks the same everywhere. */
export const FONT_NAME = 'LikenessCaption';
function contrastInk(hex) {
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.6 ? '#0f172a' : '#ffffff';
}

/** Normalise caption options. Returns null when there is no caption. */
export function captionSpec(opts = {}) {
  const text = typeof opts.caption === 'string' ? opts.caption.replace(/[\u0000-\u001f]/g, '').trim().slice(0, 40) : '';
  if (!text) return null;
  const size = CAPTION_SIZES.includes(opts.captionSize) ? opts.captionSize : 'm';
  return {
    text, size, band: CAPTION_BAND[size],
    pos: CAPTION_POSITIONS.includes(opts.captionPos) ? opts.captionPos : 'bottom',
    style: CAPTION_STYLES.includes(opts.captionStyle) ? opts.captionStyle : 'outline',
    color: typeof opts.captionColor === 'string' && HEX.test(opts.captionColor) ? opts.captionColor.toLowerCase() : null,
  };
}

function captionSvg(cap, W, y0, k = 1) {
  let fs = Math.round(CAPTION_FONT[cap.size] * k);
  if (cap.text.length > 16) fs = Math.round(fs * 0.82);
  const maxW = W - (cap.style === 'bubble' ? 34 : 16);
  const fit = cap.text.length * fs * 0.6 > maxW ? ` textLength="${maxW}" lengthAdjust="spacingAndGlyphs"` : '';
  const ty = (y0 + cap.band / 2 + fs * 0.36).toFixed(1);
  const text = (fill, extra = '') => `<text x="${W / 2}" y="${ty}" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="${fs}" fill="${fill}"${extra}${fit} letter-spacing="0.5">${escapeXml(cap.text)}</text>`;
  if (cap.style === 'banner') {
    const bg = cap.color || '#1e293b';
    return `<rect x="4" y="${y0 + 2}" width="${W - 8}" height="${cap.band - 4}" rx="8" fill="${bg}"/>` + text(contrastInk(bg));
  }
  if (cap.style === 'bubble') {
    const bg = cap.color || '#ffffff';
    const tx = W * 0.62, tl = 9 * Math.max(1, cap.band / 36);
    const top = cap.pos === 'top';
    const tail = top
      ? `M${tx - tl} ${y0 + cap.band - 4}L${tx} ${y0 + cap.band + tl}L${tx + tl} ${y0 + cap.band - 4}Z`
      : `M${tx - tl} ${y0 + 4}L${tx} ${y0 - tl}L${tx + tl} ${y0 + 4}Z`;
    return `<path d="${tail}" fill="${bg}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
      + `<rect x="8" y="${y0 + 3}" width="${W - 16}" height="${cap.band - 6}" rx="${(cap.band - 6) / 2}" fill="${bg}" stroke="${INK}" stroke-width="2"/>`
      + `<path d="${tail.replace(/Z$/, '')}" fill="${bg}" stroke="none"/>` + text(contrastInk(bg));
  }
  return text(cap.color || '#ffffff', ` stroke="#1e293b" stroke-width="${fs > 20 ? 4 : 3.5}" stroke-linejoin="round" paint-order="stroke"`);
}

// ---------- animation ----------
const CONFETTI = [[18, 0.05, '#f43f5e'], [44, 0.6, '#22c55e'], [70, 0.32, '#3b82f6'], [96, 0.85, '#facc15'], [122, 0.18, '#a855f7'],
  [148, 0.5, '#f97316'], [174, 0.72, '#14b8a6'], [30, 0.4, '#facc15'], [84, 0.12, '#ec4899'], [136, 0.94, '#22c55e'], [160, 0.27, '#3b82f6'], [58, 0.78, '#f97316']];
function confetti(t, H) {
  return CONFETTI.map(([x, phase, c], i) => {
    const y = (((t + phase) % 1) * (H + 20) - 10).toFixed(1);
    const dx = (x + 6 * Math.sin((t + phase) * 2 * Math.PI)).toFixed(1);
    return `<rect x="${dx}" y="${y}" width="8" height="4" rx="1" fill="${c}" transform="rotate(${Math.round(t * 360 * (i % 2 ? 1 : -1) + i * 40)} ${dx} ${y})"/>`;
  }).join('');
}
function animTransform(anim, t, H) {
  const s = Math.sin(t * 2 * Math.PI);
  switch (anim) {
    case 'bounce': return `translate(0 ${(-14 * Math.abs(Math.sin(t * Math.PI))).toFixed(2)})`;
    case 'wiggle': return `rotate(${(6 * s).toFixed(2)} 100 ${H})`;
    case 'pulse': { const k = 1 + 0.06 * s; return `translate(${(100 * (1 - k)).toFixed(2)} ${((H / 2) * (1 - k)).toFixed(2)}) scale(${k.toFixed(4)})`; }
    case 'shake': return `translate(${(4 * Math.sin(t * 8 * Math.PI)).toFixed(2)} 0)`;
    default: return '';
  }
}

/**
 * Render an avatar (or sticker) to an SVG string.
 * @param {object} rawCfg avatar config (sanitised here, so untrusted input is fine)
 * @param {{body?:'bust'|'full', pose?:string, filter?:string, costume?:string, expression?:string, prop?:string,
 *   caption?:string, captionPos?:string, captionStyle?:string, captionSize?:string, captionColor?:string,
 *   animation?:string, t?:number, logo?:string, size?:number, transparent?:boolean}} opts
 * `animation` only takes effect when `t` (0..1, the frame's position in the loop) is given.
 */
export function renderAvatar(rawCfg, opts = {}) {
  const look = lookFor(sanitizeAvatar(rawCfg), opts);
  const cfg = look.cfg;
  const expr = EXPRESSIONS.includes(opts.expression) ? opts.expression : 'happy';
  const full = opts.body === 'full';
  const anim = ANIMATIONS.includes(opts.animation) && Number.isFinite(opts.t) ? opts.animation : 'none';
  const t = anim === 'none' ? 0 : ((opts.t % 1) + 1) % 1;
  let propName = PROPS.includes(opts.prop) ? opts.prop : 'none';
  if (anim === 'wave' && !full && propName === 'none') propName = 'wave';
  const cap = captionSpec(opts);
  const baseH = full ? 340 : 200;
  const height = baseH + (cap ? cap.band : 0);
  const offY = cap && cap.pos === 'top' ? cap.band : 0;
  const size = Number.isFinite(opts.size) ? opts.size : null;
  const withBg = cfg.background !== 'none' && !opts.transparent;
  const head = headLayers(cfg, expr, look, anim === 'blink' && t >= 0.78 && t < 0.9);
  const waveT = anim === 'wave' ? t : null;

  let bg, figure;
  if (full) {
    bg = withBg ? `<rect width="200" height="340" rx="24" fill="${cfg.background}"/>` : '';
    figure = renderFull(cfg, expr, propName, opts.pose, head, look, opts.logo, waveT);
  } else {
    bg = withBg ? `<rect width="200" height="200" rx="${cap ? 0 : 100}" fill="${cfg.background}"/>` : '';
    const wave = waveT == null ? 0 : 14 * Math.sin(waveT * 2 * Math.PI);
    const bustShade = ['tank', 'dress'].includes(cfg.outfit) ? '' : `<path d="M124 150C148 156 168 170 172 200H132Z" fill="#000000" opacity="0.07"/>`;
    figure = head.back + look.layer('bustBack') + outfit(cfg) + bustShade + look.layer('bustBody') + head.front + prop(propName, cfg.skin, opts.logo, wave);
  }
  const tf = animTransform(anim, t, baseH);
  if (tf) figure = `<g transform="${tf}">${figure}</g>`;
  if (anim === 'confetti') figure += confetti(t, baseH);
  let body = bg + figure;
  // Clip the plain head-and-shoulders portrait to its circle.
  if (!full && !cap && propName === 'none' && bg) {
    body = `<clipPath id="lk${++clipSeq}"><circle cx="100" cy="100" r="100"/></clipPath><g clip-path="url(#lk${clipSeq})">${body}</g>`;
  }
  if (offY) body = `<g transform="translate(0 ${offY})">${body}</g>`;
  if (cap) body += captionSvg(cap, 200, cap.pos === 'top' ? 0 : baseH);
  const dims = size ? ` width="${size}" height="${Math.round((size * height) / 200)}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 ${height}"${dims}>${body}</svg>`;
}

// ---------- scenes: duos and group photos ----------
function inner(svg) {
  return svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>'));
}
function scene(parts, W, H, opts) {
  const cap = captionSpec(opts);
  const k = Math.min(W / 200, 2.5);
  if (cap) cap.band = Math.round(cap.band * k);
  const bgColor = typeof opts.background === 'string' && HEX.test(opts.background) ? opts.background : null;
  const offY = cap && cap.pos === 'top' ? cap.band : 0;
  let body = (bgColor ? `<rect width="${W}" height="${H}" rx="24" fill="${bgColor}"/>` : '') + parts.join('');
  if (offY) body = `<g transform="translate(0 ${offY})">${body}</g>`;
  if (cap) body += captionSvg(cap, W, cap.pos === 'top' ? 0 : H, k);
  const height = H + (cap ? cap.band : 0);
  const size = Number.isFinite(opts.size) ? opts.size : null;
  const dims = size ? ` width="${size}" height="${Math.round((size * height) / W)}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${height}"${dims}>${body}</svg>`;
}
const placed = (svg, x, y = 0, mirror = false, scale = 1) =>
  `<g transform="translate(${mirror ? x + 200 * scale : x} ${y}) scale(${mirror ? -scale : scale} ${scale})">${inner(svg)}</g>`;

export const DUO_PRESETS = [
  { id: 'high-five', label: 'High five', caption: 'High five!', overlap: 78, a: { pose: 'wave', expression: 'laugh' }, b: { pose: 'wave', expression: 'laugh', mirror: true } },
  { id: 'thanks', label: 'Thanks', caption: 'Thanks, {b}!', a: { pose: 'thumbsup', expression: 'love', prop: 'heart' }, b: { pose: 'cheer', expression: 'happy' } },
  { id: 'welcome', label: 'Welcome', caption: 'Welcome aboard, {b}!', a: { pose: 'wave', expression: 'happy' }, b: { pose: 'wave', expression: 'starstruck', mirror: true } },
  { id: 'congrats', label: 'Congrats', caption: 'Congrats, {b}!', a: { pose: 'point', expression: 'proud' }, b: { pose: 'hips', expression: 'smug', prop: 'sparkle' } },
  { id: 'teamwork', label: 'Teamwork', caption: 'Teamwork!', a: { pose: 'cheer', expression: 'laugh', prop: 'party' }, b: { pose: 'cheer', expression: 'laugh' } },
  { id: 'coffee', label: 'Coffee?', caption: 'Coffee?', a: { pose: 'hold', expression: 'happy', prop: 'coffee' }, b: { pose: 'hold', expression: 'wink', prop: 'coffee', mirror: true } },
];

/** Two avatars in one sticker. `opts` takes caption options, background (hex) and size. */
export function renderDuo(a, b, presetId, opts = {}) {
  const p = DUO_PRESETS.find((x) => x.id === presetId) || DUO_PRESETS[0];
  const ov = p.overlap ?? 40;
  const one = (cfg, o) => renderAvatar(cfg, { body: 'full', pose: o.pose, expression: o.expression, prop: o.prop || 'none', transparent: true });
  return scene([placed(one(a, p.a), 0, 0, p.a.mirror), placed(one(b, p.b), 200 - ov, 0, p.b.mirror)], 400 - ov, 340, opts);
}

const GROUP_POSES = [['wave', 'happy'], ['cheer', 'laugh'], ['thumbsup', 'wink'], ['hips', 'proud'], ['stand', 'starstruck'], ['point', 'happy']];
/** A team photo: everyone full-body, in staggered rows of up to 6. */
export function renderGroup(avatars, opts = {}) {
  const list = avatars.slice(0, 60);
  const n = Math.max(1, list.length);
  const rows = Math.ceil(n / 6);
  const perRow = Math.ceil(n / rows);
  const step = 118, rowStep = 120;
  const W = 200 + (perRow - 1) * step + 20;
  const H = 340 + (rows - 1) * rowStep + 10;
  const parts = [];
  for (let r = 0; r < rows; r++) {
    // Back rows are a little smaller, for depth.
    const k = 1 - 0.07 * (rows - 1 - r);
    const members = list.slice(r * perRow, (r + 1) * perRow);
    const x0 = (W - (200 * k + (members.length - 1) * step * k)) / 2;
    const y = 5 + r * rowStep + 340 * (1 - k) * 0.35;
    members.forEach((cfg, i) => {
      const [pose, expression] = GROUP_POSES[(r * perRow + i) % GROUP_POSES.length];
      parts.push(placed(renderAvatar(cfg, { body: 'full', pose, expression, transparent: true }), x0 + i * step * k, y, false, k));
    });
  }
  return scene(parts, W, H, opts);
}

/** Normalise untrusted sticker options (saved custom stickers, team stickers, share-link params). */
export function sanitizeStickerOpts(o) {
  const src = o && typeof o === 'object' ? o : {};
  const pick = (v, list, dflt) => (list.includes(v) ? v : dflt);
  const out = {
    body: pick(src.body, BODIES, 'bust'),
    expression: pick(src.expression, EXPRESSIONS, 'happy'),
    prop: pick(src.prop, PROPS, 'none'),
    caption: typeof src.caption === 'string' ? src.caption.replace(/[\u0000-\u001f]/g, '').trim().slice(0, 40) : '',
    captionPos: pick(src.captionPos, CAPTION_POSITIONS, 'bottom'),
    captionStyle: pick(src.captionStyle, CAPTION_STYLES, 'outline'),
    captionSize: pick(src.captionSize, CAPTION_SIZES, 'm'),
    animation: pick(src.animation, ANIMATIONS, 'none'),
  };
  if (out.body === 'full') out.pose = pick(src.pose, POSES, 'stand');
  if (OPTIONS.filter.includes(src.filter)) out.filter = src.filter;
  if (OPTIONS.costume.includes(src.costume)) out.costume = src.costume;
  if (typeof src.captionColor === 'string' && HEX.test(src.captionColor)) out.captionColor = src.captionColor.toLowerCase();
  return out;
}

/** Encode an avatar as a short shareable code, and back. Positional: only ever append fields to DEFAULT_AVATAR. */
export function avatarToCode(cfg) {
  const c = sanitizeAvatar(cfg);
  return 'LK1-' + Object.keys(DEFAULT_AVATAR).map((k) => {
    if (OPTIONS[k]) return OPTIONS[k].indexOf(c[k]).toString(36);
    return c[k] === 'none' ? 'n' : c[k].slice(1);
  }).join('.');
}
export function avatarFromCode(code) {
  const m = /^LK1-([0-9a-z.]+)$/i.exec(String(code || '').trim());
  if (!m) throw new Error('That is not a Likeness avatar code');
  const parts = m[1].split('.');
  const out = {};
  Object.keys(DEFAULT_AVATAR).forEach((k, i) => {
    const v = parts[i];
    if (v == null) return;
    if (OPTIONS[k]) out[k] = OPTIONS[k][parseInt(v, 36)];
    else out[k] = v === 'n' ? 'none' : '#' + v;
  });
  return sanitizeAvatar(out);
}
