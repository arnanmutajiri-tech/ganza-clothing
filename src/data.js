// Animals: eye = centre of the iris in the portrait (0..1) and its radius as a share of the picture height.
export const ANIMALS = [
  { id: 'gorilla', name: 'Silverback', rw: 'Ingagi', eye: [0.5458, 0.4230, 0.0138], glow: [0.62, 0.36, 0.14], line: 'Black satin, silver thread, amber lining.' },
  { id: 'leopard', name: 'Leopard', rw: 'Ingwe', eye: [0.5650, 0.3823, 0.0269], glow: [0.36, 0.44, 0.17], line: 'Moss satin, spots cut and stitched by the patch.' },
  { id: 'lion', name: 'Lion', rw: 'Intare', eye: [0.5573, 0.4217, 0.0179], glow: [0.60, 0.13, 0.10], line: 'Oxblood satin, a mane in five shades of thread.' },
  { id: 'crane', name: 'Crowned crane', rw: 'Umusambi', eye: [0.4895, 0.4286, 0.0193], glow: [0.32, 0.50, 0.66], line: 'Ice satin, a crown in gold thread.' }
];

const BOMBER_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
export const PRODUCTS = [
  { id: 'gorilla', name: 'Silverback bomber', short: 'Silverback', kind: 'bomber', price: 85000, colour: 'Black', field: '#b9bdc2', glow: [0.55, 0.57, 0.62], hero: 'gorilla-back', other: 'gorilla-front',
    about: 'The one the whole line grew from. The silverback covers the full back, built up in satin patches and silver thread, with the name across his chest.' },
  { id: 'leopard', name: 'Leopard bomber', short: 'Leopard', kind: 'bomber', price: 85000, colour: 'Moss', field: '#7c8660', glow: [0.40, 0.48, 0.22], hero: 'leopard-back', other: 'leopard-front',
    about: 'Moss satin that goes almost black in the shade, the way a leopard does. Amber eyes, stitched whiskers, every spot its own patch.' },
  { id: 'lion', name: 'Lion bomber', short: 'Lion', kind: 'bomber', price: 85000, colour: 'Oxblood', field: '#8e2f33', glow: [0.62, 0.14, 0.14], hero: 'lion-back', other: 'lion-front',
    about: 'Oxblood satin with a full mane across the shoulders. The quietest face in the line, and the loudest jacket.' },
  { id: 'crane', name: 'Crane bomber', short: 'Crane', kind: 'bomber', price: 85000, colour: 'Ice blue', field: '#a9c3d3', glow: [0.42, 0.62, 0.78], hero: 'crane-back', other: 'crane-front',
    about: 'Ice blue satin with a grey crowned crane mid-turn. The crown is loose gold thread, so it catches light when you move.' },
  { id: 'tee', name: 'Silverback tee', short: 'Tee', kind: 'tee', price: 18000, field: '#c98a43', glow: [0.75, 0.45, 0.16], hero: 'tee', other: 'back',
    about: 'Heavy cotton, cut wide. The clawed silverback and the inked name under it, one flat screen print in bone white.' },
  { id: 'hoodie', name: 'Silverback hoodie', short: 'Hoodie', kind: 'hoodie', price: 38000, field: '#d6d3cc', glow: [0.60, 0.58, 0.55], hero: 'hoodie', other: 'hoodie-front',
    about: 'Charcoal brushed cotton with a deep hood. The clawed head takes up the back, and the name sits small on the chest.' },
  { id: 'cap', name: 'Name cap', short: 'Cap', kind: 'cap', price: 12000, field: '#6f7680', glow: [0.50, 0.54, 0.60], hero: 'cap',
    about: 'Washed black cotton, the name in raised puff embroidery, one line of amber stitching round the brim.' }
];
export const TINTS = {
  tee: [['Black', null, '#1a1a1b'], ['Moss', [0.36, 0.42, 0.24], '#3b4429'], ['Oxblood', [0.50, 0.11, 0.13], '#5a1a1e'], ['Night blue', [0.15, 0.23, 0.42], '#1e2a45']],
  hoodie: [['Charcoal', null, '#3a3a3b'], ['Moss', [0.36, 0.42, 0.24], '#3b4429'], ['Oxblood', [0.50, 0.11, 0.13], '#5a1a1e'], ['Night blue', [0.15, 0.23, 0.42], '#1e2a45']],
  cap: [['Black', null, '#1a1a1b'], ['Moss', [0.36, 0.42, 0.24], '#3b4429'], ['Oxblood', [0.50, 0.11, 0.13], '#5a1a1e'], ['Night blue', [0.15, 0.23, 0.42], '#1e2a45']]
};
export const SIZES = { bomber: BOMBER_SIZES, tee: BOMBER_SIZES, hoodie: BOMBER_SIZES, cap: ['One size'] };
export const money = n => 'RWF ' + n.toLocaleString('en-US');

// Drop a clip here and it plays over that stretch of the film, driven by the scroll.
// from/to are the same 0..1 film positions used in film.js, e.g. { from: 0.02, to: 0.30, src: 'media/v1.mp4' }.
export const CLIPS = [];

export const FACTS = {
  gorilla: { h: 'Ingagi', en: 'Mountain gorilla', x: '50%', t: 'There are about 1,063 left on earth, and every one of them lives where Rwanda, Uganda and Congo meet. In 1989 there were far fewer. They are coming back.', src: 'https://news.mongabay.com/2026/04/amid-conflict-and-poaching-tech-helps-boost-mountain-gorilla-numbers/', by: 'Mongabay' },
  leopard: { h: 'Ingwe', en: 'Leopard', x: '50%', t: 'One of the Big Five in Akagera, and the one most visitors never see. It saw you, though.', src: 'https://www.newtimes.co.rw/article/37750/news/tourism/how-akageras-big-five-are-making-a-comeback', by: 'The New Times' },
  lion: { h: 'Intare', en: 'Lion', x: '50%', t: 'Gone from Akagera for more than 15 years. In 2015 seven were brought in from South Africa, and the roar came back.', src: 'https://www.africanparks.org/node/165', by: 'African Parks' },
  crane: { h: 'Umusambi', en: 'Grey crowned crane', x: '52%', t: 'The bird with its own crown. The latest national count found 1,438 of them in Rwanda.', src: 'https://atta.travel/resource/rwanda-s-grey-crowned-crane-population-reaches-nearly-1-500.html', by: 'ATTA' }
};
// Second series: The Archer. art = the drawing itself, shown when you point at the tile.
const A = (n, name, field, other, about, extra) => ({ id: `s${n}`, art: `art-${n}`, name, short: name, kind: 'tee', price: 22000, colour: 'Black', field, glow: [0.5, 0.5, 0.55], hero: `s${n}`, other, about, ...extra });
export const ARCHER = [
  A(1, 'Silverback archer tee', '#565b66', 'front', 'He put the banana down and picked up a bow. Full back print in silver and amber inks, the A mark small on the chest.'),
  A(2, 'Centaur hoodie', '#b5834a', 'hoodie-front', 'Sagittarius the way it should look: half horse, all aim. Printed across the whole back of the charcoal hoodie.', { kind: 'hoodie', price: 42000, colour: 'Charcoal' }),
  A(3, 'Star breaker tee', '#c65a26', 'wfront', 'One arrow, one star, one of them loses. Full back print on white.', { colour: 'White' }),
  A(4, 'Ink slash tee', '#8d9198', 'wback', 'The name in one breath of ink, with the arrow straight through it. This is the GANZA wordmark.', { colour: 'White' }),
  A(5, 'Ink claw tee', '#a5342e', 'wfront', 'Three scratches and he did not blink. The GANZA head, printed big on the back of a white tee.', { colour: 'White' }),
  A(6, 'Amber chrome tee', '#3a2a1a', 'back', 'Graffiti letters poured in amber chrome, with an arrowhead where the tail should be.'),
  A(7, 'The eye tee', '#5e8291', 'back', 'The quiet one. The name inside an eye, dotted lashes, one star.'),
  A(8, 'Arrow orbit tee', '#c9c3b6', 'back', 'Tall white letters and an arrow that went all the way round the planet to come back.'),
  A(9, 'Racing tee', '#dc9f1f', 'front', 'A horse at full speed, the name holding on behind it, and a zigzag line for the road.'),
  A(10, 'Fur on fire tee', '#7a2d13', 'back', 'He is not angry. This is just how warm he runs.'),
  A(11, 'Gorilla kid tee', '#7098b3', 'back', 'Bomber jacket, rolled jeans, first bow. He is going to be a problem in ten years.'),
  A(12, 'Thousand hills tee', '#33463a', 'back', 'An archer on the top of a volcano, the sun behind, and hills all the way down.')
];
export const byId = id => PRODUCTS.find(p => p.id === id) || ARCHER.find(p => p.id === id);
