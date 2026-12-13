// Journal, picture frames.
export const FRAMES = [
  { id: 'rounded', label: 'Rounded' },
  { id: 'sharp', label: 'Sharp' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'floating', label: 'Floating' },
  { id: 'taped', label: 'Taped' },
  { id: 'washi', label: 'Washi tape' },
  { id: 'scrapbook', label: 'Scrapbook' },
  { id: 'pinned', label: 'Pinned' },
  { id: 'emoji', label: 'Emoji corners' },
  { id: 'film', label: 'Film strip' },
  { id: 'stamp', label: 'Stamp' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'gold', label: 'Gold' },
  { id: 'sketch', label: 'Sketched' }
];

export const DECO_FRAMES = new Set(['taped', 'washi', 'scrapbook', 'pinned', 'emoji', 'film', 'stamp', 'gallery', 'gold', 'sketch']);

// The canvas gets its own list. I gave it Plain, Polaroid, and Border as the basics,
// then it borrows all the fun frames from above so I only write them once.
export const CANVAS_FRAMES = [
  { id: 'none', label: 'Plain' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'border', label: 'Border' },
  ...FRAMES.filter((f) => DECO_FRAMES.has(f.id))
];

export const FRAME_EMOJIS = ['✨', '🌸', '⭐', '💖', '🦋', '🍓', '🌿', '🎨', '🔥', '🌈', '🍄', '💫', '🌙', '🧶', '📸', '🖌️'];

// Pictures that are all perfectly straight look stiff, so I tilt them a little.
// These are fixed numbers and not random, so a picture does not jump around on reload.
const TILTS = [-1.6, 1.2, -0.7, 1.7, -1.1, 0.8, -1.8, 1.4];
export const tilt = (seed = 0, amount = 1) => TILTS[Math.abs(seed) % TILTS.length] * amount;

// This turns an id into a number, so each picture always gets the same seed.
export const seedOf = (s = '') => {
  let h = 0;
  for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
};
