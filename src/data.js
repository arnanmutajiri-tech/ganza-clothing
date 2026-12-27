// The four eyes. eye = centre of the iris in the portrait (0..1) and its radius as a share of the picture height.
// Each one opens onto its own ring, rail and rooftop, and its own five pieces (see SETS below).
export const ANIMALS = [
  { id: 'gorilla', name: 'Silverback', eye: [0.5458, 0.4230, 0.0138], glow: [0.62, 0.36, 0.14], line: 'Browns, black and amber.' },
  { id: 'leopard', name: 'Leopard', eye: [0.5650, 0.3823, 0.0269], glow: [0.36, 0.44, 0.17], line: 'Moss, black and gold.' },
  { id: 'lion', name: 'Lion', eye: [0.5573, 0.4217, 0.0179], glow: [0.60, 0.13, 0.10], line: 'Oxblood and sand.' },
  { id: 'crane', name: 'Crowned crane', eye: [0.4895, 0.4286, 0.0193], glow: [0.32, 0.50, 0.66], line: 'Ice blue, white and ink.' }
];

// Prices in RWF, one per kind of piece.
export const PRICE = { tee: 10000, joggers: 12000, hoodie: 15000, jacket: 15000, sweats: 15000, jeans: 15000, bomber: 20000, cap: 5000 };
// Set to false once the clothes are in stock: the word "Pre-order" disappears everywhere.
export const PREORDER = true;
// Orders go to this WhatsApp number, with country code and no plus sign.
export const WHATSAPP = '250794421175';

export const CLOTH = { tee: 'Heavy cotton', joggers: 'Brushed cotton', hoodie: 'Brushed cotton', jacket: 'Coach jacket', sweats: 'Wide leg, brushed cotton', jeans: 'Baggy denim', bomber: 'Satin', cap: 'Washed cotton' };
const LETTERS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
export const SIZES = { tee: LETTERS, joggers: LETTERS, hoodie: LETTERS, jacket: LETTERS, sweats: LETTERS, bomber: LETTERS, jeans: ['28', '30', '32', '34', '36', '38'], cap: ['One size'] };
export const money = n => 'RWF ' + n.toLocaleString('en-US');

// hero = the side with the big artwork, other = the opposite side, field = the colour behind it, sw = its swatch,
// art = number of the drawing (shown when you point at the tile).
// The other colours of a piece are in MORE below.
const P = (id, kind, name, colour, sw, field, glow, about, x = {}) => ({ id, kind, name, colour, sw, field, glow, about, price: PRICE[kind], hero: id, other: kind === 'cap' ? null : `${id}-b`, ...x });

const gorilla = [
  P('claw', 'bomber', 'Ink claw bomber', 'Black', '#17171a', '#b08a63', [0.58, 0.38, 0.22], 'Satin, with the clawed silverback stitched across the whole back in one single thread. The name sits small on the chest.', { hero: 'gorilla-back', other: 'gorilla-front' }),
  P('fire', 'hoodie', 'Fur on fire hoodie', 'Brown', '#4d3325', '#dc9a45', [0.70, 0.38, 0.12], 'He is not angry. This is just how warm he runs. Printed big on the back, the name small on the chest.', { art: 10 }),
  P('archer', 'tee', 'Silverback archer tee', 'Brown', '#4d3325', '#cbb197', [0.52, 0.36, 0.24], 'He put the banana down and picked up a bow. Full back print in silver and amber inks, the A mark small on the chest.', { art: 1 }),
  P('s6', 'tee', 'Amber chrome tee', 'Black', '#1a1a1b', '#6b4527', [0.68, 0.42, 0.14], 'Graffiti letters poured in amber, with an arrowhead where the tail should be.', { art: 6, other: 'back' }),
  P('gsweats', 'sweats', 'Claw baggy sweats', 'Brown', '#4d3325', '#e2d3bf', [0.48, 0.32, 0.20], 'Wide from the hip down. The clawed head sits above the knee, the name is stitched on the back pocket.')
];
const leopard = [
  P('hills', 'bomber', 'Thousand hills bomber', 'Moss', '#434b30', '#c9a544', [0.42, 0.46, 0.18], 'An archer on the top of a volcano, the sun behind, and hills all the way down. Stitched on satin.', { art: 12 }),
  P('s9', 'tee', 'Racing tee', 'Black', '#1a1a1b', '#dc9f1f', [0.62, 0.46, 0.10], 'A horse at full speed, the name holding on behind it, and a zigzag line for the road.', { art: 9, other: 'front' }),
  P('kid', 'tee', 'Gorilla kid tee', 'Moss', '#434b30', '#9aa27a', [0.40, 0.46, 0.22], 'Bomber jacket, rolled jeans, first bow. He is going to be a problem in ten years.', { art: 11 }),
  P('mjog', 'joggers', 'Ink slash joggers', 'Moss', '#434b30', '#d8cfae', [0.44, 0.46, 0.24], 'Soft inside, cuffed at the ankle. The name stitched on the thigh and the clawed head on the back pocket.'),
  P('mcap', 'cap', 'Ink slash cap', 'Moss', '#434b30', '#5d6540', [0.36, 0.42, 0.20], 'Washed cotton with the inked name stitched on the front.')
];
const lion = [
  P('centaur', 'bomber', 'Centaur bomber', 'Oxblood', '#641d23', '#cdb089', [0.62, 0.14, 0.12], 'Half horse, all aim, and a mane any lion would respect. Sagittarius stitched across the satin.', { art: 2, other: 'lion-front' }),
  P('slash', 'tee', 'Ink slash tee', 'Sand', '#ccb28c', '#8e2f33', [0.58, 0.40, 0.26], 'The name in one breath of ink, with the arrow straight through it. Printed across the front.', { art: 4 }),
  P('lhood', 'hoodie', 'Ink slash hoodie', 'Oxblood', '#641d23', '#e0cba6', [0.60, 0.12, 0.12], 'Deep colour, deep hood. The name goes across the whole back in bone white.'),
  P('twotone', 'sweats', 'Side panel sweats', 'Oxblood', '#641d23', '#b98d63', [0.55, 0.12, 0.10], 'One colour down the middle, darker down the sides, and the name running down the leg.'),
  P('clawox', 'tee', 'Ink claw tee', 'Oxblood', '#641d23', '#c4483b', [0.58, 0.14, 0.12], 'Three scratches and he did not blink. One flat print in bone white, big on the back.', { art: 5 })
];
const crane = [
  P('orbit', 'bomber', 'Arrow orbit bomber', 'Ice blue', '#a9c9dd', '#2c4157', [0.36, 0.54, 0.70], 'Tall letters and an arrow that went all the way round the planet to come back. Stitched on satin.', { art: 8, other: 'crane-front' }),
  P('s3', 'tee', 'Star breaker tee', 'White', '#e9e7e2', '#7c9db4', [0.42, 0.56, 0.68], 'One arrow, one star, one of them loses. Full back print.', { art: 3, other: 'wfront' }),
  P('eye', 'tee', 'The eye tee', 'Ice blue', '#a9c9dd', '#e3e8ea', [0.34, 0.52, 0.66], 'The quiet one. The name inside an eye, dotted lashes, one star.', { art: 7 }),
  P('coach', 'jacket', 'Ink slash coach jacket', 'Light grey', '#c2c8cd', '#4d6a80', [0.44, 0.54, 0.62], 'A light jacket with snap buttons. The name is small on the chest and big on the back.', { hero: 'coach-b', other: 'coach' }),
  P('jeansice', 'jeans', 'Ink claw jeans', 'Ice wash', '#a5bccb', '#c8d6de', [0.40, 0.54, 0.64], 'Baggy, washed, long enough to stack on your shoes. The clawed head on one leg, the name on the back pocket.')
];
// These go with all four.
export const BASICS = [
  P('s2', 'hoodie', 'Centaur hoodie', 'Charcoal', '#3a3a3b', '#b5834a', [0.6, 0.4, 0.2], 'Sagittarius the way it should look: half horse, all aim. Printed across the whole back of the hoodie.', { art: 2, other: 'hoodie-front' }),
  P('s5', 'tee', 'Ink claw tee', 'White', '#e9e7e2', '#a5342e', [0.5, 0.5, 0.55], 'Three scratches and he did not blink. The GANZA head, printed big on the back.', { art: 5, other: 'wfront' }),
  P('joggers', 'joggers', 'Ink slash joggers', 'Black', '#1a1a1b', '#c9c3b6', [0.5, 0.5, 0.55], 'Soft inside, cuffed at the ankle. The name stitched on the thigh and the clawed head on the back pocket.'),
  P('jeans', 'jeans', 'Ink claw jeans', 'Washed black', '#2e2e30', '#8d9198', [0.5, 0.5, 0.55], 'Baggy, washed, long enough to stack on your shoes. The clawed head on one leg, the name on the back pocket.'),
  P('cap', 'cap', 'Ink slash cap', 'Black', '#1a1a1b', '#dcb06a', [0.5, 0.5, 0.55], 'Washed cotton with the inked name stitched on the front and one line of amber stitching round the brim.')
];
// What each eye opens onto, in the order of ANIMALS. The first piece must stay a bomber: it lands on the one in the rail photo.
export const SETS = [gorilla, leopard, lion, crane];
// The animal bombers: a smaller list, lower on the page.
export const ANIMAL_PIECES = [
  P('leopard', 'bomber', 'Leopard bomber', 'Moss', '#434b30', '#7c8660', [0.40, 0.48, 0.22], 'Moss satin that goes almost black in the shade, the way a leopard does. Amber eyes, stitched whiskers.', { hero: 'leopard-back', other: 'leopard-front' }),
  P('lion', 'bomber', 'Lion bomber', 'Oxblood', '#641d23', '#8e2f33', [0.62, 0.14, 0.14], 'Oxblood satin with a full mane across the shoulders. The quietest face in the list, and the loudest jacket.', { hero: 'lion-back', other: 'lion-front' }),
  P('crane', 'bomber', 'Crane bomber', 'Ice blue', '#b4d0df', '#a9c3d3', [0.42, 0.62, 0.78], 'Ice blue satin with a grey crowned crane mid-turn, its crown in gold thread.', { hero: 'crane-back', other: 'crane-front' })
];
const ALL = [...SETS.flat(), ...BASICS, ...ANIMAL_PIECES];
// Colours to choose from. sw = the swatch, field = the colour behind the piece.
const DYE = {
  Black: ['#1a1a1b', '#b5a893'], White: ['#e9e7e2', '#7c8fa1'], Blue: ['#1c3270', '#c3cfdf'], Grey: ['#b4b6ba', '#59626d'], Brown: ['#4d3325', '#dcb37a'], Moss: ['#434b30', '#cdb673'],
  Oxblood: ['#641d23', '#cdb089'], 'Ice blue': ['#a9c9dd', '#2c4157'], 'Ice wash': ['#a5bccb', '#c8d6de'], 'Washed black': ['#2e2e30', '#8d9198'], 'Blue denim': ['#40587a', '#d5cbb8']
};
// What each piece can also be ordered in: colour, picture of the main side, picture of the other side (img/g-<name>.webp).
// To drop a colour, delete its line. To add one, make its pictures with tools/colours.py first.
const legs = (n, c, w) => [c, `${n}-${w}`, `${n}-${w}-b`];
const MORE = {
  claw: [['Moss', 'claw-moss', 'leopard-front'], ['Oxblood', 'claw-oxblood', 'lion-front'], ['Ice blue', 'claw-ice', 'crane-front']],
  hills: [['Black', 'hills-black', 'gorilla-front'], ['Oxblood', 'hills-oxblood', 'lion-front'], ['Ice blue', 'hills-ice', 'crane-front']],
  centaur: [['Black', 'centaur-black', 'gorilla-front'], ['Moss', 'centaur-moss', 'hills-b']],
  orbit: [['Black', 'orbit-black', 'gorilla-front'], ['Moss', 'orbit-moss', 'hills-b'], ['Oxblood', 'orbit-oxblood', 'lion-front']],
  fire: [['Black', 'fire-black', 'hoodfront-black'], ['Blue', 'fire-blue', 'hoodfront-blue'], ['Moss', 'fire-moss', 'hoodfront-moss']],
  lhood: [['Black', 'lhood-black', 'hoodfront-black'], ['Blue', 'lhood-blue', 'hoodfront-blue'], ['Moss', 'lhood-moss', 'hoodfront-moss']],
  s2: [['Brown', 's2-brown', 'fire-b'], ['Blue', 's2-blue', 'hoodfront-blue']],
  archer: [['Black', 'archer-black', 'front'], ['Blue', 'archer-blue', 'plainfront-blue'], ['Moss', 'archer-moss', 'plainfront-moss']],
  s6: [['Blue', 's6-blue', 'plainback-blue'], ['White', 's6-white', 'wback'], ['Brown', 's6-brown', 'plainback-brown']],
  s9: [['Blue', 's9-blue', 'plainfront-blue'], ['White', 's9-white', 'wfront'], ['Moss', 's9-moss', 'plainfront-moss']],
  kid: [['Black', 'kid-black', 'back'], ['Blue', 'kid-blue', 'plainback-blue'], ['White', 'kid-white', 'wback']],
  slash: [['Black', 'slash-black', 'back'], ['Blue', 'slash-blue', 'plainback-blue'], ['White', 'slash-white', 'wback']],
  eye: [['Black', 'eye-black', 'back'], ['Blue', 'eye-blue', 'plainback-blue'], ['White', 'eye-white', 'wback']],
  s3: [['Black', 's3-black', 'front'], ['Blue', 's3-blue', 'plainfront-blue'], ['Ice blue', 's3-ice', 'plainfront-ice']],
  clawox: [['Black', 'claw5-black', 'front'], ['Blue', 'claw5-blue', 'plainfront-blue'], ['White', 's5', 'wfront']],
  s5: [['Black', 'claw5-black', 'front'], ['Blue', 'claw5-blue', 'plainfront-blue'], ['Oxblood', 'clawox', 'clawox-b']],
  gsweats: [legs('gsweats', 'Black', 'black'), legs('gsweats', 'Blue', 'blue'), legs('gsweats', 'Grey', 'grey')],
  twotone: [legs('twotone', 'Black', 'black'), legs('twotone', 'Blue', 'blue'), legs('twotone', 'Grey', 'grey')],
  mjog: [['Black', 'joggers', 'joggers-b'], legs('jog', 'Blue', 'blue'), legs('jog', 'Grey', 'grey')],
  joggers: [['Moss', 'mjog', 'mjog-b'], legs('jog', 'Blue', 'blue'), legs('jog', 'Grey', 'grey')],
  jeansice: [['Washed black', 'jeans', 'jeans-b'], legs('jeans', 'Blue denim', 'blue')],
  jeans: [['Ice wash', 'jeansice', 'jeansice-b'], legs('jeans', 'Blue denim', 'blue')],
  coach: [['Black', 'coach-black-b', 'coach-black'], ['Blue', 'coach-blue-b', 'coach-blue']],
  mcap: [['Black', 'cap'], ['Blue', 'cap-blue'], ['Oxblood', 'cap-oxblood']],
  cap: [['Moss', 'mcap'], ['Blue', 'cap-blue'], ['Oxblood', 'cap-oxblood']]
};
// Every colour of a piece, its own first. A colour is the same piece with other pictures; the 3D shape (depth) stays the first one's.
export const colours = p => p.all ||= [p, ...(MORE[p.id] || []).map(([colour, hero, other = null]) => ({ ...p, colour, sw: DYE[colour][0], field: DYE[colour][1], hero, other, art: undefined, depth: [p.hero, p.other], key: `${p.id}/${colour}` }))];
// byId('kid') is the piece in its own colour, byId('kid', 'Blue') the same piece in blue.
export const byId = (id, colour) => { const p = ALL.find(x => x.id === id); return p && colour ? colours(p).find(x => x.colour === colour) : p; };

// Drop a clip here and it plays over that stretch of the film, driven by the scroll.
// from/to are the same 0..1 film positions used in film.js, e.g. { from: 0.02, to: 0.30, src: 'media/v1.mp4' }.
export const CLIPS = [];

export const FACTS = {
  gorilla: { h: 'Mountain gorilla', rw: 'Ingagi', x: '50%', t: 'There are about 1,063 left on earth, and every one of them lives where Rwanda, Uganda and Congo meet. In 1989 there were far fewer. They are coming back.', src: 'https://news.mongabay.com/2026/04/amid-conflict-and-poaching-tech-helps-boost-mountain-gorilla-numbers/', by: 'Mongabay' },
  leopard: { h: 'Leopard', rw: 'Ingwe', x: '50%', t: 'One of the Big Five in Akagera, and the one most visitors never see. It saw you, though.', src: 'https://www.newtimes.co.rw/article/37750/news/tourism/how-akageras-big-five-are-making-a-comeback', by: 'The New Times' },
  lion: { h: 'Lion', rw: 'Intare', x: '50%', t: 'Gone from Akagera for more than 15 years. In 2015 seven were brought in from South Africa, and the roar came back.', src: 'https://www.africanparks.org/node/165', by: 'African Parks' },
  crane: { h: 'Grey crowned crane', rw: 'Umusambi', x: '52%', t: 'The bird with its own crown. The latest national count found 1,438 of them in Rwanda.', src: 'https://atta.travel/resource/rwanda-s-grey-crowned-crane-population-reaches-nearly-1-500.html', by: 'ATTA' }
};
