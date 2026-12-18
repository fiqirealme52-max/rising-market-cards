// FLOODLINE screens v2: storm market, diagonal floodline, campaign ladder,
// boon draft, endings. Big type, few words, water everywhere it matters.
import { SUITS, RIVALS, LAYOUT, beatsSuit } from './config.js';
import { weather, rival, effectiveValue, comboLinks, rowTotals, intentText } from './world.js';
import {
  INK, PAPER, GOLD, RED, CYAN, rr, txt, txtSh, wrap, glow, lantern,
  suitShape, cardArt, drawCard, drawCardBack, portrait, counterWheel, floodWater,
} from './render.js';

const { boardX, boardY, cellW, cellH, gap, handY, handCardW, handCardH } = LAYOUT;

export const cellRect = (i) => ({
  x: boardX + (i % 3) * (cellW + gap), y: boardY + Math.floor(i / 3) * (cellH + gap), w: cellW, h: cellH,
});
export const handRect = (i, n) => {
  const total = n * handCardW + (n - 1) * 10;
  return { x: boardX + (614 - total) / 2 + i * (handCardW + 10), y: handY, w: handCardW, h: handCardH };
};
export const BTN = {
  reroll: { x: 890, y: 456, w: 118, h: 48 }, buy: { x: 1018, y: 456, w: 118, h: 48 },
  hint: { x: 1146, y: 456, w: 106, h: 48 },
  start: { x: 490, y: 618, w: 300, h: 62 },
  again: { x: 490, y: 600, w: 300, h: 60 },
};
export const boonRect = (i) => ({ x: 250 + i * 272, y: 330, w: 248, h: 216 });

function lightning(ctx, x, y, s, alpha = 0.95) {
  ctx.save(); ctx.globalAlpha = alpha;
  glow(ctx, x, y + s * 0.5, s * 1.1, 'rgba(255,240,170,0.4)');
  ctx.fillStyle = '#fff3a6';
  ctx.beginPath();
  ctx.moveTo(x + s * 0.22, y); ctx.lineTo(x - s * 0.3, y + s * 0.58); ctx.lineTo(x - s * 0.02, y + s * 0.58);
  ctx.lineTo(x - s * 0.34, y + s * 1.15); ctx.lineTo(x + s * 0.34, y + s * 0.44); ctx.lineTo(x + s * 0.05, y + s * 0.44);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function background(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#041e2e'); grad.addColorStop(0.42, '#0a4258');
  grad.addColorStop(0.72, '#14506a'); grad.addColorStop(1, '#06222e');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 720);
  // warm market glow low in the frame, storm above
  glow(ctx, 640, 560, 620, 'rgba(255,150,60,0.16)');
  glow(ctx, 180, 640, 340, 'rgba(255,120,80,0.12)');
  glow(ctx, 1120, 620, 340, 'rgba(255,170,60,0.12)');
  // storm clouds
  ctx.fillStyle = 'rgba(4,24,38,0.85)';
  for (let i = 0; i < 9; i++) {
    const x = i * 165 + Math.sin(i * 4.7) * 30, y = 6 + (i % 3) * 17;
    ctx.beginPath();
    ctx.ellipse(x, y, 118, 34, 0, 0, 7);
    ctx.ellipse(x + 66, y + 12, 84, 27, 0, 0, 7);
    ctx.ellipse(x - 70, y + 13, 78, 25, 0, 0, 7);
    ctx.fill();
  }
  lightning(ctx, 1152, 34, 92, 0.9);
  lightning(ctx, 118, 22, 58, 0.55);
  // distant floating stalls with lit windows
  for (let i = 0; i < 9; i++) {
    const x = 24 + i * 148 + Math.sin(i * 7.3) * 16, y = 74 + (i % 3) * 15;
    ctx.fillStyle = 'rgba(5,28,42,0.92)';
    ctx.fillRect(x, y, 78, 44);
    ctx.fillStyle = ['rgba(255,79,163,0.75)', 'rgba(255,159,28,0.75)', 'rgba(39,194,232,0.75)'][i % 3];
    ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x + 39, y - 30); ctx.lineTo(x + 88, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,201,60,0.95)';
    ctx.fillRect(x + 14, y + 14, 16, 18); ctx.fillRect(x + 48, y + 14, 16, 18);
    lantern(ctx, x + 39, y + 40, 6);
  }
  // lantern strings sagging across the top
  for (const [y0, sag, n] of [[16, 44, 11], [52, 34, 9]]) {
    ctx.strokeStyle = 'rgba(10,36,50,0.8)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-10, y0);
    ctx.quadraticCurveTo(640, y0 + sag * 2, 1290, y0); ctx.stroke();
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n;
      const x = -10 + 1300 * f;
      const y = y0 + sag * 2 * 2 * f * (1 - f) + 13;
      lantern(ctx, x, y, 8.5, ['#ffb347', '#ff7ab8', '#ffd94d', '#7ae0ff'][i % 4]);
    }
  }
  // rain
  ctx.strokeStyle = 'rgba(170,228,252,0.34)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 130; i++) {
    const x = ((i * 173 + t * 0.26) % 1340) - 30, y = (i * 97 + t * 0.62) % 740;
    ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 23);
  }
  ctx.stroke();
}

function foregroundRain(ctx, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(190,238,255,0.16)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 64; i++) {
    const x = ((i * 211 + t * 0.34) % 1340) - 30, y = (i * 131 + t * 0.78) % 740;
    ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 30);
  }
  ctx.stroke();
  ctx.restore();
}

function panel(ctx, x, y, w, h, fill = 'rgba(5,30,44,0.92)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, fill); g.addColorStop(1, 'rgba(4,22,34,0.95)');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 15); ctx.fill();
  ctx.restore();
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(57,213,240,0.5)'; rr(ctx, x, y, w, h, 15); ctx.stroke();
  ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(255,201,60,0.35)';
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 11); ctx.stroke();
}

function lifeBar(ctx, x, y, w, life, max, color, label) {
  txtSh(ctx, label, x, y - 14, 17, PAPER);
  txtSh(ctx, `${life}`, x + w, y - 14, 27, color, 'right');
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; rr(ctx, x, y, w, 19, 9); ctx.fill();
  if (life > 0) {
    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, color); g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    rr(ctx, x + 2, y + 2, Math.max(16, (w - 4) * life / max), 15, 7); ctx.fill();
  }
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(253,246,227,0.65)'; rr(ctx, x, y, w, 19, 9); ctx.stroke();
}

function coinIcon(ctx, x, y, r, n) {
  glow(ctx, x, y, r * 2.1, 'rgba(255,201,60,0.4)');
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r);
  g.addColorStop(0, '#fff0b3'); g.addColorStop(0.6, GOLD); g.addColorStop(1, '#b8860b');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#8a5a00'; ctx.stroke();
  txt(ctx, 'C', x, y + 1, r * 1.15, '#8a5a00', 'center', 900);
  if (n !== undefined) txtSh(ctx, String(n), x + r + 7, y + 1, 23, GOLD);
}

function topBar(ctx, g, t) {
  panel(ctx, 12, 10, 1256, 96);
  txtSh(ctx, 'FLOODLINE', 30, 39, 37, GOLD);
  txt(ctx, 'THE DROWNING MARKET', 32, 73, 15.5, CYAN, 'left', 900);
  lifeBar(ctx, 268, 50, 238, g.playerLife, g.maxPlayerLife, '#2ee66b', 'YOU');
  txtSh(ctx, 'VS', 640, 42, 23, PAPER, 'center');
  lifeBar(ctx, 668, 50, 238, g.rivalLife, g.maxRivalLife, RED, rival(g).name.toUpperCase());
  // flood banner — red, foam-crested, the loudest thing on the frame
  const urgent = g.floodIn <= 1;
  const bg = ctx.createLinearGradient(330, 68, 950, 100);
  bg.addColorStop(0, urgent ? '#c81e2e' : '#8a5a00');
  bg.addColorStop(0.5, urgent ? RED : '#c98a12');
  bg.addColorStop(1, urgent ? '#c81e2e' : '#8a5a00');
  ctx.fillStyle = bg; rr(ctx, 330, 68, 620, 32, 9); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = 338; x <= 942; x += 14) {
    const y = 69 + Math.sin(x / 26 + t / 300) * 2.4;
    x === 338 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(362, 85, 13, 0, 7); ctx.fill();
  suitShape(ctx, g.floodSuit, 362, 85, 9, SUITS[g.floodSuit].deep);
  txtSh(ctx, `FLOOD IN ${g.floodIn} — ${g.floodSuit.toUpperCase()} ROW ${g.floodRow + 1} DROWNS`,
    648, 85, 22, '#ffffff', 'center');
  // weather + round + coin
  ctx.fillStyle = '#cfe8f2';
  ctx.beginPath();
  ctx.ellipse(1018, 30, 17, 11, 0, 0, 7); ctx.ellipse(1034, 25, 14, 12, 0, 0, 7);
  ctx.ellipse(1048, 31, 15, 10, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = CYAN; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath();
  for (const dx of [-11, 0, 11]) { ctx.moveTo(1033 + dx, 42); ctx.lineTo(1029 + dx, 52); }
  ctx.stroke();
  txtSh(ctx, weather(g).name.toUpperCase(), 1252, 31, 21, CYAN, 'right');
  txt(ctx, weather(g).note, 1252, 56, 16, PAPER, 'right', 800);
  txtSh(ctx, `ROUND ${g.round}`, 1136, 85, 20, PAPER, 'right');
  coinIcon(ctx, 1166, 84, 14, g.coin);
}

function leftPanel(ctx, g) {
  const rv = rival(g);
  panel(ctx, 12, 118, 224, 586);
  portrait(ctx, rv, g.rivalIdx, 24, 128, 200, 188, g.rivalLife <= 0 ? 'beaten' : 'stern');
  txtSh(ctx, `${rv.name} ${rv.title}`, 124, 338, 20.5, PAPER, 'center');
  txt(ctx, rv.trait, 124, 360, 15, CYAN, 'center', 800);
  // intent bubble — the rival reads you, out loud
  ctx.fillStyle = '#fff3d6'; rr(ctx, 24, 386, 200, 78, 11); ctx.fill();
  ctx.beginPath(); ctx.moveTo(102, 386); ctx.lineTo(124, 368); ctx.lineTo(146, 386); ctx.closePath(); ctx.fill();
  ctx.fillStyle = RED; rr(ctx, 74, 378, 100, 20, 7); ctx.fill();
  txt(ctx, 'READS YOU', 124, 389, 12.5, '#ffffff', 'center', 900);
  wrap(ctx, `"${intentText(g)}."`, 124, 414, 184, 16.5, INK, 20, 'center', 900);
  txtSh(ctx, `${rv.name.toUpperCase()}'S HAND`, 24, 480, 15, PAPER);
  g.rivalHand.slice(0, 4).forEach((c, i) => drawCardBack(ctx, 24 + i * 38, 494, 34, 52, (i - 1.5) * 0.05));
  if (g.rivalHand[4]) {
    const c = g.rivalHand[4];
    ctx.save(); ctx.translate(201, 522); ctx.rotate(0.06); ctx.translate(-21, -29);
    ctx.fillStyle = PAPER; rr(ctx, 0, 0, 42, 58, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = RED; rr(ctx, 0, 0, 42, 58, 7); ctx.stroke();
    ctx.fillStyle = SUITS[c.suit].color; ctx.fillRect(2, 2, 38, 20);
    suitShape(ctx, c.suit, 21, 12, 8, SUITS[c.suit].deep);
    txt(ctx, String(c.value), 21, 40, 25, INK, 'center', 900);
    ctx.restore();
  }
  counterWheel(ctx, 124, 630, 48, 11.5);
}

function board(ctx, g, t) {
  // wooden dock under the market
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
  const dg = ctx.createLinearGradient(0, boardY - 12, 0, boardY + 430);
  dg.addColorStop(0, '#5a3a22'); dg.addColorStop(1, '#33200f');
  ctx.fillStyle = dg; rr(ctx, boardX - 13, boardY - 12, 640, 440, 16); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
  for (let i = 1; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(boardX - 13, boardY - 12 + i * 63);
    ctx.lineTo(boardX + 627, boardY - 12 + i * 63); ctx.stroke();
  }
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,201,60,0.4)';
  rr(ctx, boardX - 13, boardY - 12, 640, 440, 16); ctx.stroke();
  lantern(ctx, boardX - 2, boardY - 16, 10);
  lantern(ctx, boardX + 616, boardY - 16, 10, '#ff7ab8');
  // flood row warning frame
  const fr = cellRect(g.floodRow * 3);
  ctx.fillStyle = 'rgba(255,71,87,0.18)';
  rr(ctx, fr.x - 7, fr.y - 7, cellW * 3 + gap * 2 + 14, cellH + 14, 14); ctx.fill();
  ctx.lineWidth = 4.5; ctx.strokeStyle = RED; ctx.setLineDash([15, 8]);
  rr(ctx, fr.x - 7, fr.y - 7, cellW * 3 + gap * 2 + 14, cellH + 14, 14); ctx.stroke();
  ctx.setLineDash([]);
  const awning = ['#ff4fa3', '#ff9f1c', '#27c2e8'];
  for (let i = 0; i < 9; i++) {
    const r = cellRect(i), cell = g.board[i], row = Math.floor(i / 3), col = i % 3;
    if (!cell) {
      const ig = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
      ig.addColorStop(0, i === g.hintCell ? 'rgba(120,84,10,0.95)' : 'rgba(8,42,60,0.95)');
      ig.addColorStop(1, 'rgba(4,24,38,0.97)');
      ctx.fillStyle = ig; rr(ctx, r.x, r.y, r.w, r.h, 11); ctx.fill();
      // striped stall awning
      ctx.save(); rr(ctx, r.x, r.y, r.w, r.h, 11); ctx.clip();
      for (let sIdx = 0; sIdx < 8; sIdx++) {
        ctx.fillStyle = sIdx % 2 ? '#fdf6e3' : awning[col];
        ctx.beginPath();
        ctx.moveTo(r.x + sIdx * r.w / 8, r.y); ctx.lineTo(r.x + (sIdx + 1) * r.w / 8, r.y);
        ctx.lineTo(r.x + (sIdx + 1) * r.w / 8 - 6, r.y + 24); ctx.lineTo(r.x + sIdx * r.w / 8 - 6, r.y + 24);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = 'rgba(90,58,34,0.95)'; ctx.fillRect(r.x, r.y + r.h - 15, r.w, 15);
      ctx.restore();
      lantern(ctx, r.x + r.w - 20, r.y + 44, 7);
      ctx.lineWidth = i === g.cursor || i === g.hover ? 5 : 2.5;
      ctx.strokeStyle = i === g.hintCell ? GOLD : i === g.cursor ? PAPER : 'rgba(253,246,227,0.45)';
      ctx.setLineDash([9, 7]); rr(ctx, r.x, r.y, r.w, r.h, 11); ctx.stroke(); ctx.setLineDash([]);
      const ghostHere = g.hand[g.selected] && (i === g.cursor || i === g.hover) && g.screen === 'play';
      if (!ghostHere)
        txtSh(ctx, i === g.hintCell ? 'HINT: PLACE HERE' : 'EMPTY STALL', r.x + r.w / 2, r.y + r.h / 2 + 8, 17,
          i === g.hintCell ? GOLD : 'rgba(253,246,227,0.6)', 'center');
      if (ghostHere)
        drawCard(ctx, g.hand[g.selected], r.x, r.y, r.w, r.h, { owner: 'you', ghost: true });
    } else {
      const danger = row === g.floodRow && !beatsSuit(cell.card.suit, g.floodSuit)
        && cell.card.effect !== 'anchor' && cell.card.effect !== 'raft' && !cell.rafted;
      const inFlood = row === g.floodRow;
      // raft logs under cards the water is about to test
      if (cell.rafted || inFlood) {
        ctx.fillStyle = '#7a4f26';
        for (const f of [0.16, 0.5, 0.84]) {
          ctx.beginPath(); ctx.ellipse(r.x + r.w * f, r.y + r.h + 3, 30, 8, 0, 0, 7); ctx.fill();
        }
        ctx.fillStyle = '#c9a45c';
        for (const f of [0.16, 0.5, 0.84]) {
          ctx.beginPath(); ctx.arc(r.x + r.w * f - 26, r.y + r.h + 3, 6, 0, 7); ctx.fill();
        }
      }
      const tilt = inFlood ? [-0.045, 0.032, -0.026][col] : [-0.008, 0.01, -0.006][col];
      const bob = inFlood ? Math.sin(t / 520 + i * 1.7) * 2.6 : 0;
      drawCard(ctx, cell.card, r.x, r.y + bob, r.w, r.h, {
        owner: cell.owner, eff: effectiveValue(g, i), rafted: cell.rafted, danger, tilt,
      });
    }
  }
  // combo ropes with knot badges in the gaps
  for (const link of comboLinks(g)) {
    const a = cellRect(link.a), b = cellRect(link.b);
    const horiz = a.y === b.y;
    const mx = horiz ? (a.x + a.w + b.x) / 2 : a.x + a.w * 0.63;
    const my = horiz ? a.y + a.h / 2 : (a.y + a.h + b.y) / 2;
    ctx.strokeStyle = link.owner === 'you' ? GOLD : RED;
    ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.setLineDash([8, 5]);
    ctx.beginPath();
    if (horiz) { ctx.moveTo(a.x + a.w - 2, my); ctx.lineTo(b.x + 2, my); }
    else { ctx.moveTo(mx, a.y + a.h - 2); ctx.lineTo(mx, b.y + 2); }
    ctx.stroke(); ctx.setLineDash([]);
    glow(ctx, mx, my, 26, link.owner === 'you' ? 'rgba(255,201,60,0.45)' : 'rgba(255,71,87,0.45)');
    ctx.fillStyle = link.owner === 'you' ? GOLD : RED;
    ctx.beginPath(); ctx.arc(mx, my, 14, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    txt(ctx, 'x2', mx, my + 1, 14, INK, 'center', 900);
  }
  // THE FLOODLINE cuts diagonally across the board, over the bottom row
  let yL, yR;
  if (g.screen === 'loss') { yL = 474; yR = 372; }
  else if (g.screen === 'boon' || g.screen === 'campaign') { yL = 582; yR = 522; }
  else if (g.floodIn <= 1) { yL = 544; yR = 486; }
  else { yL = 574; yR = 524; }
  floodWater(ctx, t, boardX - 14, yL, boardX + 628, yR, boardY + 428);
  // hint tag above the water so it always reads
  if (g.hintCell >= 0 && g.screen === 'play' && !g.board[g.hintCell]) {
    const r = cellRect(g.hintCell);
    ctx.fillStyle = GOLD; rr(ctx, r.x + r.w / 2 - 66, r.y + r.h - 13, 132, 26, 8); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = INK; rr(ctx, r.x + r.w / 2 - 66, r.y + r.h - 13, 132, 26, 8); ctx.stroke();
    txt(ctx, 'HINT: PLACE HERE', r.x + r.w / 2, r.y + r.h + 1, 14, INK, 'center', 900);
  }
}

function rightPanel(ctx, g) {
  panel(ctx, 874, 118, 394, 586);
  txtSh(ctx, 'ROW SCORES', 892, 140, 18, GOLD);
  txt(ctx, 'YOU  vs  ' + rival(g).name.toUpperCase(), 1252, 140, 16, PAPER, 'right', 900);
  for (let row = 0; row < 3; row++) {
    const t = rowTotals(g, row), y = 172 + row * 37;
    if (row === g.floodRow) {
      ctx.fillStyle = 'rgba(255,71,87,0.28)'; rr(ctx, 886, y - 17, 370, 35, 9); ctx.fill();
      ctx.strokeStyle = RED; ctx.lineWidth = 2.5; rr(ctx, 886, y - 17, 370, 35, 9); ctx.stroke();
    }
    txtSh(ctx, `Row ${row + 1}${row === g.floodRow ? '  FLOODS' : ''}`, 892, y, 18,
      row === g.floodRow ? '#ffb3ba' : PAPER);
    txtSh(ctx, `${t.you}`, 1106, y, 27, '#2ee66b', 'center');
    txt(ctx, 'vs', 1146, y, 16, PAPER, 'center', 700);
    txtSh(ctx, `${t.foe}`, 1176, y, 27, RED, 'center');
    txt(ctx, t.you > t.foe ? 'YOURS' : t.you < t.foe ? 'THEIRS' : 'TIED', 1252, y, 14,
      t.you > t.foe ? '#2ee66b' : t.you < t.foe ? RED : GOLD, 'right', 900);
  }
  const links = comboLinks(g);
  const yours = links.filter((l) => l.owner === 'you').length;
  const theirs = links.length - yours;
  txtSh(ctx, 'COMBOS', 892, 288, 18, GOLD);
  txt(ctx, 'roped neighbours +2 each', 1252, 288, 15, PAPER, 'right', 700);
  for (const [x, label, n, col] of [[892, 'YOU', yours, GOLD], [1072, rival(g).name.toUpperCase(), theirs, RED]]) {
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, x, 304, 168, 36, 10); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = col; rr(ctx, x, 304, 168, 36, 10); ctx.stroke();
    txtSh(ctx, `${label}  x${n}`, x + 84, 323, 19, col, 'center');
  }
  if (g.washed.length)
    txt(ctx, `Washed away: ${g.washed.map((w) => `${w.card.suit} ${w.card.value}`).join(', ')}`,
      892, 358, 15.5, CYAN, 'left', 800);
  // hint box — big type, two lines max
  ctx.fillStyle = 'rgba(255,201,60,0.15)'; rr(ctx, 886, 372, 370, 74, 11); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = GOLD; rr(ctx, 886, 372, 370, 74, 11); ctx.stroke();
  txtSh(ctx, 'HINT', 902, 390, 15, GOLD);
  wrap(ctx, g.hint || 'Press H for the best counted move.', 902, 414, 340, 17.5, PAPER, 21, 'left', 800);
  for (const [key, label] of [['reroll', 'REROLL 3c [Q]'], ['buy', 'BUY 4c [B]'], ['hint', 'HINT [H]']]) {
    const b = BTN[key];
    const bg = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
    bg.addColorStop(0, key === 'hint' ? '#c98a12' : '#17779c');
    bg.addColorStop(1, key === 'hint' ? '#8a5a00' : '#0a4258');
    ctx.fillStyle = bg; rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = key === 'hint' ? GOLD : CYAN;
    rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
    txtSh(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 16, '#ffffff', 'center');
  }
  coinIcon(ctx, 906, 528, 13, g.coin);
  txt(ctx, g.boons.length ? `Boons: ${g.boons.join(', ')}` : 'No boons yet — drown a rival',
    972, 529, 15, GOLD, 'left', 800);
  txtSh(ctx, 'MARKET LOG', 892, 560, 16, GOLD);
  let logY = 584;
  for (const line of g.log.slice(-3)) {
    suitShape(ctx, 'Tide', 900, logY, 7, CYAN);
    logY = wrap(ctx, line, 916, logY, 336, 15, 'rgba(253,246,227,0.92)', 18, 'left', 650) + 21;
    if (logY > 692) break;
  }
}

function hand(ctx, g) {
  ctx.fillStyle = 'rgba(5,30,44,0.94)'; rr(ctx, boardX + 92, handY - 27, 430, 26, 9); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,201,60,0.55)';
  rr(ctx, boardX + 92, handY - 27, 430, 26, 9); ctx.stroke();
  txtSh(ctx, g.turn === 'player' ? 'YOUR HAND — click a card, then a stall' : `${rival(g).name.toUpperCase()} IS MOVING…`,
    boardX + 307, handY - 13, 16, g.turn === 'player' ? GOLD : RED, 'center');
  g.hand.forEach((card, i) => {
    const r = handRect(i, g.hand.length);
    const lift = i === g.selected ? -17 : i === g.hoverHand ? -8 : 0;
    const tilt = (i - (g.hand.length - 1) / 2) * 0.028;
    drawCard(ctx, card, r.x, r.y + lift, r.w, r.h, {
      owner: 'you', selected: i === g.selected, tilt: i === g.selected ? 0 : tilt,
    });
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(r.x + 15, r.y + lift + r.h - 24, 13, 0, 7); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = GOLD; ctx.stroke();
    txt(ctx, String(i + 1), r.x + 15, r.y + lift + r.h - 23, 16, GOLD, 'center', 900);
  });
}

export function drawPlay(ctx, g, t) {
  background(ctx, t);
  topBar(ctx, g, t);
  leftPanel(ctx, g);
  board(ctx, g, t);
  rightPanel(ctx, g);
  hand(ctx, g);
  // the river laps over the feet of your hand
  floodWater(ctx, t, boardX - 14, 712, boardX + 628, 696, 720, 0.96);
  if (g.paused) {
    ctx.fillStyle = 'rgba(4,20,28,0.74)'; ctx.fillRect(0, 0, 1280, 720);
    txtSh(ctx, 'PAUSED', 640, 320, 66, GOLD, 'center');
    txt(ctx, 'The water waits. Press P or Esc to resume · R to restart the match', 640, 380, 20, PAPER, 'center', 700);
  }
}

function foamLine(ctx, x0, x1, y, t) {
  ctx.strokeStyle = '#f4feff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 14) {
    const yy = y + Math.sin(x / 34 + t / 340) * 4;
    x === x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
  }
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (let x = x0 + 10; x < x1; x += 42) {
    ctx.beginPath(); ctx.arc(x, y - 3 + Math.sin(x / 24 + t / 260) * 3, 5.5, 0, 7); ctx.fill();
  }
}

export function drawTitle(ctx, g, t) {
  background(ctx, t);
  txtSh(ctx, 'FLOODLINE', 640, 82, 96, GOLD, 'center');
  txtSh(ctx, 'THE DROWNING MARKET', 640, 140, 31, CYAN, 'center');
  foamLine(ctx, 330, 950, 164, t);
  txtSh(ctx, 'Four rival merchants. One rising river. Every row you lose, the water takes.',
    640, 190, 19, PAPER, 'center', 800);
  RIVALS.forEach((rv, i) => {
    const x = 92 + i * 282, y = 216, w = 254, h = 246;
    const state = g.beaten[i] ? 'beaten' : i === g.beaten.findIndex((b) => !b) ? 'next' : 'locked';
    if (state === 'next') glow(ctx, x + w / 2, y + h / 2, 210, 'rgba(255,201,60,0.3)');
    panel(ctx, x, y, w, h, state === 'next' ? 'rgba(96,62,4,0.94)' : 'rgba(5,30,44,0.92)');
    portrait(ctx, rv, i, x + 42, y + 13, 170, 146, state === 'beaten' ? 'beaten' : state === 'locked' ? 'locked' : 'stern');
    txtSh(ctx, rv.name, x + w / 2, y + 182, 25, PAPER, 'center');
    txt(ctx, rv.title, x + w / 2, y + 208, 16.5, CYAN, 'center', 800);
    txt(ctx, `Life ${rv.life} · ${rv.trait}`, x + w / 2, y + 230, 14, PAPER, 'center', 700);
    if (state === 'beaten') {
      ctx.save(); ctx.translate(x + w / 2, y + 84); ctx.rotate(-0.22);
      ctx.lineWidth = 5; ctx.strokeStyle = '#2ee66b'; rr(ctx, -88, -27, 176, 54, 9); ctx.stroke();
      txtSh(ctx, 'DROWNED', 0, 1, 31, '#2ee66b', 'center'); ctx.restore();
    } else if (state === 'next') {
      ctx.fillStyle = GOLD; rr(ctx, x + w / 2 - 64, y + h - 5, 128, 31, 9); ctx.fill();
      txt(ctx, 'NEXT RIVAL', x + w / 2, y + h + 11, 16, INK, 'center', 900);
    } else txtSh(ctx, 'LOCKED', x + w / 2, y + 84, 27, 'rgba(253,246,227,0.8)', 'center');
  });
  panel(ctx, 92, 486, 760, 112);
  txtSh(ctx, 'HOW TO PLAY', 116, 508, 18, GOLD);
  const lines = [
    'Moor trade cards on the 3x3 floating market. Roped neighbours: +2 each.',
    'Every 2 rounds the floodline rises and one row drowns — cards beating',
    'the flood suit raft up, the rest wash away. Win the row, deal the gap.',
  ];
  lines.forEach((l, i) => txt(ctx, l, 116, 536 + i * 23, 16.5, PAPER, 'left', 650));
  panel(ctx, 876, 486, 312, 112);
  counterWheel(ctx, 934, 542, 37, 10.5);
  txt(ctx, 'Salt beats Spice', 998, 508, 16, SUITS.Salt.color, 'left', 800);
  txt(ctx, 'Spice beats Silk', 998, 532, 16, SUITS.Spice.color, 'left', 800);
  txt(ctx, 'Silk beats Tide', 998, 556, 16, SUITS.Silk.color, 'left', 800);
  txt(ctx, 'Tide beats Salt', 998, 580, 16, SUITS.Tide.color, 'left', 800);
  // drifting cards, then the river takes the bottom of the frame
  const drift = [
    [{ suit: 'Tide', value: 8, name: 'Undertow', effectText: 'Surge: +2 weather' }, 56, 614, -0.16],
    [{ suit: 'Silk', value: 7, name: 'Rose Bolt', effectText: 'Combo +2 by kin' }, 1096, 598, 0.13],
    [{ suit: 'Spice', value: 9, name: 'Chili Fleet', effectText: 'Knot: combo x2' }, 942, 640, -0.09],
  ];
  for (const [card, x, y, tilt] of drift)
    drawCard(ctx, card, x, y, 104, 142, { owner: 'you', tilt });
  floodWater(ctx, t, 0, 672, 1280, 630, 720);
  const b = BTN.start;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  const bg = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  bg.addColorStop(0, '#27c463'); bg.addColorStop(1, '#14703c');
  ctx.fillStyle = bg; rr(ctx, b.x, b.y, b.w, b.h, 15); ctx.fill();
  ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = GOLD; rr(ctx, b.x, b.y, b.w, b.h, 15); ctx.stroke();
  const next = g.beaten.findIndex((x) => !x);
  txtSh(ctx, next <= 0 ? 'ENTER THE MARKET' : `FACE ${RIVALS[next].name.toUpperCase()}`,
    640, b.y + b.h / 2 + 1, 27, '#ffffff', 'center');
  txtSh(ctx, 'Mouse or keys 1-5 + arrows + Enter · H hint · P pause · R restart', 640, 702, 15.5,
    'rgba(253,246,227,0.92)', 'center', 800);
}

function sunRays(ctx, t) {
  ctx.save();
  ctx.translate(640, -60);
  for (let i = 0; i < 12; i++) {
    ctx.save(); ctx.rotate((i / 12) * Math.PI * 2 + t / 9000);
    ctx.fillStyle = 'rgba(255,201,60,0.09)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(900, -46); ctx.lineTo(900, 46); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawBoon(ctx, g, t) {
  drawPlay(ctx, g, t);
  ctx.fillStyle = 'rgba(4,26,24,0.68)'; ctx.fillRect(0, 0, 1280, 720);
  sunRays(ctx, t);
  portrait(ctx, rival(g), g.rivalIdx, 566, 36, 148, 128, 'beaten');
  txtSh(ctx, `${rival(g).name.toUpperCase()} DROWNED!`, 640, 204, 60, GOLD, 'center');
  txtSh(ctx, `You hold the market at ${g.playerLife} Life · Coin ${g.coin} · ${g.stats.damageDealt} damage · ${g.stats.combos} combos`,
    640, 248, 20, PAPER, 'center', 800);
  txtSh(ctx, 'CHOOSE A BOON BEFORE THE NEXT RIVAL (click or 1-3)', 640, 292, 22, CYAN, 'center');
  const boonSuits = ['Salt', 'Silk', 'Tide'];
  g.boonChoices.forEach((boon, i) => {
    const r = boonRect(i);
    ctx.save();
    ctx.shadowColor = 'rgba(255,201,60,0.45)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 6;
    const pg = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    pg.addColorStop(0, '#fffaf0'); pg.addColorStop(1, '#f3e3bd');
    ctx.fillStyle = pg; rr(ctx, r.x, r.y, r.w, r.h, 15); ctx.fill();
    ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = GOLD; rr(ctx, r.x, r.y, r.w, r.h, 15); ctx.stroke();
    cardArt(ctx, { suit: boonSuits[i], value: 5 + i }, r.x + 14, r.y + 14, r.w - 28, 84);
    wrap(ctx, boon.name, r.x + r.w / 2, r.y + 124, r.w - 28, 25, INK, 29, 'center', 900);
    wrap(ctx, boon.text, r.x + r.w / 2, r.y + 162, r.w - 36, 17.5, '#44586a', 22, 'center', 750);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(r.x + 27, r.y + r.h - 27, 16, 0, 7); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = GOLD; ctx.stroke();
    txt(ctx, String(i + 1), r.x + 27, r.y + r.h - 26, 18, GOLD, 'center', 900);
  });
  const nxt = RIVALS[g.rivalIdx + 1];
  if (nxt) {
    portrait(ctx, nxt, g.rivalIdx + 1, 452, 572, 76, 68, 'stern');
    txtSh(ctx, `Next: ${nxt.name} ${nxt.title} — Life ${nxt.life}`, 544, 606, 21, PAPER, 'left', 800);
  }
  floodWater(ctx, t, 0, 706, 1280, 682, 720, 0.9);
}

export function drawEnd(ctx, g, t) {
  const won = g.screen === 'campaign';
  drawPlay(ctx, g, t);
  ctx.fillStyle = won ? 'rgba(4,32,20,0.58)' : 'rgba(6,16,44,0.66)';
  ctx.fillRect(0, 0, 1280, 720);
  if (won) sunRays(ctx, t);
  if (!won) {
    const drift = [
      [{ suit: 'Silk', value: 7, name: 'Rose Bolt', effectText: '' }, 84, 392, -0.2],
      [{ suit: 'Salt', value: 5, name: 'Crystal Sack', effectText: '' }, 1086, 330, 0.17],
      [{ suit: 'Tide', value: 4, name: 'Driftwood Court', effectText: '' }, 972, 452, -0.1],
    ];
    for (const [card, x, y, tilt] of drift)
      drawCard(ctx, card, x, y, 104, 142, { owner: 'you', tilt });
    floodWater(ctx, t, 0, 452, 1280, 352, 720, 0.9);
  } else {
    floodWater(ctx, t, 0, 684, 1280, 644, 720, 0.92);
  }
  txtSh(ctx, won ? 'THE MARKET IS YOURS' : 'THE MARKET DROWNED YOU', 640, 168, 64,
    won ? GOLD : CYAN, 'center');
  foamLine(ctx, 360, 920, 206, t);
  txtSh(ctx, won ? 'All four rivals sleep under the floodline. The stalls still float — yours.'
    : `${rival(g).name} keeps the far stall. Your cards drift past, face down.`,
    640, 238, 21, PAPER, 'center', 800);
  panel(ctx, 390, 272, 500, 246);
  const rows = [
    ['Final Life', `${g.playerLife} / ${g.maxPlayerLife}`],
    ['Damage dealt / taken', `${g.stats.damageDealt} / ${g.stats.damageTaken}`],
    ['Cards moored', `${g.stats.placed}`],
    ['Combo ropes tied', `${g.stats.combos}`],
    ['Cards rafted / washed', `${g.stats.rafted} / ${g.stats.washed}`],
    ['Coin in purse', `${g.coin}`],
  ];
  rows.forEach(([k, v], i) => {
    txt(ctx, k, 430, 312 + i * 36, 19, 'rgba(253,246,227,0.9)', 'left', 700);
    txtSh(ctx, v, 850, 312 + i * 36, 22, GOLD, 'right');
  });
  const b = BTN.again;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  const bg = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  bg.addColorStop(0, won ? '#27c463' : '#17779c'); bg.addColorStop(1, won ? '#14703c' : '#0a4258');
  ctx.fillStyle = bg; rr(ctx, b.x, b.y, b.w, b.h, 15); ctx.fill();
  ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = GOLD; rr(ctx, b.x, b.y, b.w, b.h, 15); ctx.stroke();
  txtSh(ctx, won ? 'PLAY AGAIN' : 'RETRY THE RIVAL', 640, b.y + b.h / 2 + 1, 26, '#ffffff', 'center');
  txtSh(ctx, 'Enter / click to continue · Esc for the ladder', 640, 692, 16, 'rgba(253,246,227,0.92)', 'center', 800);
}

export function draw(ctx, g, t) {
  ctx.save();
  if (g.shake > 0) { ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake * 0.6); }
  if (g.screen === 'title') drawTitle(ctx, g, t);
  else if (g.screen === 'boon') drawBoon(ctx, g, t);
  else if (g.screen === 'loss' || g.screen === 'campaign') drawEnd(ctx, g, t);
  else drawPlay(ctx, g, t);
  ctx.restore();
  foregroundRain(ctx, t);
}
