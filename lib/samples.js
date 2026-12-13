// Sample artwork used on the landing page, the example portfolio and the
// "Try with sample artwork" button.
const u = (id, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const SAMPLE_IMAGES = [
  { id: 's-1', url: u('photo-1723743640816-788bf81e0ce5'), title: 'Rainbow crochet panel', caption: 'Hand crocheted, about 40 hours', price: 'Gifted',
    credit: { name: 'Susan Wilkinson', page: 'https://unsplash.com/photos/a-multicolored-crochet-pattern-of-yarn-on-a-white-background-iAv_0HKZ4Wg' } },
  { id: 's-2', url: u('photo-1758522275317-bc285fab87f4'), title: 'Colour burst', caption: 'Acrylic on canvas', price: 'Work in progress',
    credit: { name: 'Vitaly Gariev', page: 'https://unsplash.com/photos/artist-painting-a-colorful-abstract-artwork-on-canvas-in7H9J6WTPI' } },
  { id: 's-3', url: u('photo-1753164725860-ffcd260b7b32'), title: 'First pot on the wheel', caption: 'Stoneware, still drying', price: 'Not for sale',
    credit: { name: 'Vitaly Gariev', page: 'https://unsplash.com/photos/hands-shape-a-clay-pot-on-a-pottery-wheel-BFBikYWtA9c' } },
  { id: 's-4', url: u('photo-1771585654998-23fe43d8b4c6'), title: 'Dill in green thread', caption: 'Embroidery hoop, 6 inch', price: 'Sold',
    credit: { name: 'Trương Tuyết Ly', page: 'https://unsplash.com/photos/embroidery-hoop-with-dill-pattern-and-green-threads-K9WpXfjppUw' } },
  { id: 's-5', url: u('photo-1471666875520-c75081f42081'), title: 'Sketchbook mornings', caption: 'Watercolour practice', price: '',
    credit: { name: 'Tim Arterbury', page: 'https://unsplash.com/photos/paint-brushes-next-to-drawing-book-and-water-color-palette-VkwRmha1_tI' } },
  { id: 's-6', url: u('photo-1771555739335-95ea325f29d2'), title: 'Bouquet hoop', caption: 'Satin stitch flowers', price: '$35',
    credit: { name: 'Trương Tuyết Ly', page: 'https://unsplash.com/photos/embroidery-hoop-with-a-floral-bouquet-design-1xP0ggIdRLk' } },
  { id: 's-7', url: u('photo-1758521233185-22c2ef47c54e'), title: 'Studio day', caption: 'Oil study in progress', price: 'Work in progress',
    credit: { name: 'Vitaly Gariev', page: 'https://unsplash.com/photos/a-woman-painting-on-an-easel-in-a-studio-B0LMNsQSXvE' } },
  { id: 's-8', url: u('photo-1595301390417-c66647b47e9f'), title: 'Yarn stash', caption: 'Picking colours for the next blanket', price: '',
    credit: { name: 'Karen Penroz', page: 'https://unsplash.com/photos/0TvE4CQ33_I' } }
];
