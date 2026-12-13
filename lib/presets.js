// Everything a design can be styled with lives here, so adding a new
// background, font pair, template or preset is a one-line change.

export const MAX_SLOTS = 8;

export const TEMPLATES = [
  { id: 'showcase', label: 'Showcase', slots: 7, hint: 'Your favourite piece big, then a grid of the rest' },
  { id: 'gallery', label: 'Gallery', slots: 8, hint: 'A clean wall of work, centred heading' },
  { id: 'spotlight', label: 'Spotlight', slots: 4, hint: 'Full-width cover, then a story per piece' },
  { id: 'minimal', label: 'Minimal', slots: 6, hint: 'About on the left, large pieces on the right' },
  { id: 'freeform', label: 'Free canvas', slots: 0, hint: 'A blank page. Put text, art and stickers anywhere' }
];

// dark: text on this background should be light
export const BACKGROUNDS = [
  { id: 'white', label: 'White', css: '#ffffff' },
  { id: 'mint', label: 'Mint', css: '#eefaf3' },
  { id: 'cream', label: 'Cream', css: '#fbf7ef' },
  { id: 'sage', label: 'Sage', css: '#dfeee2' },
  { id: 'blush', label: 'Blush', css: '#fdeef0' },
  { id: 'sky', label: 'Sky', css: '#eaf4fd' },
  { id: 'fresh', label: 'Fresh', css: 'linear-gradient(135deg,#e8fbf1 0%,#e6f0ff 100%)' },
  { id: 'peach', label: 'Peach', css: 'linear-gradient(135deg,#fff1e6 0%,#ffe1ec 100%)' },
  { id: 'dots', label: 'Paper dots', css: 'radial-gradient(#d9d2c3 1.2px, transparent 1.3px) 0 0/18px 18px, #fbf7ef' },
  { id: 'grid', label: 'Grid paper', css: 'linear-gradient(#e3efe7 1px,transparent 1px) 0 0/24px 24px, linear-gradient(90deg,#e3efe7 1px,transparent 1px) 0 0/24px 24px, #ffffff' },
  { id: 'forest', label: 'Forest', css: '#0f2e22', dark: true },
  { id: 'ink', label: 'Ink', css: '#15161a', dark: true },
  { id: 'lagoon', label: 'Lagoon', css: 'linear-gradient(120deg,#d9f99d,#a7f3d0,#bae6fd,#a7f3d0)', animated: true },
  { id: 'sunset', label: 'Sunset glow', css: 'linear-gradient(120deg,#fde68a,#fca5a5,#f9a8d4,#c4b5fd)', animated: true },
  { id: 'aurora', label: 'Aurora', css: 'linear-gradient(120deg,#0b3d2e,#14532d,#0e7490,#1e3a8a,#14532d)', dark: true, animated: true },
  { id: 'night', label: 'Night bloom', css: 'linear-gradient(120deg,#1e1b4b,#4c1d95,#831843,#1e1b4b)', dark: true, animated: true }
];

export const FONTS = [
  { id: 'clean', label: 'Clean', heading: 'Outfit', body: 'Inter' },
  { id: 'elegant', label: 'Elegant', heading: 'Playfair Display', body: 'Inter' },
  { id: 'bold', label: 'Bold serif', heading: 'DM Serif Display', body: 'Outfit' },
  { id: 'friendly', label: 'Friendly', heading: 'Poppins', body: 'Poppins' },
  { id: 'playful', label: 'Playful', heading: 'Fredoka', body: 'Poppins' },
  { id: 'handmade', label: 'Handmade', heading: 'Caveat', body: 'Poppins' },
  { id: 'studio', label: 'Studio', heading: 'Space Grotesk', body: 'Space Grotesk' },
  { id: 'marker', label: 'Marker', heading: 'Permanent Marker', body: 'Patrick Hand' },
  { id: 'notebook', label: 'Notebook', heading: 'Shadows Into Light', body: 'Indie Flower' },
  { id: 'scrapbook', label: 'Scrapbook', heading: 'Amatic SC', body: 'Quicksand' },
  { id: 'romantic', label: 'Romantic', heading: 'Dancing Script', body: 'Lora' },
  { id: 'classic', label: 'Classic', heading: 'Cormorant Garamond', body: 'Lora' },
  { id: 'surf', label: 'Surf', heading: 'Pacifico', body: 'Quicksand' },
  { id: 'diner', label: 'Retro diner', heading: 'Lobster', body: 'Nunito' },
  { id: 'poster', label: 'Poster', heading: 'Bebas Neue', body: 'Nunito' },
  { id: 'magazine', label: 'Magazine', heading: 'Abril Fatface', body: 'Josefin Sans' },
  { id: 'bubbly', label: 'Bubbly', heading: 'Comfortaa', body: 'Quicksand' },
  { id: 'groovy', label: 'Groovy', heading: 'Righteous', body: 'Nunito' },
  { id: 'loud', label: 'Loud', heading: 'Bungee', body: 'Nunito' },
  { id: 'zine', label: 'Zine', heading: 'Special Elite', body: 'Special Elite' },
  { id: 'arcade', label: 'Pixel', heading: 'Press Start 2P', body: 'Nunito' }
];

export const ACCENTS = ['#147f53', '#0e7490', '#4f46e5', '#db2777', '#ea580c', '#ca8a04', '#18181b'];

export { FRAMES } from './frames';

export const SPACING = [
  { id: 'compact', label: 'Compact' },
  { id: 'normal', label: 'Normal' },
  { id: 'airy', label: 'Airy' }
];

export const HEADING_SIZES = [
  { id: 's', label: 'S' },
  { id: 'm', label: 'M' },
  { id: 'l', label: 'L' }
];

// A preset sets the whole look in one click.
export const PRESETS = [
  { id: 'fresh', label: 'Fresh start', theme: { background: 'white', font: 'clean', accent: '#147f53', frame: 'rounded', spacing: 'normal' } },
  { id: 'gallery-night', label: 'Gallery night', theme: { background: 'ink', font: 'elegant', accent: '#f5f5f4', frame: 'sharp', spacing: 'airy' } },
  { id: 'craft-fair', label: 'Craft fair', theme: { background: 'dots', font: 'handmade', accent: '#db2777', frame: 'polaroid', spacing: 'normal' } },
  { id: 'greenhouse', label: 'Greenhouse', theme: { background: 'sage', font: 'bold', accent: '#0f5139', frame: 'floating', spacing: 'normal' } },
  { id: 'lagoon', label: 'Lagoon', theme: { background: 'lagoon', font: 'playful', accent: '#0e7490', frame: 'floating', spacing: 'normal' } },
  { id: 'aurora', label: 'Aurora', theme: { background: 'aurora', font: 'studio', accent: '#a7f3d0', frame: 'rounded', spacing: 'airy' } },
  { id: 'sketchbook', label: 'Sketchbook', theme: { background: 'grid', font: 'friendly', accent: '#4f46e5', frame: 'sharp', spacing: 'compact' } },
  { id: 'sunset', label: 'Sunset', theme: { background: 'sunset', font: 'elegant', accent: '#9d174d', frame: 'polaroid', spacing: 'normal' } }
];

export const byId = (list, id) => list.find((x) => x.id === id) || list[0];

export const uid = () =>
  (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36);

export function slugify(s) {
  return (s || 'portfolio').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '')
    .trim().replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'portfolio';
}

export function newDesign({ title = 'My portfolio', name = '' } = {}) {
  return {
    id: uid(),
    slug: slugify(title),
    title,
    template: 'showcase',
    published: false,
    theme: { ...PRESETS[0].theme, headingSize: 'm', captions: true, hoverZoom: true },
    content: {
      name: name || 'Your name',
      tagline: 'Young artist and maker sharing my favourite pieces',
      about: 'Hi! I make things in my free time and this is where I keep my favourites. Every piece here was made by hand.',
      contact: '',
      commissions: false,
      links: []
    },
    slots: Array(MAX_SLOTS).fill(null),
    images: []
  };
}

// Picks a template that suits the number of pieces, a fresh preset, and fill
// every frame in order. Returns a new design object.
export function autoDesign(design) {
  const n = design.images.length;
  const template = n <= 4 ? 'spotlight' : n <= 6 ? (Math.random() < 0.5 ? 'minimal' : 'showcase') : (Math.random() < 0.5 ? 'gallery' : 'showcase');
  const choices = PRESETS.filter((p) => p.theme.background !== design.theme.background);
  const preset = choices[Math.floor(Math.random() * choices.length)];
  const slots = Array(MAX_SLOTS).fill(null);
  design.images.slice(0, MAX_SLOTS).forEach((img, i) => { slots[i] = img.id; });
  return { ...design, template, slots, theme: { ...design.theme, ...preset.theme, headingFont: '', bodyFont: '', textTone: 'auto', textColor: '', headingColor: '' } };
}

// Put images that are not on the page yet into empty frames.
export function fillEmptySlots(design) {
  const count = byId(TEMPLATES, design.template).slots;
  const placed = new Set(design.slots.filter(Boolean));
  const waiting = design.images.filter((img) => !placed.has(img.id));
  const slots = [...design.slots];
  for (let i = 0; i < count && waiting.length; i++) if (!slots[i]) slots[i] = waiting.shift().id;
  return { ...design, slots };
}
