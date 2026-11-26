// Belle d'Ivoire — catalogue
window.BDI = window.BDI || {};

BDI.COLORS = {
  noir:    { label: 'Noir naturel',      hex: '#241c19' },
  jais:    { label: 'Noir de jais',      hex: '#0c0a09' },
  miel:    { label: 'Miel ombré',        hex: 'linear-gradient(135deg,#3a2a20 0 35%,#d49a5a 65%,#ecc58e)' },
  platine: { label: 'Blond platine 613', hex: '#efe0bc' },
  cuivre:  { label: 'Cuivré',            hex: '#8e3d22' },
};

BDI.TEXTURES = {
  bodywave: 'Body Wave',
  deepwave: 'Deep Wave',
  lisse: 'Bone Straight',
  bob: 'Carré Bob',
  curly: 'Kinky Curly',
};

// price = prix de base (FCFA) pour la longueur de base, densité 180 %
// colors : delta = supplément de prix pour ce coloris
BDI.PRODUCTS = [
  { id: 'midnight-body-wave', name: 'Midnight Body Wave', texture: 'bodywave', price: 185000, length: 22, best: 1, badge: 'Best-seller',
    video: 'sourire',
    colors: [
      { key: 'noir', imgs: ['bw-noir-1', 'bw-noir-2'], delta: 0 },
      { key: 'miel', imgs: ['miel-1', 'miel-2'], delta: 20000 },
      { key: 'platine', imgs: ['plat-3', 'plat-4'], delta: 40000 },
    ],
    desc: "Notre Body Wave signature : des ondulations souples et pleines de mouvement qui gardent leur forme toute la journée, même sous la chaleur d'Abidjan." },
  { id: 'honey-ombre-wave', name: 'Honey Ombré Wave', texture: 'bodywave', price: 225000, length: 24, best: 2, badge: 'Nouveau',
    video: 'sourire',
    colors: [
      { key: 'miel', imgs: ['miel-2', 'miel-1'], delta: 0 },
      { key: 'noir', imgs: ['deep-2', 'deep-1'], delta: -20000 },
    ],
    desc: "Racines foncées et longueurs miel dorées, colorées à la main dans notre atelier de Cocody pour un ombré lumineux qui sublime les peaux noires." },
  { id: 'platine-613-wave', name: 'Platine 613 Wave', texture: 'bodywave', price: 255000, length: 22, best: 3,
    video: 'sourire',
    colors: [
      { key: 'platine', imgs: ['plat-1', 'plat-2', 'plat-4'], delta: 0 },
    ],
    desc: "Un blond 613 éclatant, décoloré sur cheveux vierges pour une tenue parfaite. Se teinte facilement si vous souhaitez une nuance plus chaude." },
  { id: 'jet-bone-straight', name: 'Jet Bone Straight', texture: 'lisse', price: 205000, length: 26, best: 4,
    video: 'lisse',
    colors: [
      { key: 'jais', imgs: ['lisse-1', 'lisse-2'], delta: 0 },
      { key: 'cuivre', imgs: ['cuivre-1', 'lisse-3'], delta: 25000 },
    ],
    desc: "Lisse, brillant et ultra-fluide jusqu'aux pointes. Le Bone Straight qui ne frisotte pas, idéal pour un look bureau au Plateau comme pour vos soirées." },
  { id: 'cocody-deep-wave', name: 'Cocody Deep Wave', texture: 'deepwave', price: 195000, length: 24,
    video: 'sourire',
    colors: [
      { key: 'noir', imgs: ['deep-1', 'deep-2'], delta: 0 },
      { key: 'miel', imgs: ['miel-1', 'miel-2'], delta: 20000 },
    ],
    desc: "Des boucles profondes et définies, volumineuses sans être lourdes. Un rendu glamour qui se ravive en un geste avec un peu d'eau et de crème." },
  { id: 'plateau-bob', name: 'Plateau Bob', texture: 'bob', price: 125000, length: 12, badge: 'Prête à porter',
    video: 'sourire',
    colors: [
      { key: 'noir', imgs: ['bob-1', 'bw-noir-1'], delta: 0 },
      { key: 'platine', imgs: ['bob-plat', 'plat-2'], delta: 30000 },
    ],
    desc: "Le carré chic et sans effort. Lace HD sans colle, pré-coupée : vous la posez en cinq minutes avant de filer au travail." },
  { id: 'assinie-kinky-curly', name: 'Assinie Kinky Curly', texture: 'curly', price: 165000, length: 18,
    video: 'sourire',
    colors: [
      { key: 'noir', imgs: ['curly-2', 'curly-1'], delta: 0 },
    ],
    desc: "Une texture bouclée qui imite à la perfection les cheveux naturels 3C/4A. Légère, aérée et parfaite pour les week-ends à Assinie." },
  { id: 'cuivre-divoire-straight', name: "Cuivre d'Ivoire Straight", texture: 'lisse', price: 235000, length: 28, badge: 'Édition limitée',
    video: 'lisse',
    colors: [
      { key: 'cuivre', imgs: ['cuivre-1', 'lisse-3'], delta: 0 },
      { key: 'jais', imgs: ['lisse-3', 'lisse-1'], delta: -25000 },
    ],
    desc: "Un cuivré profond aux reflets chauds, inspiré des couchers de soleil sur la lagune Ébrié. Longueur spectaculaire de 28 pouces." },
];

BDI.DENSITIES = [
  { key: '180', label: '180 %', delta: 0 },
  { key: '200', label: '200 %', delta: 15000 },
  { key: '250', label: '250 %', delta: 35000 },
];

BDI.lengthsFor = p => {
  const out = [];
  for (let l = Math.max(10, p.length - 4); l <= p.length + 6; l += 2) out.push(l);
  return out;
};
BDI.lengthDelta = (p, l) => (l - p.length) / 2 * (l > p.length ? 12000 : 10000);

BDI.get = id => BDI.PRODUCTS.find(p => p.id === id);
BDI.colorOf = (p, key) => p.colors.find(c => c.key === key) || p.colors[0];
BDI.priceOf = (p, opts = {}) => {
  const c = BDI.colorOf(p, opts.color);
  const d = BDI.DENSITIES.find(x => x.key === opts.density) || BDI.DENSITIES[0];
  const l = opts.length || p.length;
  return p.price + c.delta + d.delta + BDI.lengthDelta(p, l);
};
BDI.img = name => `assets/img/p/${name}.jpg`;

// Livraison (FCFA)
BDI.ZONES = [
  { group: 'Abidjan', items: ['Cocody', 'Plateau', 'Marcory', 'Treichville', 'Koumassi', 'Port-Bouët', 'Yopougon', 'Abobo', 'Adjamé', 'Attécoubé', 'Bingerville', 'Songon', 'Anyama'], fee: 2000, delay: '24h' },
  { group: 'Intérieur du pays', items: ['Bouaké', 'Yamoussoukro', 'San-Pédro', 'Korhogo', 'Daloa', 'Man', 'Gagnoa', 'Abengourou', 'Grand-Bassam', 'Assinie'], fee: 3500, delay: '1 à 3 jours' },
];
BDI.FREE_SHIP = 150000;
