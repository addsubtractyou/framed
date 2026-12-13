// Works out which app a link points to, so links can show that app's icon.
import { SOCIAL } from './socialIcons';

export const LINK_STYLES = [
  { id: 'both', label: 'Icon + name' },
  { id: 'icons', label: 'Icons only' },
  { id: 'names', label: 'Names only' }
];

const EMAIL = { id: 'email', label: 'Email', hex: '#ea4335', path: null };
const WEB = { id: 'web', label: 'Website', hex: null, path: null };

function hostOf(url) {
  const u = (url || '').trim();
  if (!u) return '';
  try {
    const full = /^[a-z][a-z0-9+.-]*:/i.test(u) ? u : `https://${u}`;
    return new URL(full).hostname.toLowerCase().replace(/^www\.|^m\./, '');
  } catch {
    return '';
  }
}

export function isEmail(url) {
  const u = (url || '').trim();
  return /^mailto:/i.test(u) || /^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(u);
}

// Returns { id, label, hex, path } for a link address. Unknown sites come
// back as a generic website, with the site name as the label.
export function detectPlatform(url) {
  if (isEmail(url)) return EMAIL;
  const host = hostOf(url);
  if (!host) return WEB;
  const hit = SOCIAL.find((s) => s.domains.some((d) => host === d || host.endsWith('.' + d)));
  if (hit) return hit;
  const name = host.split('.').slice(-2, -1)[0] || host;
  return { ...WEB, label: name.charAt(0).toUpperCase() + name.slice(1) };
}

// The text to show for a link: the name the artist typed, or the app's name.
export function linkLabel(link) {
  return (link?.label || '').trim() || detectPlatform(link?.url).label;
}

export function linkHref(url) {
  const u = (url || '').trim();
  if (!u) return '';
  if (isEmail(u)) return /^mailto:/i.test(u) ? u : `mailto:${u}`;
  if (/^https?:\/\//i.test(u)) return u;
  if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return ''; // no javascript: or other schemes, this is to prevent people from sneaking in a javascript link that runs malicious code.
  return `https://${u}`;
}

// Brand colours that are too close to the page colour fall back to the text colour.
export function iconColor(hex, dark) {
  if (!hex) return null;
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  if (dark && lum < 70) return null;
  if (!dark && lum > 200) return null;
  return hex;
}
