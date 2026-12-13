// Free stock photos people can drop into their page from the editor's
// "Stock photos" shelf. Every photo is free under the Unsplash License and
// credited on /credits. Grouped by kind of art so it is quick to browse.
import { SAMPLE_IMAGES } from './samples';
import { SHOWCASES } from './showcases';

const u = (id, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
const page = (slug) => `https://unsplash.com/photos/${slug}`;
const photo = (id, title, name, slug) => ({ id, url: u(id), title, credit: { name, page: page(slug) } });

// Photos that only live in the stock shelf (the rest are reused from the
// sample artwork and the three example pages).
export const EXTRA_STOCK = [
  { cat: 'drawing', ...photo('photo-1758521232721-da2be69f0b64', 'Portrait in pencil', 'Vitaly Gariev', 'person-drawing-a-face-in-a-sketchbook-with-pencils-OuJcIGnWCZI') },
  { cat: 'drawing', ...photo('photo-1726831662572-ea2bb962dc4f', 'Sketchbook page', 'Ojus Jaiswal', 'a-person-holding-a-pencil-and-drawing-on-a-book-7AsyksOfixY') },
  { cat: 'drawing', ...photo('photo-1534769685865-79ff20c8ad0c', 'Wolf sketch', 'charlesdeluvio', 'zwn97hXUsdg') },
  { cat: 'painting', ...photo('photo-1760818949656-6626166bcb68', 'Leaf and berries, watercolour', 'Yen Vu', 'watercolor-painting-of-a-leaf-and-berries-on-grass-n4w1XZaSrCk') },
  { cat: 'painting', ...photo('photo-1784652674762-49d0b3466d7a', 'Street mural', 'Baptiste Riethmann', 'a-person-walks-past-a-vibrant-street-art-mural-b8TdQit6Gu4') },
  { cat: 'painting', ...photo('photo-1755029458858-ed82172906c8', 'Wall portrait mural', 'Philippe Bontemps', 'street-art-mural-of-a-woman-and-colorful-graffiti-eQeLyb7aGb4') },
  { cat: 'craft', ...photo('photo-1756792339453-bc4aa26fc0cd', 'Beaded bracelets', 'engin akyurt', 'colorful-beaded-bracelets-arranged-in-rows-5Ebn-FS_CrY') },
  { cat: 'craft', ...photo('photo-1786052338200-c1b4bf482c8e', 'Seashell necklace', "César O'neill", 'elegant-golden-seashell-necklace-with-green-and-grey-stone-beads-Ta-GnW0eQcQ') },
  { cat: 'craft', ...photo('photo-1543334270-305dab05a6ab', 'Knit sweater', 'la crafter', 'brown-knit-sweater-IpJCzR5r7w8') },
  { cat: 'craft', ...photo('photo-1598871956091-1b9681ae2bf0', 'Knit textures', 'Anastasia Zhenina', 'mahjS9zuKRE') },
  { cat: 'craft', ...photo('photo-1534769549239-a38ef6ace900', 'Paper cutting', 'charlesdeluvio', 'b32_Ktyq8Bo') }
];

export const STOCK_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'painting', label: 'Painting' },
  { id: 'drawing', label: 'Drawing' },
  { id: 'photo', label: 'Photography' },
  { id: 'ceramics', label: 'Ceramics' },
  { id: 'craft', label: 'Crafts' }
];

const SAMPLE_CATS = { 's-1': 'craft', 's-2': 'painting', 's-3': 'ceramics', 's-4': 'craft', 's-5': 'painting', 's-6': 'craft', 's-7': 'painting', 's-8': 'craft' };
const SHOWCASE_CATS = { noor: 'ceramics', theo: 'photo', ines: 'painting' };

export const STOCK = [
  ...SAMPLE_IMAGES.map(({ id, url, title, credit }) => ({ id: `stock-${id}`, cat: SAMPLE_CATS[id] || 'craft', url, title, credit })),
  ...SHOWCASES.flatMap((s) => s.design.images.map(({ id, url, title, credit }) => ({ id: `stock-${id}`, cat: SHOWCASE_CATS[s.id], url, title, credit }))),
  ...EXTRA_STOCK.map((p) => ({ ...p, id: `stock-${p.id}` }))
];

export const stockIn = (cat) => (cat === 'all' ? STOCK : STOCK.filter((p) => p.cat === cat));
export const thumb = (url, w = 300) => url.replace('w=1200', `w=${w}`);
