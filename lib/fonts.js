// Every font Framed can use. Each one is loaded in app/layout.js.
export const FONT_LIST = [
  { family: 'Inter', group: 'Simple' },
  { family: 'Outfit', group: 'Simple' },
  { family: 'Poppins', group: 'Simple' },
  { family: 'Nunito', group: 'Simple' },
  { family: 'Quicksand', group: 'Simple' },
  { family: 'Josefin Sans', group: 'Simple' },
  { family: 'Space Grotesk', group: 'Simple' },
  { family: 'Playfair Display', group: 'Fancy' },
  { family: 'DM Serif Display', group: 'Fancy' },
  { family: 'Cormorant Garamond', group: 'Fancy' },
  { family: 'Lora', group: 'Fancy' },
  { family: 'Abril Fatface', group: 'Fancy' },
  { family: 'Caveat', group: 'Handwritten' },
  { family: 'Indie Flower', group: 'Handwritten' },
  { family: 'Patrick Hand', group: 'Handwritten' },
  { family: 'Shadows Into Light', group: 'Handwritten' },
  { family: 'Amatic SC', group: 'Handwritten' },
  { family: 'Permanent Marker', group: 'Handwritten' },
  { family: 'Dancing Script', group: 'Script' },
  { family: 'Pacifico', group: 'Script' },
  { family: 'Lobster', group: 'Script' },
  { family: 'Fredoka', group: 'Fun' },
  { family: 'Comfortaa', group: 'Fun' },
  { family: 'Righteous', group: 'Fun' },
  { family: 'Bebas Neue', group: 'Fun' },
  { family: 'Bungee', group: 'Fun' },
  { family: 'Special Elite', group: 'Fun' },
  { family: 'Press Start 2P', group: 'Fun' }
];

export const FONT_GROUPS = ['Simple', 'Fancy', 'Handwritten', 'Script', 'Fun'];

const known = new Set(FONT_LIST.map((f) => f.family));
export const isFont = (family) => known.has(family);
export const fontStack = (family) => `"${isFont(family) ? family : 'Inter'}", ui-sans-serif, system-ui, sans-serif`;
