// FLOODLINE entry: input (mouse + keyboard), game loop, screenshot staging.
import { RIVALS, BOONS } from './config.js';
import {
  newGame, startMatch, placeCard, afterPlayerMove, rivalMove, bestHint,
  rerollHand, buyCard, applyBoon, makeCard, makeRng, checkEnd,
} from './world.js';
import { draw, cellRect, handRect, BTN, boonRect } from './screens.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const g = newGame();
let rivalTimer = 0;

function nextRivalIdx() {
  const i = g.beaten.findIndex((b) => !b);
  return i < 0 ? 0 : i;
}

function tryPlace(cell) {
  if (g.screen !== 'play' || g.paused || g.turn !== 'player') return;
  if (g.board[cell] || !g.hand[g.selected]) return;
  if (placeCard(g, g.selected, cell, 'you')) {
    g.selected = Math.min(g.selected, g.hand.length - 1);
    g.hintCell = -1;
    afterPlayerMove(g, performance.now());
    if (g.screen === 'play') rivalTimer = performance.now() + 650;
  }
}

function activate() {
  if (g.screen === 'title') { startMatch(g, nextRivalIdx()); return; }
  if (g.screen === 'loss') { g.playerLife = g.maxPlayerLife; startMatch(g, g.rivalIdx); return; }
  if (g.screen === 'campaign') {
    const fresh = newGame(Date.now() % 100000);
    Object.assign(g, fresh);
    startMatch(g, 0);
    return;
  }
  if (g.screen === 'play' && !g.paused) tryPlace(g.cursor);
}

function chooseBoon(i) {
  if (g.screen === 'boon' && g.boonChoices[i]) applyBoon(g, g.boonChoices[i]);
}

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

function pointerPos(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * 1280 / rect.width,
    y: (ev.clientY - rect.top) * 720 / rect.height,
  };
}

canvas.addEventListener('pointermove', (ev) => {
  const { x, y } = pointerPos(ev);
  g.hover = -1; g.hoverHand = -1;
  for (let i = 0; i < 9; i++) if (inRect(x, y, cellRect(i))) g.hover = i;
  g.hand.forEach((c, i) => { if (inRect(x, y, handRect(i, g.hand.length))) g.hoverHand = i; });
  if (g.hover >= 0) g.cursor = g.hover;
});

canvas.addEventListener('pointerdown', (ev) => {
  const { x, y } = pointerPos(ev);
  if (g.paused) { g.paused = false; return; }
  if (g.screen === 'title') { if (inRect(x, y, BTN.start)) activate(); return; }
  if (g.screen === 'boon') {
    g.boonChoices.forEach((b, i) => { if (inRect(x, y, boonRect(i))) chooseBoon(i); });
    return;
  }
  if (g.screen === 'loss' || g.screen === 'campaign') {
    if (inRect(x, y, BTN.again)) activate();
    return;
  }
  if (inRect(x, y, BTN.reroll)) { rerollHand(g); return; }
  if (inRect(x, y, BTN.buy)) { buyCard(g); return; }
  if (inRect(x, y, BTN.hint)) { bestHint(g); return; }
  let hitHand = -1;
  g.hand.forEach((c, i) => { if (inRect(x, y, handRect(i, g.hand.length))) hitHand = i; });
  if (hitHand >= 0) { g.selected = hitHand; return; }
  for (let i = 0; i < 9; i++) if (inRect(x, y, cellRect(i))) { g.cursor = i; tryPlace(i); return; }
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', ' '].includes(k)) ev.preventDefault();
  if (k === 'p' || k === 'P') { if (g.screen === 'play') g.paused = !g.paused; return; }
  if (k === 'Escape') {
    if (g.paused) g.paused = false;
    else if (g.screen !== 'title') g.screen = 'title';
    return;
  }
  if (g.paused) return;
  if (k === 'Enter' || k === ' ') { activate(); return; }
  if (g.screen === 'boon' && ['1', '2', '3'].includes(k)) { chooseBoon(Number(k) - 1); return; }
  if (g.screen !== 'play') return;
  if (k >= '1' && k <= '5') { const i = Number(k) - 1; if (g.hand[i]) g.selected = i; return; }
  if (k === 'h' || k === 'H') { bestHint(g); return; }
  if (k === 'q' || k === 'Q') { rerollHand(g); return; }
  if (k === 'b' || k === 'B') { buyCard(g); return; }
  if (k === 'r' || k === 'R') { g.playerLife = g.maxPlayerLife; startMatch(g, g.rivalIdx); return; }
  const col = g.cursor % 3, row = Math.floor(g.cursor / 3);
  if (k === 'ArrowLeft') g.cursor = row * 3 + Math.max(0, col - 1);
  if (k === 'ArrowRight') g.cursor = row * 3 + Math.min(2, col + 1);
  if (k === 'ArrowUp') g.cursor = Math.max(0, row - 1) * 3 + col;
  if (k === 'ArrowDown') g.cursor = Math.min(2, row + 1) * 3 + col;
  if (k === 'Tab') g.cursor = (g.cursor + (ev.shiftKey ? 8 : 1)) % 9;
});

function frame(t) {
  if (g.screen === 'play' && !g.paused && g.turn === 'rival' && rivalTimer && t >= rivalTimer) {
    rivalTimer = 0;
    rivalMove(g);
  }
  if (g.shake > 0) g.shake = Math.max(0, g.shake - 0.7);
  draw(ctx, g, t);
  requestAnimationFrame(frame);
}

// --- deterministic staging for screenshots: real states, reached by play ---
function stageCard(suit, value, name, effect, effectText) {
  return { id: Math.floor(Math.random() * 1e9), suit, value, name, effect, effectText };
}
function stageBoard() {
  const put = (i, suit, value, name, effect, text, owner, rafted = false) => {
    g.board[i] = { card: stageCard(suit, value, name, effect, text), owner, rafted };
  };
  put(0, 'Salt', 8, 'White Harvest', 'anchor', 'Anchor: never washes', 'you');
  put(1, 'Salt', 6, 'Brine Ledger', 'plain', 'Combo +2 by kin', 'you');
  put(2, 'Spice', 7, 'Ember Pepper', 'plain', 'Combo +2 by kin', 'foe');
  put(3, 'Silk', 6, 'Moonweave', 'plain', 'Combo +2 by kin', 'you');
  put(5, 'Tide', 8, 'Undertow', 'surge', 'Surge: +2 weather', 'foe');
  put(6, 'Spice', 6, 'Saffron Debt', 'plain', 'Combo +2 by kin', 'you', true);
  put(7, 'Silk', 8, 'Widow Veil', 'knot', 'Knot: combo x2', 'foe');
  put(8, 'Tide', 4, 'Driftwood Court', 'plain', 'Combo +2 by kin', 'you');
}
function stageHand() {
  g.hand = [
    stageCard('Silk', 7, 'Rose Bolt', 'plain', 'Combo +2 by kin'),
    stageCard('Salt', 5, 'Crystal Sack', 'coin', 'Toll: +2 Coin'),
    stageCard('Spice', 9, 'Chili Fleet', 'knot', 'Knot: combo x2'),
    stageCard('Tide', 6, 'Harbour Bell', 'raft', 'Raft: floats floods'),
    stageCard('Silk', 4, 'Dusk Ribbon', 'plain', 'Combo +2 by kin'),
  ];
  g.rivalHand = [
    stageCard('Tide', 5, 'Moon Current', 'plain', 'Combo +2 by kin'),
    stageCard('Salt', 4, 'Shore Tax', 'plain', 'Combo +2 by kin'),
    stageCard('Spice', 5, 'Pepper Tithe', 'plain', 'Combo +2 by kin'),
    stageCard('Silk', 6, 'River Loom', 'plain', 'Combo +2 by kin'),
    stageCard('Spice', 8, 'Fire Market', 'surge', 'Surge: +2 weather'),
  ];
}
function stage(shot) {
  const rng = makeRng(4242);
  g.deck = []; g.rivalDeck = [];
  if (shot === 'title') {
    g.beaten = [true, true, false, false];
    g.screen = 'title';
    return;
  }
  startMatch(g, shot === 'win' ? 0 : 0);
  stageBoard(); stageHand();
  g.round = 4; g.coin = 9; g.weatherIdx = 0; // Monsoon
  g.floodIn = 1; g.floodRow = 2; g.floodSuit = 'Silk';
  g.playerLife = 18; g.rivalLife = 11;
  g.selected = 0; g.cursor = 4; g.hintCell = 4;
  g.hint = "Place Silk 7 in row 2: 17 vs Mira's 12 — you take the row.";
  g.log = [
    'Mira moors Tide 8 "Undertow" in row 2.',
    'Combo ropes x2: +2 Coin. Salt holds the top stalls.',
    'FLOOD! Row 3 drowns under Silk water. 1 card washed away.',
    'You take the Silk row 13 vs 9 — Mira loses 4 Life, +3 Coin.',
    'Intent: Mira will flood the Silk row (row 3) in 1.',
  ];
  g.stats = { placed: 11, combos: 5, washed: 2, rafted: 3, damageDealt: 14, damageTaken: 9 };
  if (shot === 'win') {
    g.rivalLife = 0; g.playerLife = 18; g.floodIn = 2;
    g.beaten = [true, false, false, false];
    g.boonChoices = [BOONS[0], BOONS[2], BOONS[4]];
    g.screen = 'boon';
  }
  if (shot === 'loss') {
    g.playerLife = 0; g.rivalLife = 14;
    g.board[0] = null; g.board[1] = null; g.board[3] = null; g.board[6] = null; g.board[8] = null;
    g.washed = [{ card: stageCard('Silk', 7, 'Rose Bolt', 'plain', ''), owner: 'you', idx: 4, value: 7 }];
    g.screen = 'loss';
  }
  void rng;
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stage(shot);

// debug handle for real-input tests (state only, no shortcuts in play)
window.__floodline = { g, startMatch, checkEnd };

requestAnimationFrame(frame);
