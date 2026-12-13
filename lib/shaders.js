// These are React Bits shaders, I set them up here so they can use your colours.
import { luminance, safeColor } from './canvas';

const rgb = (hex) => {
  const h = (safeColor(hex) || '#ffffff').replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255);
};
const hue = (hex) => {
  const [r, g, b] = rgb(hex);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (!d) return 0;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return Math.round(((h * 60) + 360) % 360);
};

export const SHADERS = [
  { id: 'aurora', label: 'Aurora', comp: 'Aurora', colors: ['Glow 1', 'Glow 2', 'Glow 3'], defaults: ['#34d399', '#22d3ee', '#a78bfa'], base: '#06120e',
    props: (s, m) => ({ colorStops: [s.c1, s.c2, s.c3], speed: s.speed, amplitude: 1.1, blend: 0.6, layers: 2, mouseInteraction: m }) },
  { id: 'grainient', label: 'Grainy blend', comp: 'Grainient', colors: ['Dark', 'Middle', 'Light'], defaults: ['#1e1033', '#db2777', '#fde68a'], baseFrom: 'c1',
    props: (s, m) => ({ colors: [s.c1, s.c2, s.c3], speed: s.speed, interactive: m }) },
  { id: 'silk', label: 'Silk', comp: 'Silk', colors: ['Silk', 'Shine'], defaults: ['#5b6b8c', '#ffffff'], baseFrom: 'c1',
    props: (s, m) => ({ color: s.c1, sheenColor: s.c2, speed: 5 * s.speed, mouseInteraction: m }) },
  { id: 'iridescence', label: 'Pearl', comp: 'Iridescence', colors: ['Tint'], defaults: ['#c4b5fd'], baseFrom: 'c1', light: true,
    props: (s, m) => ({ color: rgb(s.c1), speed: s.speed, mouseReact: m }) },
  { id: 'threads', label: 'Threads', comp: 'Threads', colors: ['Thread', 'Background'], defaults: ['#f5f5f4', '#111827'], baseFrom: 'c2',
    props: (s, m) => ({ color: rgb(s.c1), speed: 0.6 * s.speed, enableMouseInteraction: m }) },
  { id: 'chrome', label: 'Liquid chrome', comp: 'LiquidChrome', colors: ['Metal'], defaults: ['#9ca3af'], baseFrom: 'c1',
    props: (s, m) => ({ color: s.c1, speed: 0.2 * s.speed, interactive: m }) },
  { id: 'balatro', label: 'Swirl', comp: 'Balatro', colors: ['Colour 1', 'Colour 2', 'Dark'], defaults: ['#de443b', '#006bb4', '#162325'], baseFrom: 'c3',
    props: (s, m) => ({ color1: s.c1, color2: s.c2, color3: s.c3, speed: s.speed, mouseInteraction: m }) },
  { id: 'galaxy', label: 'Galaxy', comp: 'Galaxy', colors: ['Star tint', 'Sky'], defaults: ['#a78bfa', '#05040f'], baseFrom: 'c2',
    props: (s, m) => ({ hueShift: hue(s.c1), saturation: 0.6, speed: s.speed, transparent: true, mouseInteraction: m, mouseRepulsion: m }) },
  { id: 'waves', label: 'Line waves', comp: 'Waves', colors: ['Lines', 'Background'], defaults: ['#0f766e', '#ecfdf5'], baseFrom: 'c2',
    props: (s, m) => ({ lineColor: s.c1, backgroundColor: s.c2, speed: s.speed, mouseInteraction: m }) },
  { id: 'dots', label: 'Dot grid', comp: 'DotGrid', colors: ['Dots', 'Glow', 'Background'], defaults: ['#2f2a3a', '#f472b6', '#0d0b12'], baseFrom: 'c3',
    props: (s, m) => ({ baseColor: s.c1, activeColor: s.c2, mouseInteraction: m }) }
];

export const shaderDef = (id) => SHADERS.find((s) => s.id === id) || SHADERS[0];

export function shaderSettings(raw = {}) {
  const def = shaderDef(raw.id);
  const pick = (k, i) => safeColor(raw[k]) || def.defaults[i] || def.defaults[def.defaults.length - 1];
  const speed = Math.min(2, Math.max(0.1, Number.isFinite(+raw.speed) ? +raw.speed : 1));
  return { id: def.id, c1: pick('c1', 0), c2: pick('c2', 1), c3: pick('c3', 2), speed, interactive: raw.interactive !== false };
}

export function shaderBase(s) {
  const def = shaderDef(s.id);
  return def.base || s[def.baseFrom] || '#111111';
}

export function shaderIsDark(s) {
  const def = shaderDef(s.id);
  if (def.light) return false;
  return luminance(shaderBase(s)) < 0.5;
}

// Thumbnails use a still picture, because tons of moving ones at once would be too heavy.
export function shaderStill(s) {
  const def = shaderDef(s.id);
  const base = shaderBase(s);
  const used = def.colors.map((_, i) => s[`c${i + 1}`]);
  if (def.id === 'iridescence') return `linear-gradient(135deg, #ffffff, ${s.c1}, #e0f2fe, ${s.c1})`;
  if (used.length === 1) return `radial-gradient(120% 90% at 30% 20%, #ffffff55, transparent 60%), linear-gradient(135deg, ${s.c1}, ${base})`;
  return `radial-gradient(80% 60% at 20% 20%, color-mix(in srgb, ${used[0]} 70%, transparent), transparent 70%), radial-gradient(70% 60% at 85% 75%, color-mix(in srgb, ${used[1]} 60%, transparent), transparent 70%), ${base}`;
}
