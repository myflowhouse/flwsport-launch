/* FLWSPORT — example catalogue for Drop 001: The Uniform. All prices, inventory, fabric and dates are placeholders. */
window.FLW = window.FLW || {};

FLW.COLORS = {
  noir:  { name: 'Onyx',    hex: '#151515', note: 'Black' },
  bone:  { name: 'Bone',    hex: '#DDD5C8', note: 'Warm neutral' },
  rouge: { name: 'Oxblood', hex: '#941F2C', note: 'Deep red, shade pending approval' },
  blush: { name: 'Ballet',  hex: '#E5B8C1', note: 'Soft pink' }
};
FLW.COLOR_ORDER = ['noir', 'bone', 'rouge', 'blush'];
FLW.SIZES = ['XS', 'S', 'M', 'L', 'XL'];

FLW.DATES = {
  comingSoon: '2027-02-01',
  waitlist: '2027-02-08T09:00:00-05:00',
  reveal: '2027-02-12T09:00:00-05:00',
  memberPresale: '2027-02-19T09:00:00-05:00',
  publicPresale: '2027-02-22T09:00:00-05:00',
  launch: '2027-03-05T09:00:00-05:00',
  presaleShips: 'week of March 15, 2027'
};

const FAB = {
  rx:     { name: 'Studio stretch', comp: '75% nylon, 25% spandex', feel: 'Smooth, matte and stretchy, made to move with you on the FlowFormer and at the barre.' },
  sculpt: { name: 'Sculpt stretch', comp: 'Composition to be confirmed (separate supplier)', feel: 'A firmer hold for the deep V. Colour matched to the rest of the collection.' },
  tee:    { name: 'Tee stretch', comp: 'Composition to be confirmed', feel: 'A soft, fitted tee fabric. Colour matched to the rest of the collection.' }
};
FLW.FABRICS = FAB;

/* Collection 001 — 10 styles from the Studio Edit order (Jan 2027). Retail prices are placeholders.
   stock = units ordered per colour, by size (same for every colour). */
const BACK_TOP = 'Reflective silver flowhouse wordmark at the center back';
const BACK_BTM = 'Reflective silver flowhouse wordmark at the center back waistband';
FLW.PRODUCTS = [
  { id: 'everyday-bra', name: 'Everyday Bra', type: 'Halter bra', cat: 'tops', price: 58, fabric: 'rx', primary: 'noir', alt: 'blush', set: 'everyday', newRank: 3,
    sizes: { XS: 4, S: 9, M: 9, L: 5, XL: 3 },
    blurb: 'A halter triangle that ties at the neck, with a slim band across the back. Light and barely there.',
    details: ['Halter neck that ties behind', 'Triangle cups', 'Slim band across the back', 'Light support', BACK_TOP],
    fit: 'True to size. Tie the halter to adjust.', style: 'Wear with the Everyday Legging in the same shade for the full set.' },
  { id: 'sculpt-bra', name: 'Sculpt Bra', type: 'Deep V bra', cat: 'tops', price: 64, fabric: 'sculpt', primary: 'rouge', alt: 'bone', set: 'sculpt', newRank: 1,
    sizes: { XS: 0, S: 7, M: 8, L: 6, XL: 3 },
    blurb: 'A deep V at the front, wide straps and a low scoop back. Holds you without trying too hard.',
    details: ['Deep V neckline', 'Wide shoulder straps', 'Low scoop back', 'Medium support', BACK_TOP],
    fit: 'Offered in S to XL. Size up if you are between sizes.', style: 'With the Biker Short in Oxblood, white crew socks and loafers.' },
  { id: 'contour-tank', name: 'Contour Tank', type: 'V-neck halter tank', cat: 'tops', price: 62, fabric: 'rx', primary: 'bone', alt: 'noir', set: 'halter', newRank: 6,
    sizes: { XS: 3, S: 7, M: 7, L: 4, XL: 3 },
    blurb: 'A plunging V, a halter neck and bare shoulders. Fitted through the waist.',
    details: ['Deep V neckline', 'Halter neck', 'Open shoulders and back', 'Fitted, hits at the hip', BACK_TOP],
    fit: 'Close to the body. True to size.', style: 'Over the Biker Short, or tucked into the Studio Capri.' },
  { id: 'ballet-wrap', name: 'Ballet Wrap', type: 'Long-sleeve wrap', cat: 'tops', price: 98, fabric: 'rx', primary: 'blush', alt: 'noir', set: 'ballet', newRank: 9,
    sizes: { XS: 3, S: 7, M: 7, L: 4, XL: 3 },
    blurb: 'Borrowed from the rehearsal room. A deep crossover V, long sleeves and a cropped body.',
    details: ['Crossover V neckline', 'Long fitted sleeves', 'Cropped at the waist', 'Layers over any bra in the collection', BACK_TOP],
    fit: 'Fitted. True to size.', style: 'Over the Studio Racerback with the Classic Capri in Ballet.' },
  { id: 'backless-tee', name: 'Backless Tee', type: 'Open-back tee', cat: 'tops', price: 68, fabric: 'tee', primary: 'noir', alt: 'bone', set: 'openback', newRank: 2,
    sizes: { XS: 4, S: 8, M: 8, L: 4, XL: 0 },
    blurb: 'Simple from the front. A round open back and a slim band from behind.',
    details: ['Crew neck, short sleeves', 'Round open back with a slim band', 'Cropped at the waist', 'Offered in XS to L', 'Reflective silver flowhouse wordmark at the center back, on solid fabric above the opening'],
    fit: 'Fitted. Offered in XS to L.', style: 'With the Everyday Legging, or with straight-leg denim off duty.' },
  { id: 'studio-racerback', name: 'Studio Racerback', type: 'Scoop-neck racerback', cat: 'tops', price: 60, fabric: 'rx', primary: 'blush', alt: 'rouge', set: 'studio', newRank: 4,
    sizes: { XS: 3, S: 7, M: 7, L: 4, XL: 3 },
    blurb: 'A low scoop neck and a clean racer back, cropped at the waist.',
    details: ['Scoop neckline', 'Racer back that frees the shoulders', 'Cropped, sits at the waist', 'Light to medium support', BACK_TOP],
    fit: 'True to size.', style: 'With the Studio Capri for the full set, Ballet Wrap over the top.' },
  { id: 'studio-capri', name: 'Studio Capri', type: 'Wide-leg capri', cat: 'bottoms', price: 92, fabric: 'rx', primary: 'bone', alt: 'blush', set: 'halter', newRank: 7,
    sizes: { XS: 4, S: 9, M: 9, L: 5, XL: 3 },
    blurb: 'Fitted at the waist, then wide and easy to mid-calf. Made for flip-flops and ballet flats.',
    details: ['High rise', 'Wide, straight leg', 'Ends at mid-calf', 'Soft, relaxed drape', BACK_BTM],
    fit: 'Fitted at the waist, relaxed through the leg. True to size.', style: 'With the Studio Racerback and flip-flops.' },
  { id: 'everyday-legging', name: 'Everyday Legging', type: 'Full-length legging', cat: 'bottoms', price: 98, fabric: 'rx', primary: 'noir', alt: 'rouge', set: 'everyday', newRank: 5,
    sizes: { XS: 4, S: 9, M: 9, L: 5, XL: 3 },
    blurb: 'A high waistband and a clean full length. The one that goes with everything.',
    details: ['High rise', 'Full length to the ankle', 'Smooth, second-skin fit', BACK_BTM],
    fit: 'Second-skin. True to size.', style: 'Matches every top in the collection. Best with the Everyday Bra in the same shade.' },
  { id: 'classic-capri', name: 'Classic Capri', type: 'Fitted capri legging', cat: 'bottoms', price: 88, fabric: 'rx', primary: 'rouge', alt: 'blush', set: 'ballet', newRank: 8,
    sizes: { XS: 3, S: 7, M: 7, L: 4, XL: 3 },
    blurb: 'A fitted capri that stops just below the knee. A little bit ballet, a little bit nineties.',
    details: ['High rise', 'Fitted to just below the knee', 'Smooth, second-skin fit', BACK_BTM],
    fit: 'Second-skin. True to size.', style: 'With the Sculpt Bra, white socks and sneakers.' },
  { id: 'biker-short', name: 'Biker Short', type: 'Biker short', cat: 'bottoms', price: 68, fabric: 'rx', primary: 'rouge', alt: 'noir', set: 'sculpt', newRank: 10,
    sizes: { XS: 3, S: 7, M: 7, L: 4, XL: 3 },
    blurb: 'A high-rise biker that sits mid-thigh. Wear it with socks and loafers.',
    details: ['High rise', 'Mid-thigh length', 'Smooth, second-skin fit', BACK_BTM],
    fit: 'Compressive. True to size.', style: 'With the Sculpt Bra in Oxblood, white crew socks and black loafers.' }
];

FLW.SETS = [
  { id: 'halter', name: 'The Halter Set', items: ['contour-tank', 'studio-capri'], img: 'img/p/set-halter-bone.jpg', color: 'bone', line: 'Halter tank and wide-leg capri.' },
  { id: 'everyday', name: 'The Everyday Set', items: ['everyday-bra', 'everyday-legging'], img: 'img/p/everyday-bra-noir-front.jpg', color: 'noir', line: 'Halter bra and full-length legging.' },
  { id: 'sculpt', name: 'The Sculpt Set', items: ['sculpt-bra', 'biker-short'], img: 'img/p/sculpt-bra-rouge-front.jpg', color: 'rouge', line: 'Deep V bra, biker short.' },
  { id: 'studio', name: 'The Studio Set', items: ['studio-racerback', 'studio-capri'], img: 'img/p/studio-capri-bone-front.jpg', color: 'bone', line: 'Racerback and wide-leg capri.' },
  { id: 'ballet', name: 'The Ballet Set', items: ['ballet-wrap', 'studio-racerback', 'classic-capri'], img: 'img/p/ballet-wrap-blush-front.jpg', color: 'blush', line: 'Wrap, racerback and fitted capri.' },
  { id: 'openback', name: 'The Open-Back Set', items: ['backless-tee', 'everyday-legging'], img: 'img/p/backless-tee-noir-back.jpg', color: 'noir', line: 'Open-back tee and legging.' },
  { id: 'contour', name: 'The Contour Set', items: ['contour-tank', 'biker-short'], img: 'img/p/contour-tank-bone-front.jpg', color: 'bone', line: 'Halter tank, biker short.' }
];

/* Inventory = first-run order quantities per colour and size. Used for limited-quantity messaging. */
FLW.PRODUCTS.forEach(p => {
  p.stock = {};
  FLW.COLOR_ORDER.forEach(c => { p.stock[c] = Object.assign({}, p.sizes); });
});

FLW.img = function (p, color, view) {
  view = view || 'front';
  const has = (c) => c === p.primary || c === p.alt;
  const c = has(color) ? color : p.primary;
  if (view === 'back') {
    if (p.backImg) return p.backImg;
    return `img/p/${p.id}-${p.primary}-back.jpg`;
  }
  return `img/p/${p.id}-${c}-front.jpg`;
};
FLW.hasPhoto = (p, c) => c === p.primary || c === p.alt;
FLW.product = (id) => FLW.PRODUCTS.find(p => p.id === id);
FLW.money = (n) => '$' + n.toFixed(0);

FLW.SIZE_CHART = [
  ['XS', '0–2', '31–33', '24–26', '34–36'],
  ['S', '4–6', '34–35', '27–28', '37–38'],
  ['M', '8–10', '36–37', '29–30', '39–40'],
  ['L', '12', '38–40', '31–33', '41–43'],
  ['XL', '14', '41–43', '34–36', '44–46']
];
