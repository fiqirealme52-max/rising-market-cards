// FLOODLINE — suits, counter wheel, weather, rivals, card names, boons.

export const SUITS = {
  Salt:  { color: '#f4e9c8', deep: '#8a6d2f', shape: 'diamond', beats: 'Spice' },
  Spice: { color: '#ff9f1c', deep: '#9a4a00', shape: 'star',    beats: 'Silk' },
  Silk:  { color: '#ff4fa3', deep: '#8e1450', shape: 'triangle', beats: 'Tide' },
  Tide:  { color: '#27c2e8', deep: '#0b5e7a', shape: 'wave',    beats: 'Salt' },
};
export const SUIT_ORDER = ['Salt', 'Spice', 'Silk', 'Tide'];

// Counter wheel: Salt > Spice > Silk > Tide > Salt.
export function beatsSuit(a, b) { return SUITS[a].beats === b; }

export const WEATHERS = [
  { name: 'Monsoon',    note: 'Tide +2 · Silk -1',    mod: { Tide: 2, Silk: -1 } },
  { name: 'Calm',       note: 'Salt +2 · Spice -1',   mod: { Salt: 2, Spice: -1 } },
  { name: 'Trade Wind', note: 'Silk +2 · Tide -1',    mod: { Silk: 2, Tide: -1 } },
  { name: 'Ember Air',  note: 'Spice +2 · Salt -1',   mod: { Spice: 2, Salt: -1 } },
];

export const RIVALS = [
  { name: 'Mira',  title: 'the Ferryman',   life: 30, skill: 0.62, hue: '#27c2e8', hair: '#123a4d', skin: '#c98a5e', garb: '#0e5a74', trait: 'Floods your strongest suit' },
  { name: 'Boro',  title: 'the Salt Baron', life: 36, skill: 0.78, hue: '#f4e9c8', hair: '#e8e2d0', skin: '#8a5a3b', garb: '#6d5320', trait: 'Hoards Salt, rafts everything' },
  { name: 'Sefin', title: 'the Silk Widow', life: 42, skill: 0.9, hue: '#ff4fa3', hair: '#2b0a1c', skin: '#e0aa84', garb: '#7c1145', trait: 'Combos every neighbour' },
  { name: 'Old Vann', title: 'the Drowned King', life: 50, skill: 1.0, hue: '#ff9f1c', hair: '#3d2c14', skin: '#a9744f', garb: '#173f2e', trait: 'Reads you two rounds deep' },
];

export const CARD_NAMES = {
  Salt:  ['White Harvest', 'Brine Ledger', 'Crystal Sack', 'Pale Mountain', 'Salt Covenant', 'Drying Rack', 'Mineral Oath', 'Shore Tax'],
  Spice: ['Ember Pepper', 'Star Anise', 'Saffron Debt', 'Chili Fleet', 'Turmeric Sun', 'Clove Smuggler', 'Pepper Tithe', 'Fire Market'],
  Silk:  ['Moonweave', 'Widow Veil', 'Rose Bolt', 'River Loom', 'Pearl Thread', 'Dusk Ribbon', 'Cocoon Vault', 'Blossom Sail'],
  Tide:  ['Ferryman Fee', 'Undertow', 'Harbour Bell', 'Driftwood Court', 'Moon Current', 'Sunken Bell', 'Wave Tithe', 'Deep Channel'],
};

// Card effects are real rules, printed on the card face.
export const EFFECTS = [
  { id: 'anchor', text: 'Anchor: never washes' },
  { id: 'surge',  text: 'Surge: +2 weather' },
  { id: 'knot',   text: 'Knot: combo x2' },
  { id: 'coin',   text: 'Toll: +2 Coin' },
  { id: 'raft',   text: 'Raft: floats floods' },
  { id: 'plain',  text: 'Combo +2 by kin' },
];

export const BOONS = [
  { id: 'life',  name: 'Dry Dock',      text: '+8 Life, mend the stalls' },
  { id: 'coin',  name: 'Smuggler Purse', text: '+10 Coin right now' },
  { id: 'tide',  name: 'Tide Blessing', text: 'Your Tide cards +1 forever' },
  { id: 'salt',  name: 'Salt Blessing', text: 'Your Salt cards +1 forever' },
  { id: 'charm', name: 'Raft Charm',    text: 'First washed card each flood floats' },
  { id: 'silk',  name: 'Silk Blessing', text: 'Your Silk cards +1 forever' },
];

export const LAYOUT = {
  W: 1280, H: 720,
  boardX: 248, boardY: 118, cellW: 198, cellH: 128, gap: 10,
  handY: 540, handCardW: 118, handCardH: 164,
};
