import test from 'node:test';
import assert from 'node:assert/strict';
import {
  renderAvatar, sanitizeAvatar, randomAvatar, sanitizeStickerOpts, avatarToCode, avatarFromCode, captionSpec,
  renderDuo, renderGroup, isLogo, OPTIONS, COLOR_FIELDS, DEFAULT_AVATAR, STICKERS, EXPRESSIONS, PROPS, POSES,
  ANIMATIONS, CAPTION_STYLES, CAPTION_POSITIONS, DUO_PRESETS,
} from '../shared/avatar.js';
import { TINY_PNG } from './helpers.js';

const wellFormed = (svg) => {
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 \d+ \d+"/);
  assert.ok(svg.endsWith('</svg>'));
  assert.ok(!svg.includes('undefined') && !svg.includes('NaN'), 'no undefined/NaN in output');
};

test('sanitizeAvatar fills defaults and drops junk', () => {
  const a = sanitizeAvatar({ hairStyle: 'braids', skin: '#ABCDEF', evil: '<script>', glasses: 'monocle', outfitColor: 'red' });
  assert.equal(a.hairStyle, 'braids');
  assert.equal(a.skin, '#abcdef');
  assert.equal(a.glasses, DEFAULT_AVATAR.glasses);
  assert.equal(a.outfitColor, DEFAULT_AVATAR.outfitColor);
  assert.ok(!('evil' in a));
  assert.deepEqual(Object.keys(a).sort(), Object.keys(DEFAULT_AVATAR).sort());
  assert.deepEqual(sanitizeAvatar(null), sanitizeAvatar({}));
});

test('every option value renders, bust and full body', () => {
  for (const [field, values] of Object.entries(OPTIONS)) {
    for (const v of values) {
      wellFormed(renderAvatar({ [field]: v }, {}));
      wellFormed(renderAvatar({ [field]: v }, { body: 'full', pose: 'wave' }));
    }
  }
  for (const field of Object.keys(COLOR_FIELDS)) wellFormed(renderAvatar({ [field]: '#123456' }, {}));
});

test('every expression, prop, pose and sticker renders', () => {
  for (const e of EXPRESSIONS) wellFormed(renderAvatar({}, { expression: e }));
  for (const p of PROPS) { wellFormed(renderAvatar({}, { prop: p })); wellFormed(renderAvatar({}, { prop: p, body: 'full' })); }
  for (const p of POSES) wellFormed(renderAvatar({}, { body: 'full', pose: p }));
  for (const s of STICKERS) wellFormed(renderAvatar(randomAvatar(), s));
  const ids = STICKERS.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, 'sticker ids are unique');
});

test('animations change between frames and need t', () => {
  for (const a of ANIMATIONS.filter((x) => x !== 'none')) {
    const opts = { animation: a, caption: 'Hi', body: a === 'wave' ? 'full' : 'bust', pose: 'wave' };
    const f0 = renderAvatar({}, { ...opts, t: 0.1 });
    wellFormed(f0);
    const strip = (s) => s.replace(/lk[p]?\d+/g, '');
    const others = [0.3, 0.85].map((t) => strip(renderAvatar({}, { ...opts, t })));
    assert.ok(others.some((f) => f !== strip(f0)), `${a} frames differ`);
  }
  // Without t, an animated sticker renders as the still image.
  const still = renderAvatar({}, { caption: 'x' }).replace(/lk[p]?\d+/g, '');
  assert.equal(renderAvatar({}, { caption: 'x', animation: 'bounce' }).replace(/lk[p]?\d+/g, ''), still);
});

test('captions: styles, positions, sizes, escaping and fitting', () => {
  for (const s of CAPTION_STYLES) for (const p of CAPTION_POSITIONS) {
    const svg = renderAvatar({}, { caption: 'Hello', captionStyle: s, captionPos: p, captionColor: '#ff0000' });
    wellFormed(svg);
    assert.match(svg, /viewBox="0 0 200 236"/);
  }
  const top = renderAvatar({}, { caption: 'Top', captionPos: 'top' });
  assert.match(top, /<g transform="translate\(0 36\)">/);
  assert.match(renderAvatar({}, { caption: 'Big', captionSize: 'l' }), /viewBox="0 0 200 246"/);
  const evil = renderAvatar({}, { caption: '<script>alert(1)</script>"&' });
  assert.ok(!evil.includes('<script>'));
  assert.match(evil, /&lt;script&gt;/);
  assert.match(renderAvatar({}, { caption: 'This caption is quite long, really' }), /textLength=/);
  assert.equal(captionSpec({ caption: '   ' }), null);
  assert.equal(captionSpec({ caption: 'x', captionColor: 'red' }).color, null);
});

test('logo prop only renders a valid PNG data URL', () => {
  assert.ok(isLogo(TINY_PNG));
  assert.ok(!isLogo('data:image/svg+xml;base64,PHN2Zz4='));
  assert.ok(!isLogo('javascript:alert(1)'));
  assert.ok(!isLogo(TINY_PNG + '" onload="x'));
  assert.match(renderAvatar({}, { prop: 'logo', logo: TINY_PNG }), /<image href="data:image\/png;base64,/);
  assert.doesNotMatch(renderAvatar({}, { prop: 'logo', logo: 'javascript:alert(1)' }), /<image/);
});

test('sanitizeStickerOpts keeps only known values', () => {
  const o = sanitizeStickerOpts({ body: 'full', pose: 'cheer', expression: 'nope', prop: 'rocket', caption: ' Hi\u0000 ', captionColor: '#ABCDEF', animation: 'spin', filter: 'zombie', costume: 'x', extra: 1 });
  assert.deepEqual(o, { body: 'full', pose: 'cheer', expression: 'happy', prop: 'rocket', caption: 'Hi', captionPos: 'bottom', captionStyle: 'outline', captionSize: 'm', animation: 'none', filter: 'zombie', captionColor: '#abcdef' });
  assert.ok(!('pose' in sanitizeStickerOpts({ body: 'bust', pose: 'cheer' })));
});

test('avatar codes round-trip and reject garbage', () => {
  for (let i = 0; i < 50; i++) {
    const a = sanitizeAvatar({ ...randomAvatar(), skin: '#a1b2c3', background: i % 2 ? 'none' : '#ffffff' });
    const code = avatarToCode(a);
    assert.match(code, /^LK1-[0-9a-z.]+$/);
    assert.ok(code.length < 140);
    assert.deepEqual(avatarFromCode(code), a);
  }
  assert.throws(() => avatarFromCode('hello'));
  assert.throws(() => avatarFromCode('LK1-<script>'));
  // Damaged/short codes still produce a safe avatar.
  assert.deepEqual(Object.keys(avatarFromCode('LK1-1.zz')).sort(), Object.keys(DEFAULT_AVATAR).sort());
});

test('duo and group scenes', () => {
  for (const p of DUO_PRESETS) {
    const svg = renderDuo(randomAvatar(), randomAvatar(), p.id, { caption: 'Hi', background: '#ffffff' });
    wellFormed(svg);
    assert.equal((svg.match(/<ellipse cx="100" cy="330"/g) || []).length, 2, 'two people');
  }
  const g = renderGroup(Array.from({ length: 13 }, () => randomAvatar()), { caption: 'Team' });
  wellFormed(g);
  assert.equal((g.match(/<ellipse cx="100" cy="330"/g) || []).length, 13);
  wellFormed(renderGroup([], {}));
});

test('v2.1 renderer: hands, seated wheelchair, per-field randomize, bundled font name', async () => {
  const A = await import('../shared/avatar.js');
  const base = { ...A.DEFAULT_AVATAR };
  for (const pose of A.POSES) {
    const svg = A.renderAvatar(base, { body: 'full', pose });
    assert.match(svg, /rotate\(/, pose); // hands are oriented groups now
  }
  const seated = A.renderAvatar({ ...base, mobilityAid: 'wheelchair' }, { body: 'full' });
  const standing = A.renderAvatar(base, { body: 'full' });
  assert.notEqual(seated, standing);
  assert.match(A.renderAvatar(base, { caption: 'Hi' }), /LikenessCaption/);
  let i = 0;
  const rand = () => ((i++ * 0.37) % 1);
  const next = A.randomizeFields(base, ['hairStyle', 'hairColor'], rand);
  for (const k of Object.keys(base)) if (!['hairStyle', 'hairColor'].includes(k)) assert.equal(next[k], base[k], k);
  assert.deepEqual(A.sanitizeAvatar(next), next);
});

test('uniforms: each renders distinctly (bust and full), round-trips through codes, and has stickers', async () => {
  const A = await import('../shared/avatar.js');
  const base = { ...A.DEFAULT_AVATAR };
  const plain = A.renderAvatar(base);
  const seen = new Set();
  for (const u of A.UNIFORMS) {
    assert.ok(A.OPTIONS.costume.includes(u), u);
    const cfg = { ...base, costume: u };
    const bust = A.renderAvatar(cfg), full = A.renderAvatar(cfg, { body: 'full', pose: 'wave' });
    assert.notEqual(bust, plain, u);
    assert.ok(!seen.has(bust), `${u} looks like another uniform`);
    seen.add(bust);
    assert.match(full, /^<svg/);
    assert.deepEqual(A.avatarFromCode(A.avatarToCode(cfg)), A.sanitizeAvatar(cfg), u);
  }
  // Appending uniforms must not shift existing costume indexes (avatar codes are positional).
  assert.equal(A.OPTIONS.costume.indexOf('newYear'), 12);
  const work = A.STICKERS.filter((s) => s.group === 'Work');
  assert.ok(work.length >= 9);
  for (const s of work) assert.ok(A.UNIFORMS.includes(s.costume), s.id);
});
