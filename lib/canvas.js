// This is where you can put text, pictures, stickers, and shapes anywhere you want.
// I save positions as percentages, so it looks the same on a phone and a computer.
import { uid } from './presets';

// These are the choices for how tall the canvas is and where it goes.
export const CANVAS_HEIGHTS = [
  { id: 's', label: 'Short', ratio: 2.4 },
  { id: 'm', label: 'Medium', ratio: 1.6 },
  { id: 'l', label: 'Tall', ratio: 1 },
  { id: 'xl', label: 'Extra tall', ratio: 0.7 }
];

export const CANVAS_PLACES = [
  { id: 'top', label: 'Above your art' },
  { id: 'bottom', label: 'Below your art' }
];

// The stickers, shapes, and colours you can pick from.
export const STICKERS = [
  '🎨', '🖌️', '✏️', '🖍️', '🧶', '🧵', '🪡', '✂️', '📷', '🎞️', '🪴', '🌸',
  '🌻', '🌿', '🍄', '🦋', '🐝', '🐞', '🌙', '⭐', '✨', '🌈', '☁️', '🔥',
  '💖', '💚', '💛', '💜', '🫶', '😊', '😎', '🥰', '🎵', '🎸', '🎹', '📚',
  '☕', '🍓', '🍋', '🧁', '🎀', '🧸', '🏳️‍🌈', '🌊', '🐱', '🐶', '🐸', '👀'
];

export const SHAPES = [
  { id: 'rect', label: 'Box' },
  { id: 'circle', label: 'Circle' },
  { id: 'tape', label: 'Tape' },
  { id: 'line', label: 'Line' }
];

export const SWATCHES = ['#111111', '#ffffff', '#147f53', '#0e7490', '#4f46e5', '#db2777', '#ea580c', '#ca8a04', '#fde68a', '#bbf7d0', '#fbcfe8', '#bae6fd'];

// Some safety checks. I only allow real colour codes, and pictures from https or image data.
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const safeColor = (c, fallback = '') => (typeof c === 'string' && /^#[0-9a-f]{3,8}$/i.test(c) ? c : fallback);
export const safeImage = (u) => (typeof u === 'string' && (/^https:\/\//i.test(u) || /^data:image\//i.test(u)) ? u : '');

// I keep the numbers in a normal range, so a bad save can't break your page.
export function cleanElement(el) {
  if (!el || typeof el !== 'object' || !el.id) return null;
  return {
    ...el,
    x: clamp(+el.x || 0, -50, 100),
    y: clamp(+el.y || 0, -50, 100),
    w: clamp(+el.w || 20, 2, 150),
    rot: clamp(+el.rot || 0, -180, 180),
    opacity: clamp(el.opacity == null ? 1 : +el.opacity, 0.05, 1),
    size: clamp(+el.size || 4, 0.8, 30)
  };
}

// These four functions make a new text, picture, sticker, or shape.
export function newText(kind = 'heading', at = {}) {
  const base = { id: uid(), type: 'text', x: 8, y: 10, rot: 0, opacity: 1, color: '', bg: '', align: 'left', bold: false, italic: false, ...at };
  if (kind === 'heading') return { ...base, text: 'Your heading', font: '', size: 7, w: 60, bold: true, role: 'heading' };
  if (kind === 'sub') return { ...base, text: 'A little more about this', font: '', size: 3.6, w: 50, role: 'heading' };
  if (kind === 'note') return { ...base, text: 'made with love ♡', font: 'Caveat', size: 4.5, w: 36, rot: -4 };
  return { ...base, text: 'Write something here. Click to edit.', font: '', size: 2.2, w: 40 };
}

export function newImage(img, at = {}) {
  return { id: uid(), type: 'image', url: img.url, path: img.path || null, alt: img.title || 'Artwork', x: 30, y: 20, w: 30, rot: 0, opacity: 1, radius: 12, shadow: true, frame: 'none', ...at };
}

export function newSticker(emoji, at = {}) {
  return { id: uid(), type: 'sticker', emoji, x: 45, y: 40, w: 10, size: 9, rot: 0, opacity: 1, ...at };
}

export function newShape(shape, at = {}) {
  const ratio = { rect: 0.66, circle: 1, tape: 0.28, line: 0.03 }[shape] ?? 1;
  const color = { rect: '#bbf7d0', circle: '#fde68a', tape: '#fbcfe8', line: '#111111' }[shape] || '#bbf7d0';
  return { id: uid(), type: 'shape', shape, x: 35, y: 35, w: shape === 'line' ? 40 : shape === 'tape' ? 18 : 22, ratio, color, radius: 16, rot: shape === 'tape' ? -6 : 0, opacity: shape === 'tape' ? 0.85 : 1, ...at };
}

// So you don't start with a blank page, I build a little collage from your name and art.
export function seedCanvas(design) {
  const c = design.content || {};
  const els = [
    newText('heading', { text: c.name || 'Your name', x: 6, y: 5, w: 70 }),
    newText('note', { text: c.tagline || 'things I made', x: 8, y: 15, w: 60, rot: -2 })
  ];
  const spots = [
    { x: 6, y: 28, w: 40, rot: -3 }, { x: 52, y: 24, w: 38, rot: 4 },
    { x: 10, y: 62, w: 34, rot: 2 }, { x: 50, y: 60, w: 40, rot: -2 }
  ];
  (design.images || []).slice(0, 4).forEach((img, i) => els.push(newImage(img, spots[i])));
  els.push(newSticker('✨', { x: 84, y: 6, size: 8, w: 8 }));
  els.push(newShape('tape', { x: 18, y: 26, w: 14 }));
  return els;
}


// The custom backgrounds.
export const EMOJI_BACKGROUNDS = ['🌸', '🧶', '🎨', '⭐', '🍓', '🌿', '🦋', '☁️', '💚', '✨', '🍄', '🌈'];

// This checks how bright a colour is, so I know if the background is dark.
export function luminance(hex) {
  const h = (safeColor(hex, '#ffffff')).replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  const r = parseInt(v.slice(0, 2), 16), g = parseInt(v.slice(2, 4), 16), b = parseInt(v.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

// I draw two emojis on a small square and repeat it to make a pattern.
function emojiTile(emoji, size, faded) {
  const s = { s: 44, m: 64, l: 96 }[size] || 64;
  const f = Math.round(s * 0.42);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}"><g opacity="${faded ? 0.45 : 1}" font-size="${f}" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif"><text x="${s * 0.08}" y="${s * 0.46}">${emoji}</text><text x="${s * 0.58}" y="${s * 0.96}">${emoji}</text></g></svg>`;
  return { url: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, s };
}

// This handles colour, gradient, picture, and emoji backgrounds.
export function customBackground(bg = {}) {
  const color = safeColor(bg.color, '#eefaf3');
  if (bg.type === 'gradient') {
    const c2 = safeColor(bg.color2, '#e6f0ff');
    const angle = Math.round(+bg.angle || 135);
    return { css: `linear-gradient(${angle}deg, ${color} 0%, ${c2} 100%)`, dark: (luminance(color) + luminance(c2)) / 2 < 0.5 };
  }
  if (bg.type === 'image') {
    const url = safeImage(bg.url);
    if (!url) return { css: color, dark: luminance(color) < 0.5 };
    const fade = Math.min(0.85, Math.max(0, +bg.fade || 0));
    const tint = bg.fadeTone === 'light' ? '255,255,255' : '0,0,0';
    const layer = `url("${url.replace(/"/g, '%22').replace(/[\n\r]/g, '')}")`;
    const pic = bg.fit === 'tile' ? `${layer} 0 0/280px auto repeat` : `${layer} center/cover no-repeat`;
    return {
      css: `linear-gradient(rgba(${tint},${fade}), rgba(${tint},${fade})), ${pic}, ${color}`,
      dark: bg.fadeTone === 'light' ? false : fade >= 0.35
    };
  }
  if (bg.type === 'emoji') {
    const emoji = typeof bg.emoji === 'string' && bg.emoji.length <= 16 ? bg.emoji.replace(/[<>&"]/g, '') : '🌸';
    const { url, s } = emojiTile(emoji, bg.size, bg.faded !== false);
    return { css: `${url} 0 0/${s}px ${s}px repeat, ${color}`, dark: luminance(color) < 0.5 };
  }
  return { css: color, dark: luminance(color) < 0.5 };
}
