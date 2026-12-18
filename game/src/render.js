// FLOODLINE rendering: canvas vector art — cards, portraits, flood line, screens.
import { SUITS, SUIT_ORDER, RIVALS, LAYOUT, beatsSuit } from './config.js';
import { weather, rival, effectiveValue, comboLinks, rowTotals, intentText } from './world.js';

const INK = '#0a2432', PAPER = '#fdf6e3', GOLD = '#ffc93c', RED = '#ff4757', CYAN = '#39d5f0';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function txt(ctx, s, x, y, size, color = PAPER, align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, Arial, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}
export function wrap(ctx, s, x, y, maxW, size, color, lh = size * 1.25, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, Arial, sans-serif`;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + ' ' + w).width > maxW && line) {
      txt(ctx, line, x, yy, size, color, align, weight); yy += lh; line = w;
    } else line = line ? line + ' ' + w : w;
  }
  if (line) txt(ctx, line, x, yy, size, color, align, weight);
  return yy;
}

export function suitShape(ctx, suit, x, y, r, color) {
  ctx.fillStyle = color; ctx.strokeStyle = color;
  ctx.beginPath();
  if (suit === 'Salt') { ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.75, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.75, y); ctx.closePath(); ctx.fill(); }
  else if (suit === 'Silk') { ctx.moveTo(x, y - r); ctx.lineTo(x + r, y + r * 0.8); ctx.lineTo(x - r, y + r * 0.8); ctx.closePath(); ctx.fill(); }
  else if (suit === 'Spice') {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else {
    ctx.lineWidth = r * 0.42; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x - r * 0.45, y, r * 0.45, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + r * 0.45, y, r * 0.45, 0, Math.PI); ctx.stroke();
  }
}

// Vector illustration inside a card's art window, one scene per suit.
export function cardArt(ctx, card, x, y, w, h) {
  const s = SUITS[card.suit];
  ctx.save(); rr(ctx, x, y, w, h, 7); ctx.clip();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, s.deep); grad.addColorStop(1, '#0d3a4d');
  ctx.fillStyle = grad; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,240,200,0.9)';
  ctx.beginPath(); ctx.arc(x + w * 0.78, y + h * 0.24, h * 0.13, 0, 7); ctx.fill();
  const cx = x + w / 2, base = y + h * 0.86;
  if (card.suit === 'Salt') {
    ctx.fillStyle = '#f7efdb';
    ctx.beginPath(); ctx.moveTo(cx - w * 0.34, base); ctx.lineTo(cx, y + h * 0.22); ctx.lineTo(cx + w * 0.34, base); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d9c9a3';
    ctx.beginPath(); ctx.moveTo(cx, y + h * 0.22); ctx.lineTo(cx + w * 0.34, base); ctx.lineTo(cx, base); ctx.closePath(); ctx.fill();
    suitShape(ctx, 'Salt', cx - w * 0.3, base - h * 0.1, h * 0.11, '#ffffff');
    suitShape(ctx, 'Salt', cx + w * 0.3, base - h * 0.06, h * 0.09, '#ffffff');
  } else if (card.suit === 'Spice') {
    for (const [dx, col] of [[-0.22, '#b45a12'], [0.02, '#d97a1e'], [0.26, '#a03d0c']]) {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(cx + w * dx, base - h * 0.18, w * 0.17, h * 0.24, 0, 0, 7); ctx.fill();
      ctx.fillRect(cx + w * dx - w * 0.09, base - h * 0.46, w * 0.18, h * 0.09);
    }
    ctx.strokeStyle = '#e8321e'; ctx.lineWidth = h * 0.09; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - w * 0.3, y + h * 0.3);
    ctx.quadraticCurveTo(cx - w * 0.05, y + h * 0.08, cx + w * 0.22, y + h * 0.26); ctx.stroke();
    suitShape(ctx, 'Spice', cx + w * 0.3, y + h * 0.3, h * 0.13, GOLD);
  } else if (card.suit === 'Silk') {
    ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = Math.max(3, h * 0.06);
    ctx.strokeRect(cx - w * 0.36, y + h * 0.12, w * 0.72, h * 0.72);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = ['#ff4fa3', '#ff7ab8', '#e8328a', '#ffb3d4'][i];
      ctx.beginPath();
      const yy = y + h * (0.2 + i * 0.17);
      ctx.moveTo(cx - w * 0.36, yy);
      ctx.bezierCurveTo(cx - w * 0.1, yy + h * 0.12, cx + w * 0.1, yy - h * 0.12, cx + w * 0.36, yy);
      ctx.lineTo(cx + w * 0.36, yy + h * 0.13);
      ctx.bezierCurveTo(cx + w * 0.1, yy + h * 0.01, cx - w * 0.1, yy + h * 0.25, cx - w * 0.36, yy + h * 0.13);
      ctx.closePath(); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#fdf6e3';
    ctx.beginPath(); ctx.moveTo(cx, y + h * 0.1); ctx.lineTo(cx, base - h * 0.3); ctx.lineTo(cx + w * 0.3, base - h * 0.3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath(); ctx.moveTo(cx - w * 0.38, base - h * 0.28); ctx.lineTo(cx + w * 0.38, base - h * 0.28);
    ctx.lineTo(cx + w * 0.24, base - h * 0.02); ctx.lineTo(cx - w * 0.24, base - h * 0.02); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = Math.max(3, h * 0.05);
    ctx.beginPath(); ctx.moveTo(cx, y + h * 0.08); ctx.lineTo(cx, base - h * 0.26); ctx.stroke();
  }
  // water at the foot of every scene — the market is drowning
  ctx.fillStyle = 'rgba(20,140,190,0.85)';
  ctx.beginPath(); ctx.moveTo(x, y + h);
  for (let i = 0; i <= 8; i++) ctx.lineTo(x + (w / 8) * i, y + h * 0.9 + Math.sin(i * 1.7 + card.value) * h * 0.035);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// A full card face. opts: owner, eff (effective value), rafted, danger, selected, ghost
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const s = SUITS[card.suit];
  ctx.save();
  if (opts.ghost) ctx.globalAlpha = 0.55;
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; rr(ctx, x + 3, y + 5, w, h, 10); ctx.fill();
  ctx.fillStyle = PAPER; rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.lineWidth = opts.selected ? 5 : 3;
  ctx.strokeStyle = opts.selected ? GOLD : (opts.owner === 'foe' ? RED : opts.owner === 'you' ? '#1f9d63' : INK);
  rr(ctx, x, y, w, h, 10); ctx.stroke();
  // header band
  ctx.save(); rr(ctx, x, y, w, h, 10); ctx.clip();
  ctx.fillStyle = s.color; ctx.fillRect(x, y, w, 30);
  ctx.fillStyle = opts.owner === 'foe' ? RED : '#1f9d63';
  ctx.fillRect(x, y + h - 9, w, 9);
  ctx.restore();
  suitShape(ctx, card.suit, x + 17, y + 15, 10, s.deep);
  txt(ctx, card.suit.toUpperCase(), x + 32, y + 16, 17, INK);
  txt(ctx, String(card.value), x + w - 16, y + 16, 26, INK, 'center', 900);
  const tall = h > 140;
  if (tall) {
    cardArt(ctx, card, x + 8, y + 36, w - 16, 62);
    wrap(ctx, card.name, x + w / 2, y + 110, w - 12, 15.5, INK, 18, 'center', 900);
    wrap(ctx, card.effectText, x + w / 2, y + h - 40, w - 12, 12.5, '#44586a', 15, 'center', 700);
  } else {
    // board card: narrow art column, wide text column — longest single-word
    // name (Moonweave) fits the 108px column at 15.5px, effect ends above
    // the bottom strip, and text stops short of the combo badge in the gap.
    cardArt(ctx, card, x + 7, y + 36, 64, h - 52);
    wrap(ctx, card.name, x + 79, y + 47, w - 90, 15.5, INK, 18, 'left', 900);
    wrap(ctx, card.effectText, x + 79, y + 92, w - 90, 12, '#44586a', 15, 'left', 700);
  }
  if (opts.eff !== undefined && opts.eff !== card.value) {
    ctx.fillStyle = opts.eff > card.value ? '#1f9d63' : RED;
    ctx.beginPath(); ctx.arc(x + 24, y + h - 26, 17, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = PAPER; ctx.stroke();
    txt(ctx, String(opts.eff), x + 24, y + h - 25, 19, '#ffffff', 'center', 900);
  }
  if (opts.rafted) {
    ctx.fillStyle = '#0b5e7a'; rr(ctx, x + 5, y + 34, 62, 22, 6); ctx.fill();
    txt(ctx, 'RAFTED', x + 36, y + 45, 12, '#bff1ff', 'center', 900);
  }
  if (opts.danger) {
    ctx.fillStyle = RED; rr(ctx, x + 4, y + 34, 72, 22, 6); ctx.fill();
    txt(ctx, 'WILL DROWN', x + 40, y + 45, 11, '#ffffff', 'center', 900);
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h) {
  ctx.fillStyle = '#0d3a4d'; rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = CYAN; rr(ctx, x, y, w, h, 8); ctx.stroke();
  ctx.strokeStyle = 'rgba(57,213,240,0.7)'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    for (let px = 0; px <= w - 14; px += 4)
      ctx.lineTo(x + 7 + px, y + h * (0.32 + i * 0.2) + Math.sin(px / 7 + i) * 3);
    ctx.stroke();
  }
  suitShape(ctx, 'Tide', x + w / 2, y + h / 2, Math.min(w, h) * 0.2, GOLD);
}

// Flat vector portrait per rival; mood: 'stern' | 'beaten' | 'locked'
export function portrait(ctx, rv, idx, x, y, w, h, mood = 'stern') {
  ctx.save(); rr(ctx, x, y, w, h, 12); ctx.clip();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, rv.hue); grad.addColorStop(1, '#0d3a4d');
  ctx.fillStyle = grad; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,246,220,0.85)';
  ctx.beginPath(); ctx.arc(x + w * 0.8, y + h * 0.18, w * 0.1, 0, 7); ctx.fill();
  const cx = x + w / 2, fy = y + h * 0.44, fr = w * 0.21;
  // shoulders / garb
  ctx.fillStyle = rv.garb;
  ctx.beginPath(); ctx.moveTo(x + w * 0.08, y + h);
  ctx.quadraticCurveTo(cx, y + h * 0.58, x + w * 0.92, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = GOLD; ctx.fillRect(cx - 3, y + h * 0.72, 6, h * 0.28);
  // neck + face
  ctx.fillStyle = rv.skin; ctx.fillRect(cx - fr * 0.32, fy + fr * 0.7, fr * 0.64, fr * 0.7);
  ctx.beginPath(); ctx.ellipse(cx, fy, fr, fr * 1.14, 0, 0, 7); ctx.fill();
  // hair / headgear per rival
  ctx.fillStyle = rv.hair;
  if (idx === 0) { // ferryman hat
    ctx.beginPath(); ctx.ellipse(cx, fy - fr * 0.82, fr * 1.5, fr * 0.34, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, fy - fr * 1.02, fr * 0.85, fr * 0.5, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(cx - fr * 1.06, fy - fr * 0.4, fr * 0.34, fr * 1.5);
    ctx.fillRect(cx + fr * 0.72, fy - fr * 0.4, fr * 0.34, fr * 1.5);
  } else if (idx === 1) { // salt-crystal crown + beard
    for (let i = -2; i <= 2; i++) suitShape(ctx, 'Salt', cx + i * fr * 0.42, fy - fr * (1.12 - Math.abs(i) * 0.14), fr * 0.3, '#ffffff');
    ctx.beginPath(); ctx.ellipse(cx, fy + fr * 0.78, fr * 0.82, fr * 0.62, 0, 0, Math.PI); ctx.fill();
  } else if (idx === 2) { // widow veil
    ctx.fillStyle = 'rgba(43,10,28,0.92)';
    ctx.beginPath(); ctx.moveTo(cx - fr * 1.25, y + h);
    ctx.quadraticCurveTo(cx - fr * 1.3, fy - fr * 1.5, cx, fy - fr * 1.45);
    ctx.quadraticCurveTo(cx + fr * 1.3, fy - fr * 1.5, cx + fr * 1.25, y + h);
    ctx.lineTo(cx + fr * 0.78, y + h); ctx.quadraticCurveTo(cx + fr * 0.95, fy, cx + fr * 0.72, fy - fr * 0.8);
    ctx.quadraticCurveTo(cx, fy - fr * 1.05, cx - fr * 0.72, fy - fr * 0.8);
    ctx.quadraticCurveTo(cx - fr * 0.95, fy, cx - fr * 0.78, y + h); ctx.closePath(); ctx.fill();
    suitShape(ctx, 'Silk', cx, fy - fr * 1.28, fr * 0.3, '#ff4fa3');
  } else { // drowned king crown
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.moveTo(cx - fr, fy - fr * 0.72);
    for (let i = 0; i < 4; i++) { ctx.lineTo(cx - fr + (i + 0.5) * fr * 0.5, fy - fr * 1.3); ctx.lineTo(cx - fr + (i + 1) * fr * 0.5, fy - fr * 0.72); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = rv.hair;
    ctx.beginPath(); ctx.ellipse(cx, fy + fr * 0.85, fr * 0.9, fr * 0.7, 0, 0, Math.PI); ctx.fill();
  }
  // eyes + brows + mouth
  const ey = fy - fr * 0.08, ex = fr * 0.38;
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, w * 0.016); ctx.lineCap = 'round';
  if (mood === 'beaten') {
    for (const sgn of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(cx + sgn * ex - fr * 0.14, ey - fr * 0.14); ctx.lineTo(cx + sgn * ex + fr * 0.14, ey + fr * 0.14);
      ctx.moveTo(cx + sgn * ex + fr * 0.14, ey - fr * 0.14); ctx.lineTo(cx + sgn * ex - fr * 0.14, ey + fr * 0.14); ctx.stroke();
    }
  } else {
    ctx.fillStyle = INK;
    for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + sgn * ex, ey, fr * 0.09, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(cx - ex - fr * 0.2, ey - fr * 0.34); ctx.lineTo(cx - ex + fr * 0.18, ey - fr * 0.2);
    ctx.moveTo(cx + ex + fr * 0.2, ey - fr * 0.34); ctx.lineTo(cx + ex - fr * 0.18, ey - fr * 0.2); ctx.stroke();
  }
  ctx.beginPath();
  if (mood === 'beaten') ctx.arc(cx, fy + fr * 0.62, fr * 0.3, Math.PI * 1.15, Math.PI * 1.85);
  else { ctx.moveTo(cx - fr * 0.28, fy + fr * 0.52); ctx.lineTo(cx + fr * 0.28, fy + fr * 0.52); }
  ctx.stroke();
  // earring
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(cx + fr * 1.02, fy + fr * 0.3, fr * 0.11, 0, 7); ctx.fill();
  if (mood === 'locked') { ctx.fillStyle = 'rgba(4,20,28,0.62)'; ctx.fillRect(x, y, w, h); }
  ctx.restore();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(253,246,227,0.5)'; rr(ctx, x, y, w, h, 12); ctx.stroke();
}

// Counter wheel diagram: four suit nodes, arrows chase clockwise.
export function counterWheel(ctx, cx, cy, r, labelSize = 15) {
  ctx.save();
  ctx.strokeStyle = 'rgba(253,246,227,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  const pos = {};
  SUIT_ORDER.forEach((suit, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 2;
    pos[suit] = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  for (const suit of SUIT_ORDER) {
    const [x1, y1] = pos[suit], [x2, y2] = pos[SUITS[suit].beats];
    const mx = (x1 + x2) / 2 + (cx - (x1 + x2) / 2) * 0.25, my = (y1 + y2) / 2 + (cy - (y1 + y2) / 2) * 0.25;
    ctx.strokeStyle = SUITS[suit].color; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
    const ang = Math.atan2(y2 - my, x2 - mx);
    ctx.fillStyle = SUITS[suit].color;
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - Math.cos(ang - 0.42) * 13, y2 - Math.sin(ang - 0.42) * 13);
    ctx.lineTo(x2 - Math.cos(ang + 0.42) * 13, y2 - Math.sin(ang + 0.42) * 13);
    ctx.closePath(); ctx.fill();
  }
  for (const suit of SUIT_ORDER) {
    const [x, y] = pos[suit];
    ctx.fillStyle = SUITS[suit].color;
    ctx.beginPath(); ctx.arc(x, y, r * 0.34, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    suitShape(ctx, suit, x, y - r * 0.1, r * 0.15, INK);
    txt(ctx, suit, x, y + r * 0.17, labelSize, INK, 'center', 900);
  }
  txt(ctx, 'BEATS', cx, cy, labelSize - 1, 'rgba(253,246,227,0.8)', 'center', 900);
  ctx.restore();
}
