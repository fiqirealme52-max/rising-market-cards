// FLOODLINE world: market grid, flood line, combos, rival AI, campaign.
import { SUITS, SUIT_ORDER, WEATHERS, RIVALS, CARD_NAMES, EFFECTS, BOONS, beatsSuit } from './config.js';

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

let cardSeq = 0;
export function makeCard(suit, value, rng) {
  const names = CARD_NAMES[suit];
  const name = names[Math.floor(rng() * names.length)];
  const effect = value >= 8 ? EFFECTS[Math.floor(rng() * 3)]
    : value >= 6 ? EFFECTS[3 + Math.floor(rng() * 3)]
    : EFFECTS[5];
  return { id: ++cardSeq, suit, value, name, effect: effect.id, effectText: effect.text };
}

export function buildDeck(rng, power) {
  const deck = [];
  for (const suit of SUIT_ORDER)
    for (let v = 2; v <= 9; v++) deck.push(makeCard(suit, Math.min(9, v + (rng() < power ? 1 : 0)), rng));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function newGame(seed = 20261218) {
  const g = {
    rng: makeRng(seed), screen: 'title', paused: false,
    rivalIdx: 0, beaten: [false, false, false, false],
    playerLife: 30, maxPlayerLife: 30, rivalLife: RIVALS[0].life, maxRivalLife: RIVALS[0].life,
    coin: 6, round: 1, weatherIdx: 0, floodIn: 2, floodRow: 2, floodSuit: 'Silk',
    board: Array.from({ length: 9 }, () => null),
    hand: [], rivalHand: [], deck: [], rivalDeck: [],
    selected: 0, cursor: 4, hover: -1, hoverHand: -1,
    turn: 'player', busyUntil: 0, log: [], hint: '', hintCell: -1,
    boons: [], blessings: { Salt: 0, Spice: 0, Silk: 0, Tide: 0 }, charm: false,
    boonChoices: [], washed: [], lastFlood: null, placements: 0,
    stats: { placed: 0, combos: 0, washed: 0, rafted: 0, damageDealt: 0, damageTaken: 0 },
    message: '', shake: 0,
  };
  return g;
}

export function weather(g) { return WEATHERS[g.weatherIdx % WEATHERS.length]; }
export function rival(g) { return RIVALS[g.rivalIdx]; }

export function startMatch(g, idx) {
  g.rivalIdx = idx;
  g.rivalLife = g.maxRivalLife = RIVALS[idx].life;
  g.board = Array.from({ length: 9 }, () => null);
  g.deck = buildDeck(g.rng, 0.12);
  g.rivalDeck = buildDeck(g.rng, 0.10 + idx * 0.10);
  g.hand = g.deck.splice(0, 5);
  g.rivalHand = g.rivalDeck.splice(0, 5);
  g.round = 1; g.floodIn = 2; g.turn = 'player'; g.selected = 0; g.cursor = 4;
  g.washed = []; g.lastFlood = null; g.placements = 0;
  g.weatherIdx = Math.floor(g.rng() * WEATHERS.length);
  readPlayer(g);
  g.screen = 'play';
  g.log = [`${RIVALS[idx].name} ${RIVALS[idx].title} takes the far stall.`,
           `Intent: ${intentText(g)}`];
  g.hint = 'Click a card, then a stall. H = best move.';
  g.hintCell = -1;
}

export function intentText(g) {
  return `${rival(g).name} will flood the ${g.floodSuit} row (row ${g.floodRow + 1}) in ${g.floodIn}`;
}

// The rival reads you: flood targets the row holding your strongest suit.
export function readPlayer(g) {
  const suitPower = { Salt: 0, Spice: 0, Silk: 0, Tide: 0 };
  g.board.forEach((c) => { if (c && c.owner === 'you') suitPower[c.card.suit] += c.card.value; });
  g.hand.forEach((c) => { suitPower[c.suit] += c.value * 0.6; });
  let best = 'Silk', bestV = -1;
  for (const s of SUIT_ORDER) if (suitPower[s] > bestV) { bestV = suitPower[s]; best = s; }
  g.floodSuit = best;
  let bestRow = 2, bestRowV = -1;
  for (let r = 0; r < 3; r++) {
    let v = 0;
    for (let c = 0; c < 3; c++) {
      const cell = g.board[r * 3 + c];
      if (cell && cell.owner === 'you' && cell.card.suit === best) v += cell.card.value;
    }
    if (v > bestRowV) { bestRowV = v; bestRow = r; }
  }
  g.floodRow = bestRow;
}

const NEIGHBOURS = [[1, 3], [0, 2, 4], [1, 5], [0, 4, 6], [1, 3, 5, 7], [2, 4, 8], [3, 7], [4, 6, 8], [5, 7]];

// Effective value: printed value + weather + blessing + combo ropes.
export function effectiveValue(g, idx, board = g.board) {
  const cell = board[idx];
  if (!cell) return 0;
  const { card, owner } = cell;
  let v = card.value + (weather(g).mod[card.suit] || 0);
  if (owner === 'you') v += g.blessings[card.suit] || 0;
  if (card.effect === 'surge' && (weather(g).mod[card.suit] || 0) > 0) v += 2;
  let combo = 0;
  for (const n of NEIGHBOURS[idx]) {
    const nb = board[n];
    if (!nb || nb.owner !== owner) continue;
    if (nb.card.suit === card.suit || nb.card.value === card.value) combo += card.effect === 'knot' ? 2 : 1;
  }
  return Math.max(1, v + combo * 2);
}

export function comboLinks(g, board = g.board) {
  const links = [];
  for (let i = 0; i < 9; i++) {
    if (!board[i]) continue;
    for (const n of NEIGHBOURS[i]) {
      if (n <= i || !board[n] || board[n].owner !== board[i].owner) continue;
      if (board[n].card.suit === board[i].card.suit || board[n].card.value === board[i].card.value)
        links.push({ a: i, b: n, owner: board[i].owner, suit: board[i].card.suit });
    }
  }
  return links;
}

export function rowTotals(g, row, board = g.board) {
  let you = 0, foe = 0;
  for (let c = 0; c < 3; c++) {
    const idx = row * 3 + c, cell = board[idx];
    if (!cell) continue;
    if (cell.owner === 'you') you += effectiveValue(g, idx, board);
    else foe += effectiveValue(g, idx, board);
  }
  return { you, foe };
}

function pushLog(g, line) { g.log.push(line); if (g.log.length > 7) g.log.shift(); }

function drawUp(g, hand, deck) {
  while (hand.length < 5 && deck.length) hand.push(deck.pop());
  if (!deck.length) { /* market reshuffles quietly */ }
}

export function placeCard(g, handIdx, cellIdx, owner) {
  if (g.board[cellIdx]) return false;
  const hand = owner === 'you' ? g.hand : g.rivalHand;
  const deck = owner === 'you' ? g.deck : g.rivalDeck;
  const card = hand[handIdx];
  if (!card) return false;
  hand.splice(handIdx, 1);
  g.board[cellIdx] = { card, owner, rafted: false, born: Date.now() };
  drawUp(g, hand, deck);
  if (owner === 'you') {
    g.stats.placed++;
    if (card.effect === 'coin') { g.coin += 2; pushLog(g, `Toll collected: +2 Coin (${card.name}).`); }
    const links = comboLinks(g).filter((l) => l.a === cellIdx || l.b === cellIdx);
    if (links.length) { g.stats.combos += links.length; g.coin += links.length; pushLog(g, `Combo ropes x${links.length}: +${links.length} Coin.`); }
    pushLog(g, `You moor ${card.suit} ${card.value} "${card.name}" in row ${Math.floor(cellIdx / 3) + 1}.`);
  } else {
    pushLog(g, `${rival(g).name} moors ${card.suit} ${card.value} "${card.name}".`);
  }
  g.placements++;
  return true;
}

// Flood: the row drowns. Cards whose suit beats the flood suit raft up;
// anchor/raft cards always float; the rest wash away. Row winner deals damage.
export function resolveFlood(g) {
  const row = g.floodRow, suit = g.floodSuit;
  const before = rowTotals(g, row);
  const washedNow = [];
  let charmUsed = false;
  for (let c = 0; c < 3; c++) {
    const idx = row * 3 + c, cell = g.board[idx];
    if (!cell) continue;
    const floats = beatsSuit(cell.card.suit, suit) || cell.card.effect === 'anchor' || cell.card.effect === 'raft'
      || (cell.owner === 'you' && g.charm && !charmUsed);
    if (floats) {
      if (cell.owner === 'you' && g.charm && !beatsSuit(cell.card.suit, suit)
        && cell.card.effect !== 'anchor' && cell.card.effect !== 'raft') charmUsed = true;
      cell.rafted = true;
      if (cell.owner === 'you') g.stats.rafted++;
    } else {
      washedNow.push({ card: cell.card, owner: cell.owner, idx, value: effectiveValue(g, idx) });
      g.board[idx] = null;
      if (cell.owner === 'you') g.stats.washed++;
    }
  }
  const diff = before.you - before.foe;
  let dmgLine = 'The row ties — nobody bleeds.';
  if (diff > 0) {
    const dmg = Math.min(9, diff);
    g.rivalLife -= dmg; g.stats.damageDealt += dmg; g.coin += 3;
    dmgLine = `You take the ${suit} row ${before.you} vs ${before.foe} — ${rival(g).name} loses ${dmg} Life, +3 Coin.`;
  } else if (diff < 0) {
    const dmg = Math.min(9, -diff);
    g.playerLife -= dmg; g.stats.damageTaken += dmg;
    dmgLine = `${rival(g).name} takes the ${suit} row ${before.foe} vs ${before.you} — you lose ${dmg} Life.`;
  }
  g.washed = washedNow;
  g.lastFlood = { row, suit, you: before.you, foe: before.foe, at: Date.now() };
  g.shake = 14;
  pushLog(g, `FLOOD! Row ${row + 1} drowns under ${suit} water. ${washedNow.length} card(s) washed away.`);
  pushLog(g, dmgLine);
  g.weatherIdx++;
  g.round++;
  g.floodIn = 2;
  readPlayer(g);
  pushLog(g, `Intent: ${intentText(g)}. Weather: ${weather(g).name}.`);
  checkEnd(g);
}

export function checkEnd(g) {
  if (g.rivalLife <= 0) {
    g.rivalLife = 0;
    g.beaten[g.rivalIdx] = true;
    if (g.rivalIdx >= RIVALS.length - 1) { g.screen = 'campaign'; }
    else {
      g.screen = 'boon';
      const pool = [...BOONS];
      g.boonChoices = [];
      for (let i = 0; i < 3 && pool.length; i++)
        g.boonChoices.push(pool.splice(Math.floor(g.rng() * pool.length), 1)[0]);
    }
    return true;
  }
  if (g.playerLife <= 0) { g.playerLife = 0; g.screen = 'loss'; return true; }
  return false;
}

export function applyBoon(g, boon) {
  g.boons.push(boon.name);
  if (boon.id === 'life') { g.maxPlayerLife += 4; g.playerLife = Math.min(g.maxPlayerLife, g.playerLife + 8); }
  if (boon.id === 'coin') g.coin += 10;
  if (boon.id === 'tide') g.blessings.Tide++;
  if (boon.id === 'salt') g.blessings.Salt++;
  if (boon.id === 'silk') g.blessings.Silk++;
  if (boon.id === 'charm') g.charm = true;
  startMatch(g, g.rivalIdx + 1);
}

// One full exchange: you place, rival answers, flood clock ticks.
export function afterPlayerMove(g, now) {
  if (checkEnd(g)) return;
  g.turn = 'rival';
  g.busyUntil = now + 650;
}

export function rivalMove(g) {
  const skill = rival(g).skill;
  let best = null;
  for (let h = 0; h < g.rivalHand.length; h++) {
    for (let cell = 0; cell < 9; cell++) {
      if (g.board[cell]) continue;
      const trial = g.board.map((c) => c);
      trial[cell] = { card: g.rivalHand[h], owner: 'foe', rafted: false };
      const row = Math.floor(cell / 3);
      const t = rowTotals(g, row, trial);
      let score = (t.foe - t.you) + effectiveValue(g, cell, trial) * 0.4;
      if (row === g.floodRow && beatsSuit(g.rivalHand[h].suit, g.floodSuit)) score += 4;
      if (row === g.floodRow && !beatsSuit(g.rivalHand[h].suit, g.floodSuit)) score -= 3;
      score += (1 - skill) * g.rng() * 14;
      if (!best || score > best.score) best = { h, cell, score };
    }
  }
  if (best) placeCard(g, best.h, best.cell, 'foe');
  g.turn = 'player';
  g.floodIn--;
  if (g.floodIn <= 0) resolveFlood(g);
  else if (g.board.every(Boolean)) {
    pushLog(g, 'The market is full — the water decides every row.');
    for (let r = 0; r < 3; r++) { g.floodRow = r; resolveFlood(g); if (g.screen !== 'play') break; }
  }
  if (g.screen === 'play') { g.hint = 'Your move. H = best move, Q = reroll (3c), B = buy (4c).'; g.hintCell = -1; }
}

// Brute-force best placement, shown as a counted hint.
export function bestHint(g) {
  let best = null;
  for (let h = 0; h < g.hand.length; h++) {
    for (let cell = 0; cell < 9; cell++) {
      if (g.board[cell]) continue;
      const trial = g.board.map((c) => c);
      trial[cell] = { card: g.hand[h], owner: 'you', rafted: false };
      const row = Math.floor(cell / 3);
      const t = rowTotals(g, row, trial);
      let score = (t.you - t.foe) + effectiveValue(g, cell, trial) * 0.3;
      if (row === g.floodRow && beatsSuit(g.hand[h].suit, g.floodSuit)) score += 5;
      if (row === g.floodRow && !beatsSuit(g.hand[h].suit, g.floodSuit)) score -= 4;
      if (!best || score > best.score) best = { h, cell, score, you: t.you, foe: t.foe, row };
    }
  }
  if (!best) return null;
  const card = g.hand[best.h];
  const verb = best.you > best.foe ? 'you take the row' : best.you === best.foe ? 'the row ties' : 'still behind — raft or reroll';
  g.hint = `Place ${card.suit} ${card.value} in row ${best.row + 1}: ${best.you} vs ${rival(g).name}'s ${best.foe} — ${verb}.`;
  g.hintCell = best.cell;
  g.selected = best.h;
  g.cursor = best.cell;
  return best;
}

export function rerollHand(g) {
  if (g.coin < 3 || g.turn !== 'player') return false;
  g.coin -= 3;
  g.deck.push(...g.hand);
  g.hand = [];
  drawUp(g, g.hand, g.deck);
  g.selected = 0;
  pushLog(g, 'You pay 3 Coin and redraw your whole hand.');
  return true;
}

export function buyCard(g) {
  if (g.coin < 4 || g.turn !== 'player' || !g.deck.length) return false;
  g.coin -= 4;
  let worst = 0;
  g.hand.forEach((c, i) => { if (c.value < g.hand[worst].value) worst = i; });
  const fresh = g.deck.pop();
  pushLog(g, `Bought ${fresh.suit} ${fresh.value} "${fresh.name}" for 4 Coin, replacing ${g.hand[worst].suit} ${g.hand[worst].value}.`);
  g.hand[worst] = fresh;
  g.selected = worst;
  return true;
}
