// It looks at the colours in your photos and builds a whole look around them.
// It is random on purpose, so every press gives you something new.
import { FONTS, MAX_SLOTS, TEMPLATES } from './presets';
import { FRAME_EMOJIS } from './frames';


// First, some small colour tools I reuse.
const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const toHex = ([r, g, b]) => '#' + [r, g, b].map((v) => Math.round(clamp01(v / 255) * 255).toString(16).padStart(2, '0')).join('');
export const fromHex = (hex) => {
  const h = String(hex || '#888888').replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) || 0);
};
const mix = (a, b, t) => toHex(fromHex(a).map((v, i) => v + (fromHex(b)[i] - v) * t));
export const lighten = (hex, t) => mix(hex, '#ffffff', t);
export const darken = (hex, t) => mix(hex, '#000000', t);

// This gives the hue, saturation, and lightness, which makes colours easier to compare.
export function hsl(hex) {
  const [r, g, b] = fromHex(hex).map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: ((h * 60) + 360) % 360, s, l };
}
const lum = (hex) => { const [r, g, b] = fromHex(hex); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };

// Keeps making the colour lighter or darker until you can read it.
function readableOn(hex, darkBg) {
  let c = hex;
  for (let i = 0; i < 8; i++) {
    const L = lum(c);
    if (darkBg ? L > 0.62 : L < 0.42) break;
    c = darkBg ? lighten(c, 0.2) : darken(c, 0.2);
  }
  return c;
}


// Next, reading the photos. I save each result so I only read a photo once.
const cache = new Map();

// I shrink the photo to 40 by 40, because that is enough to get the colours and it is fast.
// If it takes more than 6 seconds or fails, I skip it.
function loadPixels(url) {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined' || typeof document === 'undefined') return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    const done = (v) => { clearTimeout(timer); resolve(v); };
    const timer = setTimeout(() => done(null), 6000);
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 40; c.height = 40;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, 40, 40);
        done(ctx.getImageData(0, 0, 40, 40).data);
      } catch { done(null); }
    };
    img.onerror = () => done(null);
    img.src = /images\.unsplash\.com/.test(url) ? url.replace(/([?&])w=\d+/, '$1w=200') : url;
  });
}

// I group similar pixels together and keep the 6 biggest groups.
export function paletteFromPixels(data) {
  const buckets = new Map();
  let sumL = 0, n = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    sumL += (0.299 * r + 0.587 * g + 0.114 * b) / 255; n++;
    const key = (r >> 5) * 64 + (g >> 5) * 8 + (b >> 5);
    const k = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0 };
    k.r += r; k.g += g; k.b += b; k.n++;
    buckets.set(key, k);
  }
  const colors = [...buckets.values()].sort((a, b) => b.n - a.n).slice(0, 6)
    .map((k) => ({ hex: toHex([k.r / k.n, k.g / k.n, k.b / k.n]), weight: n ? k.n / n : 0 }));
  return { colors, light: n ? sumL / n : 0.5 };
}

// Then I mix all the photos into one palette. The first photo counts a bit more.
export function combinePalettes(list) {
  const good = list.filter(Boolean);
  if (!good.length) return null;
  const all = [];
  good.forEach((p, i) => p.colors.forEach((c) => all.push({ ...c, weight: c.weight * (i === 0 ? 1.4 : 1), ...hsl(c.hex) })));
  const merged = [];
  for (const c of all.sort((a, b) => b.weight - a.weight)) {
    const near = merged.find((m) => Math.abs(m.h - c.h) < 22 && Math.abs(m.l - c.l) < 0.18 && Math.abs(m.s - c.s) < 0.3);
    if (near) near.weight += c.weight; else merged.push({ ...c });
  }
  merged.sort((a, b) => b.weight - a.weight);
  const main = merged[0];
  const vivid = [...merged].filter((c) => c.l > 0.18 && c.l < 0.85).sort((a, b) => (b.s * 1.5 + b.weight) - (a.s * 1.5 + a.weight))[0] || main;
  const second = merged.find((c) => c !== main && c !== vivid && Math.abs(c.h - vivid.h) > 25) || merged[1] || vivid;
  const light = good.reduce((s, p) => s + p.light, 0) / good.length;
  const sat = merged.slice(0, 6).reduce((s, c) => s + c.s * c.weight, 0) / Math.max(0.0001, merged.slice(0, 6).reduce((s, c) => s + c.weight, 0));
  const warm = (vivid.h < 70 || vivid.h > 320);
  return { main: main.hex, vivid: vivid.hex, second: second.hex, colors: merged.slice(0, 6).map((c) => c.hex), light, colourful: sat > 0.32, warm };
}

// This reads all your photos at the same time.
export async function readPhotos(images) {
  const list = await Promise.all(images.slice(0, MAX_SLOTS).map(async (img) => {
    const key = img.url;
    if (!key) return null;
    if (!cache.has(key)) cache.set(key, loadPixels(key).then((d) => (d ? paletteFromPixels(d) : null)));
    return cache.get(key);
  }));
  return { palette: combinePalettes(list), each: list };
}


// Now choosing the look. These two pick things randomly, and some choices have better odds.
const pick = (rand, list) => list[Math.floor(rand() * list.length) % list.length];
function weighted(rand, entries) {
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = rand() * total;
  for (const [v, w] of entries) { if ((r -= w) <= 0) return v; }
  return entries[entries.length - 1][0];
}

// Each mood gets its own frames and fonts so they match.
const FRAME_MOODS = {
  playful: ['washi', 'taped', 'polaroid', 'emoji', 'scrapbook', 'pinned', 'sketch', 'stamp'],
  moody: ['film', 'gallery', 'sharp', 'floating', 'gold', 'polaroid'],
  warm: ['gold', 'gallery', 'polaroid', 'stamp', 'taped', 'floating'],
  calm: ['rounded', 'floating', 'gallery', 'sketch', 'washi', 'polaroid']
};
const FONT_MOODS = {
  playful: ['playful', 'handmade', 'marker', 'notebook', 'scrapbook', 'bubbly', 'groovy', 'surf', 'friendly'],
  moody: ['poster', 'studio', 'magazine', 'zine', 'bold', 'elegant', 'loud'],
  warm: ['elegant', 'classic', 'romantic', 'bold', 'magazine', 'diner'],
  calm: ['clean', 'elegant', 'studio', 'classic', 'friendly', 'bold']
};
const SHADER_DARK = ['aurora', 'threads', 'galaxy', 'balatro', 'dots', 'grainient', 'silk'];
const SHADER_LIGHT = ['waves', 'iridescence', 'grainient'];

// Every moving background needs its colours set in its own way.
function shaderFor(id, p, dark) {
  const deep = darken(p.main, 0.82);
  switch (id) {
    case 'aurora': return { id, c1: lighten(p.vivid, 0.1), c2: lighten(p.second, 0.15), c3: lighten(p.colors[2] || p.vivid, 0.25) };
    case 'threads': return { id, c1: lighten(p.vivid, 0.45), c2: deep };
    case 'galaxy': return { id, c1: p.vivid, c2: darken(p.main, 0.9) };
    case 'balatro': return { id, c1: p.vivid, c2: p.second, c3: deep };
    case 'dots': return { id, c1: darken(p.main, 0.55), c2: lighten(p.vivid, 0.2), c3: darken(p.main, 0.88) };
    case 'silk': return { id, c1: darken(p.main, 0.45), c2: '#ffffff' };
    case 'waves': return { id, c1: darken(p.vivid, 0.25), c2: lighten(p.main, 0.9) };
    case 'iridescence': return { id, c1: lighten(p.vivid, 0.45) };
    case 'grainient': return dark
      ? { id, c1: darken(p.main, 0.75), c2: p.vivid, c3: lighten(p.second, 0.45) }
      : { id, c1: lighten(p.main, 0.88), c2: lighten(p.vivid, 0.35), c3: lighten(p.second, 0.6) };
    default: return { id };
  }
}

// Dark photos usually get a dark background, and bright ones usually get a light one.
function chooseBackground(rand, p, mood) {
  const wantDark = p.light < 0.38 ? rand() < 0.8 : p.light > 0.62 ? rand() < 0.25 : rand() < 0.45;
  const kind = weighted(rand, [['tint', 3], ['gradient', 3], ['shader', mood === 'calm' ? 2 : 3], ['pattern', mood === 'playful' ? 1.5 : 0.5]]);
  if (kind === 'shader') {
    const id = pick(rand, wantDark ? SHADER_DARK : SHADER_LIGHT);
    const shader = { ...shaderFor(id, p, wantDark), speed: Math.round((0.35 + rand() * 0.45) * 100) / 100, interactive: true };
    const light = id === 'iridescence' || id === 'waves' || (id === 'grainient' && !wantDark);
    return { theme: { background: 'shader', shader }, dark: !light, kind };
  }
  if (kind === 'pattern' && !wantDark) {
    const emoji = pick(rand, FRAME_EMOJIS);
    return { theme: { background: 'custom', bg: { type: 'emoji', color: lighten(p.main, 0.9), emoji, size: pick(rand, ['s', 'm']), faded: true } }, dark: false, kind };
  }
  if (kind === 'gradient') {
    const a = wantDark ? darken(p.main, 0.78) : lighten(p.main, 0.86);
    const b = wantDark ? darken(p.second, 0.7) : lighten(p.vivid, 0.8);
    return { theme: { background: 'custom', bg: { type: 'gradient', color: a, color2: b, angle: pick(rand, [120, 135, 160, 200, 225]) } }, dark: wantDark, kind: 'gradient' };
  }
  const c = wantDark ? darken(p.main, 0.8 + rand() * 0.08) : lighten(p.main, 0.86 + rand() * 0.08);
  return { theme: { background: 'custom', bg: { type: 'color', color: c } }, dark: wantDark, kind: 'tint' };
}

// I pick a layout that fits how many photos you have, and try not to repeat the last one.
function chooseTemplate(rand, n, current) {
  const usable = TEMPLATES.filter((t) => t.slots > 0);
  let fits = usable.filter((t) => t.slots >= n);
  if (!fits.length) fits = usable.filter((t) => t.slots === Math.max(...usable.map((u) => u.slots)));
  if (n <= 2) fits = usable.filter((t) => t.id === 'spotlight' || t.id === 'minimal');
  const fresh = fits.filter((t) => t.id !== current);
  return pick(rand, fresh.length ? fresh : fits).id;
}

// I use this to check if the new look is actually different.
const signature = (d) => [d.template, d.theme.frame, d.theme.font, d.theme.background, d.theme.shader?.id || d.theme.bg?.type || ''].join('|');

// Finally, this puts it all together. If the photos can't be read, I use backup colours.
export function autoDesign(design, { palette = null, each = [] } = {}, rand = Math.random) {
  const p = palette || {
    main: pick(rand, ['#5b7c6a', '#7c6a5b', '#4f5d8a', '#8a4f6b', '#3f6f73']),
    vivid: pick(rand, ['#147f53', '#db2777', '#0e7490', '#ea580c', '#4f46e5']),
    second: pick(rand, ['#fde68a', '#a7f3d0', '#c4b5fd', '#fbcfe8']),
    colors: [], light: 0.5, colourful: rand() < 0.5, warm: rand() < 0.5
  };
  if (!p.colors.length) p.colors = [p.main, p.vivid, p.second];
  const before = signature(design);
  let out = design;
  // I try up to 6 times so you don't get the same look twice.
  for (let attempt = 0; attempt < 6; attempt++) {
    const mood = p.light < 0.36 ? weighted(rand, [['moody', 4], ['warm', 1], ['calm', 1]])
      : p.colourful ? weighted(rand, [['playful', 3], ['calm', 1.5], ['warm', p.warm ? 1.5 : 0.5]])
      : weighted(rand, [['calm', 3], ['warm', p.warm ? 2 : 1], ['playful', 1], ['moody', 0.6]]);
    const bg = chooseBackground(rand, p, mood);
    const frameList = FRAME_MOODS[mood].filter((f) => f !== design.theme.frame);
    const frame = pick(rand, frameList);
    const fontList = FONT_MOODS[mood].filter((f) => f !== design.theme.font && FONTS.some((x) => x.id === f));
    const font = pick(rand, fontList);
    const accent = readableOn(p.vivid, bg.dark);
    const images = design.images.slice();
    const template = chooseTemplate(rand, images.length, design.template);
    // The most colourful photo usually goes first, and the rest get shuffled.
    let first = 0;
    if (each.length) {
      let best = -1;
      each.forEach((e, i) => { const s = e?.colors?.[0] ? hsl(e.colors[0].hex).s : 0; if (s > best) { best = s; first = i; } });
      if (rand() < 0.35) first = Math.floor(rand() * images.length);
    } else first = Math.floor(rand() * images.length);
    const order = [images[first], ...images.filter((_, i) => i !== first).sort(() => rand() - 0.5)].filter(Boolean);
    const slots = Array(MAX_SLOTS).fill(null);
    order.slice(0, MAX_SLOTS).forEach((img, i) => { slots[i] = img.id; });
    out = {
      ...design,
      template,
      slots,
      theme: {
        ...design.theme,
        background: bg.theme.background,
        ...(bg.theme.bg ? { bg: bg.theme.bg } : {}),
        ...(bg.theme.shader ? { shader: bg.theme.shader } : {}),
        font,
        accent,
        frame,
        frameEmoji: frame === 'emoji' ? pick(rand, FRAME_EMOJIS) : design.theme.frameEmoji,
        spacing: pick(rand, ['normal', 'normal', 'airy', 'compact']),
        headingSize: pick(rand, ['m', 'l', 'l']),
        headingFont: '', bodyFont: '', textTone: 'auto', textColor: '', headingColor: ''
      }
    };
    if (signature(out) !== before) break;
  }
  return out;
}
