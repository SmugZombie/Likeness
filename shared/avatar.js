// Likeness avatar renderer.
// Pure function: config -> SVG string. No network, no DOM, no dependencies.
// Shared by the browser (live editor) and the server (sticker links).

export const SKIN_TONES = ['#ffe0c7', '#f9d0b0', '#eebb94', '#d9a07a', '#c68a5e', '#a86d45', '#8a5433', '#6b3f24', '#4e2c18'];
export const HAIR_COLORS = ['#1c1410', '#3b2417', '#5e3a22', '#8b5a2b', '#b07c43', '#d9b26b', '#e8d3a0', '#a33a1f', '#c2522b', '#9a9a9a', '#e6e6e6', '#5b3fa0', '#2b6cb0', '#d6457a', '#2f9e6b'];
export const EYE_COLORS = ['#3b2417', '#5e3a22', '#2b6cb0', '#3e8e5a', '#6b7280', '#8b6f3a'];
export const OUTFIT_COLORS = ['#2563eb', '#16a34a', '#dc2626', '#f59e0b', '#7c3aed', '#0f172a', '#64748b', '#f1f5f9', '#db2777', '#0891b2', '#78350f', '#84cc16'];
export const BG_COLORS = ['#e0f2fe', '#fce7f3', '#dcfce7', '#fef3c7', '#ede9fe', '#f1f5f9', '#fee2e2', '#ccfbf1', 'none'];

export const OPTIONS = {
  faceShape: ['oval', 'round', 'square', 'heart'],
  hairStyle: ['short', 'buzz', 'long', 'bob', 'curly', 'afro', 'bun', 'ponytail', 'mohawk', 'swoop', 'bald'],
  eyes: ['round', 'almond', 'wide', 'sleepy'],
  brows: ['straight', 'arched', 'thick', 'thin'],
  nose: ['button', 'pointed', 'wide', 'small'],
  facialHair: ['none', 'stubble', 'mustache', 'goatee', 'beard'],
  glasses: ['none', 'round', 'square', 'sunglasses'],
  headwear: ['none', 'beanie', 'cap', 'headphones'],
  earrings: ['none', 'studs', 'hoops'],
  outfit: ['tshirt', 'hoodie', 'collar', 'sweater'],
  freckles: ['no', 'yes'],
};

export const COLOR_FIELDS = {
  skin: SKIN_TONES,
  hairColor: HAIR_COLORS,
  eyeColor: EYE_COLORS,
  outfitColor: OUTFIT_COLORS,
  background: BG_COLORS,
};

export const EXPRESSIONS = ['neutral', 'happy', 'laugh', 'wink', 'sad', 'surprised', 'thinking', 'angry', 'love', 'sleepy'];
export const PROPS = ['none', 'coffee', 'thumbsup', 'wave', 'party', 'heart', 'laptop', 'ooo', 'question', 'fire', 'sparkle', 'zzz', 'idea', 'check'];

export const STICKERS = [
  { id: 'hi', expression: 'happy', prop: 'wave', caption: 'Hi!' },
  { id: 'morning', expression: 'happy', prop: 'coffee', caption: 'Good morning' },
  { id: 'on-it', expression: 'happy', prop: 'thumbsup', caption: 'On it!' },
  { id: 'done', expression: 'wink', prop: 'check', caption: 'Done' },
  { id: 'lol', expression: 'laugh', prop: 'none', caption: 'LOL' },
  { id: 'party', expression: 'laugh', prop: 'party', caption: 'Woohoo!' },
  { id: 'thanks', expression: 'love', prop: 'heart', caption: 'Thank you!' },
  { id: 'hmm', expression: 'thinking', prop: 'question', caption: 'Hmm...' },
  { id: 'idea', expression: 'surprised', prop: 'idea', caption: 'Idea!' },
  { id: 'mind-blown', expression: 'surprised', prop: 'sparkle', caption: 'Mind blown' },
  { id: 'ship-it', expression: 'wink', prop: 'fire', caption: 'Ship it' },
  { id: 'heads-down', expression: 'neutral', prop: 'laptop', caption: 'Heads down' },
  { id: 'ooo', expression: 'happy', prop: 'ooo', caption: 'Out of office' },
  { id: 'tired', expression: 'sleepy', prop: 'zzz', caption: 'Need sleep' },
  { id: 'oh-no', expression: 'sad', prop: 'none', caption: 'Oh no' },
  { id: 'grr', expression: 'angry', prop: 'none', caption: 'Grr' },
];

export const DEFAULT_AVATAR = {
  faceShape: 'oval', skin: SKIN_TONES[2],
  hairStyle: 'short', hairColor: HAIR_COLORS[2],
  eyes: 'round', eyeColor: EYE_COLORS[0],
  brows: 'arched', nose: 'button',
  facialHair: 'none', glasses: 'none', headwear: 'none', earrings: 'none',
  outfit: 'tshirt', outfitColor: OUTFIT_COLORS[0],
  background: BG_COLORS[0], freckles: 'no',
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

const INK = '#2a1d17';
let clipSeq = 0; // clipPath ids must be unique when many SVGs are inlined on one page
const MIRROR = 'matrix(-1 0 0 1 200 0)';
const both = (left) => `<g>${left}</g><g transform="${MIRROR}">${left}</g>`;

// ---------- face ----------
function faceShape(shape, fill) {
  switch (shape) {
    case 'round': return `<ellipse cx="100" cy="96" rx="47" ry="49" fill="${fill}"/>`;
    case 'square': return `<rect x="55" y="44" width="90" height="102" rx="28" fill="${fill}"/>`;
    case 'heart': return `<path d="M100 148C72 141 56 121 55 95C54 62 74 43 100 43C126 43 146 62 145 95C144 121 128 141 100 148Z" fill="${fill}"/>`;
    default: return `<ellipse cx="100" cy="94" rx="44" ry="53" fill="${fill}"/>`;
  }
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

function hairBack(style, c) {
  switch (style) {
    case 'long': return `<path d="M47 95C43 45 70 29 100 29C130 29 157 45 153 95L158 172C138 182 62 182 42 172Z" fill="${c}"/>`;
    case 'bob': return `<path d="M47 92C43 44 70 29 100 29C130 29 157 44 153 92L153 136C141 142 130 139 127 131L73 131C70 139 59 142 47 136Z" fill="${c}"/>`;
    case 'afro': return `<ellipse cx="100" cy="76" rx="70" ry="60" fill="${c}"/>` + curlRing(100, 76, 66, 56, 160, 380, 18, 13, c);
    case 'curly': return curlRing(100, 82, 52, 50, 150, 390, 16, 11, c);
    case 'ponytail': return `<path d="M138 62C176 70 178 128 160 166C152 146 150 116 134 92Z" fill="${c}"/>`;
    case 'bun': return `<circle cx="100" cy="27" r="19" fill="${c}"/>`;
    default: return '';
  }
}

function hairFront(style, c) {
  switch (style) {
    case 'short': return `<path d="M52 92C47 48 72 31 100 31C131 31 153 49 148 92C145 75 137 64 125 59C110 66 84 67 70 61C62 68 55 78 52 92Z" fill="${c}"/>`;
    case 'buzz': return `<path d="M55 84C54 52 75 40 100 40C125 40 146 52 145 84C138 68 122 60 100 60C78 60 62 68 55 84Z" fill="${c}" opacity="0.9"/>`;
    case 'long': return `<path d="M52 98C49 48 74 31 100 31C126 31 151 48 148 98C141 70 122 56 101 51C79 56 59 70 52 98Z" fill="${c}"/>`;
    case 'bob': return `<path d="M52 90C49 44 74 30 100 30C126 30 151 44 148 90L141 74C121 69 79 69 59 74Z" fill="${c}"/>`;
    case 'curly': return `<path d="M54 82C54 50 76 36 100 36C124 36 146 50 146 82C138 66 120 58 100 58C80 58 62 66 54 82Z" fill="${c}"/>` + curlRing(100, 60, 42, 18, 180, 360, 9, 9, c);
    case 'afro': return `<path d="M54 80C56 54 76 42 100 42C124 42 144 54 146 80C136 66 120 60 100 60C80 60 64 66 54 80Z" fill="${c}"/>`;
    case 'bun':
    case 'ponytail': return `<path d="M52 90C49 47 74 33 100 33C126 33 151 47 148 90C142 70 124 58 100 57C76 58 58 70 52 90Z" fill="${c}"/>`;
    case 'mohawk': return `<path d="M56 82C56 52 76 42 100 42C124 42 144 52 144 82C136 68 120 61 100 61C80 61 64 68 56 82Z" fill="${c}" opacity="0.35"/><path d="M89 64C86 40 92 16 100 10C108 16 114 40 111 64Z" fill="${c}"/>`;
    case 'swoop': return `<path d="M52 94C46 50 70 30 102 30C132 30 154 48 148 88C140 70 128 60 116 56C100 72 74 78 58 80C55 84 53 89 52 94Z" fill="${c}"/><path d="M60 52C80 30 120 26 140 44C120 38 90 42 66 60Z" fill="${shade(c, 0.18)}" opacity="0.6"/>`;
    default: return `<path d="M70 52Q80 46 92 48" stroke="#ffffff" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.35"/>`;
  }
}

// ---------- eyes ----------
function eye(shape, color, expr, isRight) {
  const cx = 82, cy = 92;
  const closedSmile = `<path d="M74 93Q82 85 90 93" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (expr === 'laugh') return closedSmile;
  if (expr === 'wink' && isRight) return closedSmile;
  if (expr === 'love') return `<path d="M82 99C74 93 72 88 75 85C78 82 81 84 82 86C83 84 86 82 89 85C92 88 90 93 82 99Z" fill="#e11d48"/>`;
  let rx = 8, ry = 8;
  if (shape === 'almond') { rx = 9; ry = 5.5; }
  if (shape === 'wide') { rx = 9.5; ry = 9.5; }
  if (expr === 'surprised') { rx += 1.5; ry += 2.5; }
  const look = expr === 'thinking' ? { x: 2.5, y: -3 } : { x: 0, y: 0 };
  const ir = Math.min(ry, 5);
  let s = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#ffffff"/>`
    + `<circle cx="${cx + look.x}" cy="${cy + look.y}" r="${ir}" fill="${color}"/>`
    + `<circle cx="${cx + look.x}" cy="${cy + look.y}" r="${ir * 0.45}" fill="#111111"/>`
    + `<circle cx="${cx + look.x + 1.6}" cy="${cy + look.y - 1.6}" r="1.3" fill="#ffffff"/>`
    + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
  const lidded = shape === 'sleepy' || expr === 'sleepy';
  if (lidded) {
    const lidY = cy - ry + ry * (expr === 'sleepy' ? 1.1 : 0.8);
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
function brows(style, color, expr) {
  let d = 'M72 78Q82 72 92 77', w = 3;
  if (style === 'straight') d = 'M72 77L92 77';
  if (style === 'thick') { d = 'M71 78Q82 73 93 77'; w = 5.5; }
  if (style === 'thin') { d = 'M73 78Q82 71 91 76'; w = 1.8; }
  let tf = '';
  if (expr === 'angry') tf = 'rotate(14 82 77) translate(0 2)';
  if (expr === 'sad') tf = 'rotate(-12 82 77)';
  if (expr === 'surprised') tf = 'translate(0 -6)';
  if (expr === 'thinking') tf = 'translate(0 -3) rotate(-6 82 77)';
  const p = `<path d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none" transform="${tf}"/>`;
  if (expr === 'thinking') {
    // One brow raised.
    return `<g>${p}</g><g transform="${MIRROR}"><path d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/></g>`;
  }
  return both(p);
}

// ---------- nose / mouth ----------
function nose(style, skin) {
  const s = shade(skin, -0.28);
  switch (style) {
    case 'pointed': return `<path d="M100 96L94 111Q98 114 103 112" stroke="${s}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'wide': return `<path d="M92 109Q100 116 108 109" stroke="${s}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="95" cy="110" r="1.6" fill="${s}"/><circle cx="105" cy="110" r="1.6" fill="${s}"/>`;
    case 'small': return `<ellipse cx="100" cy="109" rx="3.5" ry="2.5" fill="${s}" opacity="0.6"/>`;
    default: return `<path d="M96 110Q100 114 104 110" stroke="${s}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  }
}

function mouth(expr) {
  const st = `stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"`;
  switch (expr) {
    case 'happy':
    case 'love': return `<path d="M86 121Q100 136 114 121" ${st}/>`;
    case 'laugh': return `<path d="M83 119Q100 147 117 119Z" fill="#5b1a1a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M90 133Q100 127 110 133Q104 141 100 141Q96 141 90 133Z" fill="#e06b78"/><path d="M85 120H115" stroke="#ffffff" stroke-width="3"/>`;
    case 'wink': return `<path d="M87 124Q102 133 115 119" ${st}/>`;
    case 'sad': return `<path d="M88 130Q100 120 112 130" ${st}/>`;
    case 'surprised': return `<ellipse cx="100" cy="127" rx="6.5" ry="8.5" fill="#5b1a1a" stroke="${INK}" stroke-width="2"/>`;
    case 'thinking': return `<path d="M90 127Q99 125 110 121" ${st}/>`;
    case 'angry': return `<path d="M87 129Q100 122 113 129" ${st.replace('stroke-width="3"', 'stroke-width="3.4"')}/>`;
    case 'sleepy': return `<ellipse cx="100" cy="126" rx="4" ry="5" fill="#5b1a1a"/>`;
    default: return `<path d="M89 124Q100 128 111 124" ${st}/>`;
  }
}

function facialHair(style, c) {
  const mustache = `<path d="M85 119Q92 112 100 116Q108 112 115 119Q108 121 100 118Q92 121 85 119Z" fill="${c}"/>`;
  switch (style) {
    case 'stubble': return { under: `<path d="M57 104C60 140 80 150 100 150C120 150 140 140 143 104C138 124 126 134 100 134C74 134 62 124 57 104Z" fill="${c}" opacity="0.22"/><path d="M84 118Q100 112 116 118L114 122Q100 118 86 122Z" fill="${c}" opacity="0.22"/>`, over: '' };
    case 'mustache': return { under: '', over: mustache };
    case 'goatee': return { under: `<path d="M91 133Q100 129 109 133L107 147Q100 152 93 147Z" fill="${c}"/>`, over: mustache };
    case 'beard': return { under: `<path d="M55 98C57 142 80 154 100 154C120 154 143 142 145 98C141 117 131 129 120 132C111 128 89 128 80 132C69 129 59 117 55 98Z" fill="${c}"/>`, over: mustache };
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
    case 'headphones': return `<path d="M50 96C46 40 72 22 100 22C128 22 154 40 150 96" stroke="#1f2937" stroke-width="7" fill="none"/>` + both(`<rect x="40" y="84" width="16" height="30" rx="7" fill="#1f2937"/><rect x="44" y="89" width="8" height="20" rx="4" fill="${c}"/>`);
    default: return '';
  }
}

function earrings(style) {
  if (style === 'studs') return both(`<circle cx="55" cy="112" r="2.6" fill="#facc15" stroke="#a16207" stroke-width="0.8"/>`);
  if (style === 'hoops') return both(`<circle cx="55" cy="118" r="6" fill="none" stroke="#facc15" stroke-width="2"/>`);
  return '';
}

function outfit(style, color, skin) {
  const dark = shade(color, -0.22), light = shade(color, 0.25);
  const body = `<path d="M28 200C30 168 56 152 86 148H114C144 152 170 168 172 200Z" fill="${color}"/>`;
  switch (style) {
    case 'hoodie': return body + `<path d="M64 154Q100 186 136 154Q124 144 100 144Q76 144 64 154Z" fill="${dark}"/><path d="M92 166L90 186M108 166L110 186" stroke="${light}" stroke-width="2.5" stroke-linecap="round"/>`;
    case 'collar': return body + `<path d="M86 148L100 172L114 148Z" fill="${skin}"/><path d="M84 146L100 172L88 176L76 156Z" fill="#ffffff"/><path d="M116 146L100 172L112 176L124 156Z" fill="#ffffff"/><path d="M100 172V200" stroke="${dark}" stroke-width="1.5"/><circle cx="100" cy="184" r="1.8" fill="${dark}"/>`;
    case 'sweater': return body + `<path d="M84 148Q100 162 116 148" stroke="${dark}" stroke-width="7" fill="none"/><path d="M40 182H160" stroke="${light}" stroke-width="3" opacity="0.5" stroke-dasharray="6 5"/>`;
    default: return body + `<path d="M86 148Q100 164 114 148Z" fill="${skin}"/><path d="M85 148Q100 166 115 148" stroke="${dark}" stroke-width="3" fill="none"/>`;
  }
}

// ---------- props ----------
function prop(name, skin) {
  const hand = (x, y) => `<rect x="${x}" y="${y}" width="30" height="26" rx="9" fill="${skin}" stroke="${shade(skin, -0.3)}" stroke-width="1.5"/>`;
  switch (name) {
    case 'coffee': return `<path d="M132 146H168L164 188C164 192 161 194 157 194H143C139 194 136 192 136 188Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/><path d="M167 156C178 156 178 174 165 174" stroke="${INK}" stroke-width="2.4" fill="none"/><rect x="134" y="160" width="32" height="12" fill="#b45309"/><path d="M142 140C138 132 146 130 142 122M152 140C148 132 156 130 152 122M162 140C158 132 166 130 162 122" stroke="#94a3b8" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    case 'thumbsup': return `<path d="M140 152V124C140 116 152 116 152 126L151 152Z" fill="${skin}" stroke="${shade(skin, -0.3)}" stroke-width="1.5"/>` + hand(134, 150) + `<path d="M137 159H158M137 167H158" stroke="${shade(skin, -0.3)}" stroke-width="1.3"/>`;
    case 'wave': return `<g transform="rotate(-15 160 130)"><rect x="146" y="118" width="28" height="30" rx="10" fill="${skin}" stroke="${shade(skin, -0.3)}" stroke-width="1.5"/>${[148, 155, 162, 169].map((x, i) => `<rect x="${x}" y="${98 + (i === 0 || i === 3 ? 6 : 0)}" width="6" height="26" rx="3" fill="${skin}" stroke="${shade(skin, -0.3)}" stroke-width="1.2"/>`).join('')}</g><path d="M180 96Q188 104 184 116M188 90Q198 104 192 122" stroke="#64748b" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    case 'party': return `<g transform="rotate(14 112 30)"><path d="M112 -6L92 40H132Z" fill="#a855f7"/><path d="M104 14L120 14M98 28L126 28" stroke="#facc15" stroke-width="4"/><circle cx="112" cy="-6" r="5" fill="#f43f5e"/></g>` + [[24, 40, '#f43f5e'], [170, 30, '#22c55e'], [180, 80, '#3b82f6'], [20, 100, '#facc15'], [36, 150, '#a855f7'], [166, 140, '#f97316']].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="8" height="4" rx="1" fill="${c}" transform="rotate(${i * 37} ${x} ${y})"/>`).join('');
    case 'heart': return [[160, 60, 1.2], [36, 70, 0.8], [150, 150, 0.9], [176, 112, 0.6]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 12C-12 4-15-3-11-8C-7-12-2-10 0-6C2-10 7-12 11-8C15-3 12 4 0 12Z" fill="#f43f5e"/>`).join('');
    case 'laptop': return `<path d="M40 150H160L168 196H32Z" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><circle cx="100" cy="172" r="6" fill="#ffffff" opacity="0.9"/><path d="M24 196H176" stroke="#475569" stroke-width="4" stroke-linecap="round"/>`;
    case 'ooo': return `<path d="M150 200V170" stroke="#92400e" stroke-width="5"/><rect x="120" y="128" width="66" height="44" rx="5" fill="#fef3c7" stroke="#92400e" stroke-width="2.4"/><text x="153" y="148" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-weight="800" font-size="13" fill="#92400e">GONE</text><text x="153" y="164" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-weight="800" font-size="11" fill="#92400e">FISHIN'</text>`;
    case 'question': return `<text x="166" y="66" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-weight="900" font-size="48" fill="#6366f1" stroke="#ffffff" stroke-width="3" paint-order="stroke">?</text>`;
    case 'fire': return [[30, 190, 1], [170, 190, 1.1]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0C-18 0-22-18-12-32C-10-22-4-22-4-28C-4-40 4-48 2-58C16-46 22-28 16-14C14-20 10-20 10-16C14-6 10 0 0 0Z" fill="#f97316"/><path d="M0 0C-8 0-10-8-5-16C-4-11 0-11 0-15C6-9 8-3 0 0Z" fill="#fde047"/></g>`).join('');
    case 'sparkle': return [[30, 46, 1], [168, 40, 1.3], [176, 120, 0.8], [24, 120, 0.7]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-14L3-3L14 0L3 3L0 14L-3 3L-14 0L-3-3Z" fill="#facc15" stroke="#ca8a04" stroke-width="1"/>`).join('');
    case 'zzz': return `<g font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-weight="900" fill="#6366f1" stroke="#ffffff" stroke-width="2" paint-order="stroke"><text x="150" y="60" font-size="18">z</text><text x="162" y="44" font-size="24">z</text><text x="176" y="26" font-size="30">Z</text></g>`;
    case 'idea': return `<g transform="translate(166 40)"><circle r="18" fill="#fde047" stroke="#ca8a04" stroke-width="2"/><rect x="-8" y="16" width="16" height="10" rx="2" fill="#94a3b8"/><path d="M-5 4L0 -6L5 4" stroke="#ca8a04" stroke-width="2" fill="none"/></g><path d="M140 22L132 16M166 4V-4M192 22L200 16M146 48L136 52" stroke="#ca8a04" stroke-width="2.4" stroke-linecap="round"/>`;
    case 'check': return `<circle cx="164" cy="46" r="22" fill="#22c55e" stroke="#ffffff" stroke-width="3"/><path d="M153 46L161 54L176 38" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    default: return '';
  }
}

/**
 * Render an avatar (or sticker) to an SVG string.
 * @param {object} rawCfg avatar config (sanitised here, so untrusted input is fine)
 * @param {{expression?:string, prop?:string, caption?:string, size?:number, transparent?:boolean}} opts
 */
export function renderAvatar(rawCfg, opts = {}) {
  const cfg = sanitizeAvatar(rawCfg);
  const expr = EXPRESSIONS.includes(opts.expression) ? opts.expression : 'happy';
  const propName = PROPS.includes(opts.prop) ? opts.prop : 'none';
  const caption = typeof opts.caption === 'string' ? opts.caption.trim().slice(0, 40) : '';
  const height = caption ? 236 : 200;
  const size = Number.isFinite(opts.size) ? opts.size : null;
  const skinShadow = shade(cfg.skin, -0.12);
  const fh = facialHair(cfg.facialHair, cfg.hairColor);
  const blush = ['happy', 'laugh', 'love', 'wink'].includes(expr);

  const bg = cfg.background !== 'none' && !opts.transparent
    ? `<rect width="200" height="200" rx="${caption ? 0 : 100}" fill="${cfg.background}"/>` : '';

  const parts = [
    bg,
    hairBack(cfg.hairStyle, cfg.hairColor),
    outfit(cfg.outfit, cfg.outfitColor, cfg.skin),
    `<path d="M86 124H114V152Q100 160 86 152Z" fill="${skinShadow}"/>`,
    both(`<ellipse cx="56" cy="99" rx="8" ry="12" fill="${cfg.skin}"/><path d="M55 93Q50 99 55 106" stroke="${skinShadow}" stroke-width="2" fill="none"/>`),
    faceShape(cfg.faceShape, cfg.skin),
    cfg.freckles === 'yes' ? both([[72, 106], [77, 109], [70, 111], [76, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="${shade(cfg.skin, -0.35)}"/>`).join('')) : '',
    blush ? both(`<ellipse cx="72" cy="110" rx="7" ry="4" fill="#f472b6" opacity="0.3"/>`) : '',
    fh.under,
    eyes(cfg, expr),
    brows(cfg.brows, shade(cfg.hairColor, -0.1), expr),
    nose(cfg.nose, cfg.skin),
    mouth(expr),
    fh.over,
    hairFront(cfg.hairStyle, cfg.hairColor),
    earrings(cfg.earrings),
    glasses(cfg.glasses),
    headwear(cfg.headwear, cfg.outfitColor),
    prop(propName, cfg.skin),
  ];

  if (caption) {
    parts.push(`<text x="100" y="224" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-weight="900" font-size="${caption.length > 16 ? 17 : 22}" fill="#ffffff" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke" letter-spacing="0.5">${escapeXml(caption)}</text>`);
  }

  const dims = size ? ` width="${size}" height="${Math.round((size * height) / 200)}"` : '';
  // Clip the head-and-shoulders portrait to the circle only when it is a plain avatar.
  const body = parts.join('');
  const clipped = !caption && propName === 'none' && bg
    ? `<clipPath id="lk${++clipSeq}"><circle cx="100" cy="100" r="100"/></clipPath><g clip-path="url(#lk${clipSeq})">${body}</g>`
    : body;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 ${height}"${dims}>${clipped}</svg>`;
}
