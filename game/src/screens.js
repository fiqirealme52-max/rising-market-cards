// FLOODLINE screens: drowning market board, title ladder, boon draft, endings.
import { SUITS, RIVALS, LAYOUT, beatsSuit } from './config.js';
import { weather, rival, effectiveValue, comboLinks, rowTotals, intentText } from './world.js';
import { rr, txt, wrap, suitShape, drawCard, drawCardBack, portrait, counterWheel } from './render.js';

const INK = '#0a2432', PAPER = '#fdf6e3', GOLD = '#ffc93c', RED = '#ff4757', CYAN = '#39d5f0';
const { boardX, boardY, cellW, cellH, gap, handY, handCardW, handCardH } = LAYOUT;

export const cellRect = (i) => ({
  x: boardX + (i % 3) * (cellW + gap), y: boardY + Math.floor(i / 3) * (cellH + gap), w: cellW, h: cellH,
});
export const handRect = (i, n) => {
  const total = n * handCardW + (n - 1) * 10;
  return { x: boardX + (614 - total) / 2 + i * (handCardW + 10), y: handY, w: handCardW, h: handCardH };
};
export const BTN = {
  reroll: { x: 890, y: 470, w: 118, h: 44 }, buy: { x: 1018, y: 470, w: 118, h: 44 },
  hint: { x: 1146, y: 470, w: 106, h: 44 },
  start: { x: 490, y: 618, w: 300, h: 62 },
  again: { x: 490, y: 600, w: 300, h: 60 },
};
export const boonRect = (i) => ({ x: 250 + i * 272, y: 330, w: 248, h: 210 });

function background(ctx, t, waterLevel = 0.62) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#0a3548'); grad.addColorStop(0.55, '#0d4a63'); grad.addColorStop(1, '#06222e');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 720);
  // distant floating stalls
  for (let i = 0; i < 9; i++) {
    const x = 30 + i * 148 + Math.sin(i * 7.3) * 18, y = 66 + (i % 3) * 16;
    ctx.fillStyle = 'rgba(6,34,46,0.75)';
    ctx.fillRect(x, y, 74, 40);
    ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 37, y - 26); ctx.lineTo(x + 82, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = ['rgba(255,79,163,0.5)', 'rgba(255,159,28,0.5)', 'rgba(39,194,232,0.5)'][i % 3];
    ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 37, y - 26); ctx.lineTo(x + 82, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,201,60,0.85)';
    ctx.beginPath(); ctx.arc(x + 37, y + 16, 4, 0, 7); ctx.fill();
  }
  // rain
  ctx.strokeStyle = 'rgba(160,225,250,0.28)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = ((i * 173 + t * 0.22) % 1320) - 20, y = (i * 97 + t * 0.55) % 720;
    ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 20);
  }
  ctx.stroke();
  // deep water base
  const wy = 720 * waterLevel;
  ctx.fillStyle = 'rgba(10,90,130,0.55)';
  ctx.beginPath(); ctx.moveTo(0, 720);
  for (let x = 0; x <= 1280; x += 32) ctx.lineTo(x, wy + Math.sin(x / 55 + t / 420) * 7);
  ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill();
}

function panel(ctx, x, y, w, h, fill = 'rgba(6,34,46,0.88)') {
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(57,213,240,0.45)'; rr(ctx, x, y, w, h, 14); ctx.stroke();
}

function lifeBar(ctx, x, y, w, life, max, color, label) {
  txt(ctx, label, x, y - 13, 16, PAPER, 'left', 900);
  txt(ctx, `${life}`, x + w, y - 13, 24, color, 'right', 900);
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; rr(ctx, x, y, w, 17, 8); ctx.fill();
  ctx.fillStyle = color;
  if (life > 0) { rr(ctx, x + 2, y + 2, Math.max(14, (w - 4) * life / max), 13, 6); ctx.fill(); }
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(253,246,227,0.6)'; rr(ctx, x, y, w, 17, 8); ctx.stroke();
}

function topBar(ctx, g) {
  panel(ctx, 12, 10, 1256, 96);
  txt(ctx, 'FLOODLINE', 30, 40, 34, GOLD, 'left', 900);
  txt(ctx, 'THE DROWNING MARKET', 32, 72, 15, CYAN, 'left', 900);
  lifeBar(ctx, 268, 52, 238, g.playerLife, g.maxPlayerLife, '#2ee66b', 'YOU');
  txt(ctx, 'VS', 640, 46, 22, PAPER, 'center', 900);
  lifeBar(ctx, 668, 52, 238, g.rivalLife, g.maxRivalLife, RED, rival(g).name.toUpperCase());
  // flood banner — the loudest thing on the frame
  const urgent = g.floodIn <= 1;
  ctx.fillStyle = urgent ? RED : '#8a5a00';
  rr(ctx, 330, 70, 620, 30, 8); ctx.fill();
  suitShape(ctx, g.floodSuit, 356, 85, 11, '#ffffff');
  txt(ctx, `FLOOD IN ${g.floodIn} — ${g.floodSuit.toUpperCase()} ROW ${g.floodRow + 1} DROWNS`,
    640, 86, 21, '#ffffff', 'center', 900);
  // weather + round + coin
  txt(ctx, weather(g).name.toUpperCase(), 1252, 34, 20, CYAN, 'right', 900);
  txt(ctx, weather(g).note, 1252, 58, 15, PAPER, 'right', 700);
  txt(ctx, `ROUND ${g.round}   COIN ${g.coin}`, 1252, 86, 19, GOLD, 'right', 900);
}

function leftPanel(ctx, g) {
  const rv = rival(g);
  panel(ctx, 12, 118, 224, 586);
  portrait(ctx, rv, g.rivalIdx, 24, 128, 200, 168, g.rivalLife <= 0 ? 'beaten' : 'stern');
  txt(ctx, `${rv.name} ${rv.title}`, 124, 314, 19, PAPER, 'center', 900);
  txt(ctx, rv.trait, 124, 336, 13.5, CYAN, 'center', 700);
  // intent bubble — the rival reads you, out loud
  ctx.fillStyle = '#fff3d6'; rr(ctx, 24, 352, 200, 74, 10); ctx.fill();
  ctx.beginPath(); ctx.moveTo(104, 352); ctx.lineTo(124, 334); ctx.lineTo(144, 352); ctx.closePath(); ctx.fill();
  wrap(ctx, `"${intentText(g)}."`, 124, 374, 182, 16, INK, 20, 'center', 900);
  txt(ctx, 'READS YOU: floods your best suit', 124, 442, 12, GOLD, 'center', 900);
  // rival hand: backs + one open card
  txt(ctx, `${rv.name.toUpperCase()}'S HAND`, 24, 466, 14, PAPER, 'left', 900);
  g.rivalHand.slice(0, 4).forEach((c, i) => drawCardBack(ctx, 24 + i * 38, 480, 34, 50));
  if (g.rivalHand[4]) {
    const c = g.rivalHand[4];
    ctx.fillStyle = PAPER; rr(ctx, 180, 476, 42, 58, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = RED; rr(ctx, 180, 476, 42, 58, 7); ctx.stroke();
    ctx.fillStyle = SUITS[c.suit].color; ctx.fillRect(182, 478, 38, 20);
    suitShape(ctx, c.suit, 201, 488, 8, SUITS[c.suit].deep);
    txt(ctx, String(c.value), 201, 516, 24, INK, 'center', 900);
  }
  counterWheel(ctx, 124, 608, 54, 12.5);
}

function board(ctx, g, t) {
  // flood row warning frame
  const fr = cellRect(g.floodRow * 3);
  ctx.fillStyle = 'rgba(255,71,87,0.16)';
  rr(ctx, fr.x - 7, fr.y - 7, cellW * 3 + gap * 2 + 14, cellH + 14, 14); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = RED; ctx.setLineDash([14, 8]);
  rr(ctx, fr.x - 7, fr.y - 7, cellW * 3 + gap * 2 + 14, cellH + 14, 14); ctx.stroke();
  ctx.setLineDash([]);
  // stalls
  for (let i = 0; i < 9; i++) {
    const r = cellRect(i), cell = g.board[i];
    ctx.fillStyle = 'rgba(90,58,34,0.9)'; rr(ctx, r.x - 3, r.y + r.h - 8, r.w + 6, 14, 5); ctx.fill();
    if (!cell) {
      ctx.fillStyle = i === g.hintCell ? 'rgba(255,201,60,0.3)' : 'rgba(6,34,46,0.72)';
      rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
      ctx.lineWidth = i === g.cursor || i === g.hover ? 5 : 2.5;
      ctx.strokeStyle = i === g.hintCell ? GOLD : i === g.cursor ? PAPER : 'rgba(253,246,227,0.4)';
      ctx.setLineDash([9, 7]); rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke(); ctx.setLineDash([]);
      const ghostHere = g.hand[g.selected] && (i === g.cursor || i === g.hover) && g.screen === 'play';
      if (!ghostHere)
        txt(ctx, i === g.hintCell ? 'HINT: PLACE HERE' : 'EMPTY STALL', r.x + r.w / 2, r.y + r.h / 2, 16,
          i === g.hintCell ? GOLD : 'rgba(253,246,227,0.55)', 'center', 900);
      if (ghostHere)
        drawCard(ctx, g.hand[g.selected], r.x, r.y, r.w, r.h, { owner: 'you', ghost: true });
      if (i === g.hintCell) {
        // tag straddles the bottom edge, over the empty header centre below —
        // never over the ghost card's name or the row above
        ctx.fillStyle = GOLD; rr(ctx, r.x + r.w / 2 - 62, r.y + r.h - 12, 124, 24, 7); ctx.fill();
        txt(ctx, 'HINT: PLACE HERE', r.x + r.w / 2, r.y + r.h, 13.5, INK, 'center', 900);
      }
    } else {
      const danger = Math.floor(i / 3) === g.floodRow && !beatsSuit(cell.card.suit, g.floodSuit)
        && cell.card.effect !== 'anchor' && cell.card.effect !== 'raft' && !cell.rafted;
      drawCard(ctx, cell.card, r.x, r.y, r.w, r.h, {
        owner: cell.owner, eff: effectiveValue(g, i), rafted: cell.rafted, danger,
      });
    }
  }
  // combo ropes: badge sits in the gap between the two cards and the rope
  // only spans that gap, so no name or effect text is ever crossed out
  for (const link of comboLinks(g)) {
    const a = cellRect(link.a), b = cellRect(link.b);
    const horiz = a.y === b.y;
    // vertical badge sits over the empty header centre-right of the card
    // below, clear of its suit word (left) and value (right)
    const mx = horiz ? (a.x + a.w + b.x) / 2 : a.x + a.w * 0.63;
    const my = horiz ? a.y + a.h / 2 : (a.y + a.h + b.y) / 2;
    ctx.strokeStyle = link.owner === 'you' ? GOLD : RED;
    ctx.lineWidth = 5; ctx.setLineDash([7, 5]);
    ctx.beginPath();
    if (horiz) { ctx.moveTo(a.x + a.w - 2, my); ctx.lineTo(b.x + 2, my); }
    else { ctx.moveTo(mx, a.y + a.h - 2); ctx.lineTo(mx, b.y + 2); }
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = link.owner === 'you' ? GOLD : RED;
    ctx.beginPath(); ctx.arc(mx, my, 13, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    txt(ctx, 'x2', mx, my + 1, 13, INK, 'center', 900);
  }
  // THE FLOODLINE — diagonal water cutting the frame, crest + ripples + bubbles
  const level = g.screen === 'loss' ? 0.16 : g.screen === 'boon' || g.screen === 'campaign' ? 0.86
    : 0.55 + (2 - g.floodIn) * 0.1;
  const yL = boardY + 404 * level + Math.sin(t / 500) * 4;
  const yR = yL - 118;
  ctx.save();
  ctx.beginPath(); ctx.rect(boardX - 14, boardY - 14, 642, 432); ctx.clip();
  const wg = ctx.createLinearGradient(0, yR, 0, boardY + 418);
  wg.addColorStop(0, 'rgba(30,170,225,0.26)'); wg.addColorStop(1, 'rgba(6,80,130,0.48)');
  ctx.fillStyle = wg;
  ctx.beginPath(); ctx.moveTo(boardX - 14, yL);
  for (let x = boardX - 14; x <= boardX + 628; x += 24) {
    const base = yL + (yR - yL) * ((x - boardX + 14) / 642);
    ctx.lineTo(x, base + Math.sin(x / 34 + t / 300) * 5);
  }
  ctx.lineTo(boardX + 628, boardY + 418); ctx.lineTo(boardX - 14, boardY + 418); ctx.closePath(); ctx.fill();
  // crest foam — thin enough that card text under the line stays readable
  ctx.strokeStyle = 'rgba(234,252,255,0.78)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = boardX - 14; x <= boardX + 628; x += 16) {
    const base = yL + (yR - yL) * ((x - boardX + 14) / 642);
    const yy = base + Math.sin(x / 34 + t / 300) * 5;
    x === boardX - 14 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
  }
  ctx.stroke();
  // ripples + bubbles under the line
  ctx.strokeStyle = 'rgba(220,250,255,0.75)'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 14; i++) {
    const x = boardX + 30 + ((i * 167) % 580), y = yL - 60 + ((i * 61) % 150);
    if (y < boardY + 400) { ctx.beginPath(); ctx.ellipse(x, y, 16 + (i % 3) * 7, 5, 0, 0, 7); ctx.stroke(); }
  }
  ctx.fillStyle = 'rgba(230,252,255,0.8)';
  for (let i = 0; i < 26; i++) {
    const x = boardX + 16 + ((i * 131) % 600), y = boardY + 120 + ((i * 83 + t / 14) % 290);
    if (y > yL - 90) { ctx.beginPath(); ctx.arc(x, y, 2.5 + (i % 3), 0, 7); ctx.fill(); }
  }
  ctx.restore();
  // no label pill on the water: it always landed on a card's text or value.
  // The flood banner up top already names the line.
}

function rightPanel(ctx, g) {
  panel(ctx, 874, 118, 394, 586);
  txt(ctx, 'ROW SCORES', 892, 140, 17, GOLD, 'left', 900);
  txt(ctx, 'YOU  vs  ' + rival(g).name.toUpperCase(), 1252, 140, 15, PAPER, 'right', 900);
  for (let row = 0; row < 3; row++) {
    const t = rowTotals(g, row), y = 172 + row * 40;
    if (row === g.floodRow) { ctx.fillStyle = 'rgba(255,71,87,0.25)'; rr(ctx, 886, y - 17, 370, 34, 8); ctx.fill(); }
    txt(ctx, `Row ${row + 1}${row === g.floodRow ? '  FLOODS' : ''}`, 892, y, 17,
      row === g.floodRow ? '#ffb3ba' : PAPER, 'left', 900);
    txt(ctx, `${t.you}`, 1110, y, 24, '#2ee66b', 'center', 900);
    txt(ctx, 'vs', 1150, y, 16, PAPER, 'center', 700);
    txt(ctx, `${t.foe}`, 1178, y, 24, RED, 'center', 900);
    txt(ctx, t.you > t.foe ? 'YOURS' : t.you < t.foe ? 'THEIRS' : 'TIED', 1252, y, 13,
      t.you > t.foe ? '#2ee66b' : t.you < t.foe ? RED : GOLD, 'right', 900);
  }
  // combo ledger
  const links = comboLinks(g);
  txt(ctx, 'COMBOS (ropes)', 892, 300, 17, GOLD, 'left', 900);
  const yours = links.filter((l) => l.owner === 'you').length;
  const theirs = links.length - yours;
  txt(ctx, `You x${yours}   ${rival(g).name} x${theirs}   neighbours +2 each`,
    892, 326, 15, PAPER, 'left', 700);
  if (g.washed.length)
    txt(ctx, `Washed away: ${g.washed.map((w) => `${w.card.suit} ${w.card.value}`).join(', ')}`,
      892, 350, 15, CYAN, 'left', 700);
  // hint box with the count
  ctx.fillStyle = 'rgba(255,201,60,0.16)'; rr(ctx, 886, 366, 370, 88, 10); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = GOLD; rr(ctx, 886, 366, 370, 88, 10); ctx.stroke();
  txt(ctx, 'HINT', 900, 386, 15, GOLD, 'left', 900);
  wrap(ctx, g.hint || 'Press H for the best counted move.', 900, 412, 344, 17.5, PAPER, 22, 'left', 800);
  // coin actions
  for (const [key, label] of [['reroll', 'REROLL 3c [Q]'], ['buy', 'BUY 4c [B]'], ['hint', 'HINT [H]']]) {
    const b = BTN[key];
    ctx.fillStyle = key === 'hint' ? '#8a5a00' : '#0e5a74';
    rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = CYAN; rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.stroke();
    txt(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 15.5, PAPER, 'center', 900);
  }
  txt(ctx, `Coin ${g.coin} · Boons: ${g.boons.length ? g.boons.join(', ') : 'none yet'}`, 892, 536, 14.5, GOLD, 'left', 700);
  // log
  txt(ctx, 'MARKET LOG', 892, 562, 15, GOLD, 'left', 900);
  let logY = 584;
  for (const line of g.log.slice(-5)) {
    logY = wrap(ctx, line, 892, logY, 362, 14.5, 'rgba(253,246,227,0.85)', 18, 'left', 600) + 20;
    if (logY > 696) break;
  }
}

function hand(ctx, g) {
  ctx.fillStyle = 'rgba(6,34,46,0.9)'; rr(ctx, boardX + 92, handY - 26, 430, 24, 8); ctx.fill();
  txt(ctx, g.turn === 'player' ? 'YOUR HAND — click a card, then a stall (1-5, arrows, Enter)'
    : `${rival(g).name.toUpperCase()} IS MOVING…`,
    boardX + 307, handY - 13, 15, g.turn === 'player' ? GOLD : RED, 'center', 900);
  g.hand.forEach((card, i) => {
    const r = handRect(i, g.hand.length);
    const lift = i === g.selected ? -14 : i === g.hoverHand ? -7 : 0;
    drawCard(ctx, card, r.x, r.y + lift, r.w, r.h, { owner: 'you', selected: i === g.selected });
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(r.x + 14, r.y + lift + r.h - 22, 12, 0, 7); ctx.fill();
    txt(ctx, String(i + 1), r.x + 14, r.y + lift + r.h - 21, 15, GOLD, 'center', 900);
  });
}

export function drawPlay(ctx, g, t) {
  background(ctx, t);
  topBar(ctx, g);
  leftPanel(ctx, g);
  board(ctx, g, t);
  rightPanel(ctx, g);
  hand(ctx, g);
  if (g.paused) {
    ctx.fillStyle = 'rgba(4,20,28,0.72)'; ctx.fillRect(0, 0, 1280, 720);
    txt(ctx, 'PAUSED', 640, 320, 64, GOLD, 'center', 900);
    txt(ctx, 'The water waits. Press P or Esc to resume · R to restart the match', 640, 378, 20, PAPER, 'center', 700);
  }
}

export function drawTitle(ctx, g, t) {
  background(ctx, t, 0.78);
  txt(ctx, 'FLOODLINE', 640, 84, 92, GOLD, 'center', 900);
  txt(ctx, 'THE DROWNING MARKET', 640, 140, 30, CYAN, 'center', 900);
  txt(ctx, 'Four rival merchants. One rising river. Every row you lose, the water takes.',
    640, 176, 19, PAPER, 'center', 700);
  // campaign ladder
  RIVALS.forEach((rv, i) => {
    const x = 92 + i * 282, y = 206, w = 254, h = 252;
    const state = g.beaten[i] ? 'beaten' : i === g.beaten.findIndex((b) => !b) ? 'next' : 'locked';
    panel(ctx, x, y, w, h, state === 'next' ? 'rgba(90,58,0,0.92)' : 'rgba(6,34,46,0.9)');
    portrait(ctx, rv, i, x + 47, y + 14, 160, 140, state === 'beaten' ? 'beaten' : state === 'locked' ? 'locked' : 'stern');
    txt(ctx, `${rv.name}`, x + w / 2, y + 176, 24, PAPER, 'center', 900);
    txt(ctx, rv.title, x + w / 2, y + 202, 16, CYAN, 'center', 700);
    txt(ctx, `Life ${rv.life} · ${rv.trait}`, x + w / 2, y + 226, 13.5, PAPER, 'center', 700);
    if (state === 'beaten') {
      ctx.save(); ctx.translate(x + w / 2, y + 84); ctx.rotate(-0.22);
      ctx.lineWidth = 5; ctx.strokeStyle = '#2ee66b'; rr(ctx, -86, -26, 172, 52, 8); ctx.stroke();
      txt(ctx, 'DROWNED', 0, 1, 30, '#2ee66b', 'center', 900); ctx.restore();
    } else if (state === 'next') {
      ctx.fillStyle = GOLD; rr(ctx, x + w / 2 - 62, y + h - 4, 124, 30, 8); ctx.fill();
      txt(ctx, 'NEXT RIVAL', x + w / 2, y + h + 12, 16, INK, 'center', 900);
    } else txt(ctx, 'LOCKED', x + w / 2, y + 84, 26, 'rgba(253,246,227,0.75)', 'center', 900);
  });
  // how to play + wheel
  panel(ctx, 92, 486, 760, 118);
  txt(ctx, 'HOW TO PLAY', 116, 508, 18, GOLD, 'left', 900);
  const lines = [
    'Take turns mooring trade cards on the 3x3 floating market.',
    'Same suit/value neighbours rope together: +2 each. Every 2 rounds',
    'the floodline rises and one row drowns — cards beating the flood',
    'suit raft up, the rest wash away. Win the row, deal the difference.',
  ];
  lines.forEach((l, i) => txt(ctx, l, 116, 532 + i * 19, 15, PAPER, 'left', 600));
  panel(ctx, 876, 486, 312, 118);
  counterWheel(ctx, 934, 545, 38, 10.5);
  txt(ctx, 'Salt beats Spice', 998, 512, 15, SUITS.Salt.color, 'left', 800);
  txt(ctx, 'Spice beats Silk', 998, 536, 15, SUITS.Spice.color, 'left', 800);
  txt(ctx, 'Silk beats Tide', 998, 560, 15, SUITS.Silk.color, 'left', 800);
  txt(ctx, 'Tide beats Salt', 998, 584, 15, SUITS.Tide.color, 'left', 800);
  const b = BTN.start;
  ctx.fillStyle = '#1f9d63'; rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = GOLD; rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.stroke();
  const next = g.beaten.findIndex((x) => !x);
  txt(ctx, next <= 0 ? 'ENTER THE MARKET' : `FACE ${RIVALS[next].name.toUpperCase()}`,
    640, b.y + b.h / 2 + 1, 26, '#ffffff', 'center', 900);
  txt(ctx, 'Mouse or keys 1-5 + arrows + Enter · H hint · P pause · R restart', 640, 702, 15,
    'rgba(253,246,227,0.8)', 'center', 700);
}

export function drawBoon(ctx, g, t) {
  drawPlay(ctx, g, t);
  ctx.fillStyle = 'rgba(4,20,28,0.66)'; ctx.fillRect(0, 0, 1280, 720);
  txt(ctx, `${rival(g).name.toUpperCase()} DROWNED!`, 640, 150, 62, GOLD, 'center', 900);
  txt(ctx, `You hold the market at ${g.playerLife} Life · Coin ${g.coin} · ${g.stats.damageDealt} damage dealt · ${g.stats.combos} combos roped`,
    640, 202, 20, PAPER, 'center', 800);
  txt(ctx, 'CHOOSE A BOON BEFORE THE NEXT RIVAL (click or 1-3)', 640, 262, 22, CYAN, 'center', 900);
  g.boonChoices.forEach((boon, i) => {
    const r = boonRect(i);
    ctx.fillStyle = PAPER; rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = GOLD; rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.stroke();
    suitShape(ctx, ['Salt', 'Silk', 'Tide'][i], r.x + r.w / 2, r.y + 52, 26, SUITS[['Salt', 'Silk', 'Tide'][i]].deep);
    wrap(ctx, boon.name, r.x + r.w / 2, r.y + 104, r.w - 28, 24, INK, 28, 'center', 900);
    wrap(ctx, boon.text, r.x + r.w / 2, r.y + 150, r.w - 36, 17, '#44586a', 22, 'center', 700);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(r.x + 26, r.y + r.h - 26, 15, 0, 7); ctx.fill();
    txt(ctx, String(i + 1), r.x + 26, r.y + r.h - 25, 17, GOLD, 'center', 900);
  });
  txt(ctx, `Next: ${RIVALS[g.rivalIdx + 1].name} ${RIVALS[g.rivalIdx + 1].title} — Life ${RIVALS[g.rivalIdx + 1].life}`,
    640, 592, 20, PAPER, 'center', 800);
}

export function drawEnd(ctx, g, t) {
  const won = g.screen === 'campaign';
  drawPlay(ctx, g, t);
  ctx.fillStyle = won ? 'rgba(4,32,20,0.55)' : 'rgba(10,10,40,0.62)';
  ctx.fillRect(0, 0, 1280, 720);
  txt(ctx, won ? 'THE MARKET IS YOURS' : 'THE MARKET DROWNED YOU', 640, 190, 64,
    won ? GOLD : CYAN, 'center', 900);
  txt(ctx, won ? 'All four rivals sleep under the floodline. The stalls still float — yours.'
    : `${rival(g).name} keeps the far stall. Your cards drift past, face down.`,
    640, 246, 21, PAPER, 'center', 800);
  panel(ctx, 390, 290, 500, 240);
  const rows = [
    ['Final Life', `${g.playerLife} / ${g.maxPlayerLife}`],
    ['Damage dealt / taken', `${g.stats.damageDealt} / ${g.stats.damageTaken}`],
    ['Cards moored', `${g.stats.placed}`],
    ['Combo ropes tied', `${g.stats.combos}`],
    ['Cards rafted / washed', `${g.stats.rafted} / ${g.stats.washed}`],
    ['Coin in purse', `${g.coin}`],
  ];
  rows.forEach(([k, v], i) => {
    txt(ctx, k, 430, 330 + i * 34, 18, 'rgba(253,246,227,0.85)', 'left', 700);
    txt(ctx, v, 850, 330 + i * 34, 20, GOLD, 'right', 900);
  });
  const b = BTN.again;
  ctx.fillStyle = won ? '#1f9d63' : '#0e5a74'; rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = GOLD; rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.stroke();
  txt(ctx, won ? 'PLAY AGAIN' : 'RETRY THE RIVAL', 640, b.y + b.h / 2 + 1, 25, '#ffffff', 'center', 900);
  txt(ctx, 'Enter / click to continue · Esc for the ladder', 640, 692, 15, 'rgba(253,246,227,0.85)', 'center', 700);
}

export function draw(ctx, g, t) {
  ctx.save();
  if (g.shake > 0) { ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake * 0.6); }
  if (g.screen === 'title') drawTitle(ctx, g, t);
  else if (g.screen === 'boon') drawBoon(ctx, g, t);
  else if (g.screen === 'loss' || g.screen === 'campaign') drawEnd(ctx, g, t);
  else drawPlay(ctx, g, t);
  ctx.restore();
}
