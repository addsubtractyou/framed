// I created three fake artists so people can see what a finished page looks like.
// The photos are free under the Unsplash License and credited on the credits page.
// The people in the portraits are stock models, not real artists from the examples.
import { MAX_SLOTS } from './presets';

// I build the Unsplash image link and ask for a smaller size so it loads faster.
const u = (id, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
const page = (slug) => `https://unsplash.com/photos/${slug}`;

// I use this helper for every artwork, so each one keeps its photo credit.
const piece = (id, photo, title, caption, price, name, slug) =>
  ({ id, url: u(photo), title, caption, price, credit: { name, page: page(slug) } });

// My three pretend artists. Each one gets its own look to show off what you can change.
export const SHOWCASES = [
  // First is Noor, who makes ceramics.
  {
    id: 'noor', craft: 'Ceramics', blurb: 'Warm and quiet: washi-tape frames, Classic fonts, paper cream.',
    avatar: piece('noor-me', 'photo-1598815272841-4e85a77e0a67', 'Portrait for Noor Haddad', '', '', 'Vicky Hladynets', 'woman-in-black-and-white-shirt-holding-white-ceramic-round-plate-Bb7c5J3sHD0'),
    design: {
      template: 'showcase',
      theme: { background: 'cream', font: 'classic', accent: '#9a3412', frame: 'washi', spacing: 'airy', headingSize: 'l', captions: true, hoverZoom: true, showAvatar: true, linkStyle: 'both' },
      content: {
        name: 'Noor Haddad',
        tagline: 'Wheel-thrown stoneware from a garage studio in Mississauga',
        aboutTitle: 'About the studio',
        about: "I started on a secondhand wheel two summers ago and haven't stopped. Everything is thrown, trimmed and glazed by me, then fired at the community kiln on Saturdays. I make small batches of mugs, bowls and bud vases in earthy glazes.",
        workTitle: 'Recent firings',
        contact: 'noor@example.com', commissions: true,
        links: [{ label: '', url: 'instagram.com' }, { label: 'My shop', url: 'etsy.com' }, { label: '', url: 'pinterest.com' }]
      },
      images: [
        piece('n1', 'photo-1597696929736-6d13bed8e6a8', 'Speckled bud vases', 'Set of three, oatmeal glaze', '$48 set', 'Chloe Bolton', 'ceramic-vases-on-wooden-surface-R0qthXq3jec'),
        piece('n2', 'photo-1520408222757-6f9f95d87d5d', 'Bisque pair', 'Waiting for the glaze firing', 'Work in progress', 'Oshin Khandelwal', 'white-clay-vases-on-table-EQpXnijYejQ'),
        piece('n3', 'photo-1577576223085-3eb295cd414f', 'Breakfast bowls', 'Iron red rims, dishwasher safe', '$28 each', 'khloe arledge', 'assorted-bowls-on-brown-surface-ypi0l7vP0Vw'),
        piece('n4', 'photo-1597696929644-a2157a251a43', 'Garden mugs', 'Hand-painted, 350 ml', 'Sold out', 'Chloe Bolton', 'white-and-green-ceramic-floral-mugs-L_bXRw-bZ9I'),
        piece('n5', 'photo-1590605095243-072811dbe64c', 'Fresh off the wheel', 'Before trimming', '', 'Courtney Cook', 'person-holding-white-clay-pot-nXYmYO_-JUk'),
        piece('n6', 'photo-1493106641515-6b5631de4bb9', 'Pulling a tall form', 'Practising 30 cm cylinders', '', 'SwapnIl Dwivedi', 'person-molding-vase-w46tRF64qNc'),
        piece('n7', 'photo-1595351298020-038700609878', 'The wheel', 'Where most weekends go', '', 'Taylor Heery', 'pottery-wheel-with-clay-and-tools-ZSgWcW70cTs')
      ]
    }
  },
  // Second is Theo, a night photographer. I picked a dark moving background and film frames.
  {
    id: 'theo', craft: 'Night photography', blurb: 'Moody and cinematic: film-strip frames, Poster type, a moving Threads background.',
    avatar: piece('theo-me', 'photo-1676304917549-5c42b40779a2', 'Portrait for Theo Okafor', '', '', 'Sanket Mishra', 'a-man-holding-a-camera-in-his-hands-39Vd6gbEb60'),
    design: {
      template: 'gallery',
      theme: { background: 'shader', shader: { id: 'threads', c1: '#fde68a', c2: '#0b0d12', speed: 0.6, interactive: true }, font: 'poster', accent: '#facc15', frame: 'film', spacing: 'normal', headingSize: 'l', captions: true, hoverZoom: true, showAvatar: true, linkStyle: 'icons' },
      content: {
        name: 'Theo Okafor',
        tagline: 'City lights after dark, mostly on a borrowed camera',
        aboutTitle: 'Why night',
        about: "Cities look like a different place after 10 PM. I walk with a tripod and shoot long exposures of streets, towers and rain. Open for band photos, event shoots and print orders.",
        workTitle: 'Selected frames',
        contact: 'theo@example.com', commissions: true,
        links: [{ label: '', url: 'instagram.com' }, { label: '', url: 'vsco.co' }, { label: '', url: 'youtube.com' }, { label: '', url: 'flickr.com' }]
      },
      images: [
        piece('t1', 'photo-1703696381789-3ef203ddf609', 'Window seat', '35 mm, f/2, 1/30 s', 'Print $25', 'John Murphey', 'a-view-of-a-city-from-a-window-at-night-9H2QTYnF62A'),
        piece('t2', 'photo-1642919794897-146bf10bff9e', 'Glass towers', 'Long exposure, 4 s', 'Print $25', 'Dani', 'a-city-at-night-with-a-lot-of-tall-buildings-hCtNifCm2d4'),
        piece('t3', 'photo-1720387819129-5290ded9c395', 'Skyline, blue hour', 'Shot from the lake', 'Print $30', 'Victoria Tyur', 'a-city-skyline-is-lit-up-at-night-2fxnPxm8EV4'),
        piece('t4', 'photo-1625056760632-b9a1db341df4', 'Grey day study', 'Black and white series', '', 'Peijia Li', 'grayscale-photo-of-city-buildings-under-cloudy-sky-srBw1W7FZjQ'),
        piece('t5', 'photo-1608992204898-036ffc94095c', 'Last train stairs', 'Handheld, ISO 3200', '', 'Linda Christiansen', 'people-walking-on-stairs-during-night-time-IniXl0j9jcM'),
        piece('t6', 'photo-1619100222436-65bb02d45195', 'Office lights', 'Tripod on a parking deck', 'Print $25', 'Patrick Langwallner', 'high-rise-buildings-during-night-time-kVlDPxcLmNQ'),
        piece('t7', 'photo-1695868319541-6d4d1effb7ef', 'From the beach', 'Waves blurred at 8 s', '', 'Victor De Santiago', 'a-view-of-a-city-at-night-from-the-beach-lxVF3Cjrujw'),
        piece('t8', 'photo-1781460470077-0dbf06be67b1', 'Haze', 'Friday night downtown', 'Sold', 'Barney Goodman', 'crowded-street-at-night-under-hazy-streetlights-K8Rkh0yPsy0')
      ]
    }
  },
  // Third is Ines, a painter. I wanted this one bright, so I used gold frames and loud colours.
  {
    id: 'ines', craft: 'Painting', blurb: 'Bright and gallery-like: gold frames, Magazine type, a sunny grainy colour blend.',
    avatar: piece('ines-me', 'photo-1551180452-45cc5da51c3a', 'Portrait for Ines Moreau', '', '', 'Olga Guryanova', 'woman-leaning-and-smiling-on-table-while-holding-red-paint-brush-R7jwm9xtdmU'),
    design: {
      template: 'minimal',
      theme: { background: 'shader', shader: { id: 'grainient', c1: '#fff3e4', c2: '#fb7185', c3: '#fcd34d', speed: 0.5, interactive: true }, font: 'magazine', accent: '#be123c', frame: 'gold', spacing: 'airy', headingSize: 'l', captions: true, hoverZoom: true, showAvatar: true, linkStyle: 'icons', linkColors: true },
      content: {
        name: 'Ines Moreau',
        tagline: 'Loud colour, big canvases, acrylic and oil',
        aboutTitle: 'Hello',
        about: "I paint fast and in layers, usually with music way too loud. My work is about how colour feels before it looks like anything. Two pieces were in the regional youth art show this spring. Commissions open for spring.",
        workTitle: 'Paintings',
        contact: 'ines@example.com', commissions: true,
        links: [{ label: '', url: 'instagram.com' }, { label: '', url: 'tiktok.com' }, { label: '', url: 'artstation.com' }, { label: '', url: 'ko-fi.com' }]
      },
      images: [
        piece('i1', 'photo-1580566176138-daa588058b59', 'Greenhouse fever', 'Acrylic, 90 by 120 cm', '$420', 'Alexander Grey', 'green-purple-and-orange-abstract-painting-p203ekCK4Ac'),
        piece('i2', 'photo-1605721911519-3dfeb3be25e7', 'Primary noise', 'Acrylic on board', 'Sold', 'Jené Stephaniuk', 'red-blue-and-yellow-abstract-painting--MCrF6hnojU'),
        piece('i3', 'photo-1541680670548-88e8cd23c0f4', 'Spill', 'Oil and palette knife', '$350', 'Steve A Johnson', 'multicolored-painting-7lAz-CrlED0'),
        piece('i4', 'photo-1552250575-e508473b090f', 'Low tide', 'Mixed media', 'Shown at the youth art show', 'Josep Martins', 'orange-blue-and-white-artwork-nAsdr5DC2Ss'),
        piece('i5', 'photo-1558452337-ca6e53836504', 'Heat map', 'Acrylic, 60 by 60 cm', '$260', '冬城', 'blue-white-orange-and-red-abstract-painting-m7Cb4AnzKPc'),
        piece('i6', 'photo-1615184697985-c9bde1b07da7', 'Sunday', 'Study for a bigger piece', 'Work in progress', 'Mayur Deshpande', 'blue-yellow-and-red-abstract-painting-zZPeoLxLRyM')
      ]
    }
  }
];

// If the id is wrong, I just show the first example.
export const showcaseById = (id) => SHOWCASES.find((s) => s.id === id) || SHOWCASES[0];

// This turns an example into a full page. You can also swap the theme or text to remix it.
export function showcaseDesign(id, overrides = {}) {
  const s = showcaseById(id);
  // The credit info is only for the credits page, so I take it out here.
  const images = s.design.images.map(({ credit, ...img }) => ({ ...img, path: null }));
  // Then I put the pictures into the page slots in order.
  const slots = Array(MAX_SLOTS).fill(null).map((_, i) => images[i]?.id || null);
  return {
    id: `example-${s.id}`, slug: s.id, title: s.design.content.name, published: true,
    ...s.design, ...overrides,
    theme: { ...s.design.theme, ...(overrides.theme || {}) },
    content: { ...s.design.content, ...(overrides.content || {}) },
    images, slots
  };
}

// Finally, I collect every photo into one list so nobody gets left off the credits.
export const SHOWCASE_CREDITS = SHOWCASES.flatMap((s) => [
  { ...s.avatar, title: `${s.design.content.name} (portrait, stock model)` },
  ...s.design.images
]);
