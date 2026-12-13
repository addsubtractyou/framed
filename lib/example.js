import { MAX_SLOTS } from './presets';
import { SAMPLE_IMAGES } from './samples';

// A finished design used by the landing page and /example.
export function exampleDesign(overrides = {}) {
  const images = SAMPLE_IMAGES.map(({ credit, ...img }) => ({ ...img, path: null }));
  const slots = Array(MAX_SLOTS).fill(null).map((_, i) => images[i]?.id || null);
  const base = {
    id: 'example', slug: 'example', title: 'Example', template: 'showcase', published: true,
    theme: { background: 'white', font: 'clean', accent: '#147f53', frame: 'rounded', spacing: 'normal', headingSize: 'm', captions: true, hoverZoom: true, linkStyle: 'both', linkColors: true },
    content: {
      name: 'Maya Lin',
      tagline: 'Crochet, embroidery and paint, made after school in Brampton',
      about: "I'm 16 and I've been making things since I learned to crochet from my grandma. Most of what I make goes to friends and family, and I love trying new patterns. Message me if you want to swap tips!",
      contact: 'hello@example.com',
      commissions: true,
      links: [{ label: '', url: 'instagram.com' }, { label: '', url: 'tiktok.com' }, { label: '', url: 'pinterest.com' }, { label: '', url: 'ravelry.com' }]
    },
    slots, images
  };
  return { ...base, ...overrides, theme: { ...base.theme, ...(overrides.theme || {}) }, content: { ...base.content, ...(overrides.content || {}) } };
}
