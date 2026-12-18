// FLOODLINE rendering v2: storm-market vector art — rich cards, living
// portraits, foam-crested flood water. Canvas only, no assets.
import { SUITS, SUIT_ORDER } from './config.js';

export const INK = '#0a2432', PAPER = '#fdf6e3', GOLD = '#ffc93c', RED = '#ff4757', CYAN = '#39d5f0';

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
export function txtSh(ctx, s, x, y, size, color = PAPER, align = 'left', weight = 900) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
  txt(ctx, s, x, y, size, color, align, weight);
  ctx.restore();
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
export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
export function lantern(ctx, x, y, s, hue = '#ffb347') {
  glow(ctx, x, y, s * 3.2, 'rgba(255,170,60,0.35)');
  ctx.fillStyle = hue;
  ctx.beginPath(); ctx.ellipse(x, y, s * 0.72, s, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(120,50,0,0.55)'; ctx.lineWidth = Math.max(1, s * 0.09);
  for (const f of [-0.45, 0, 0.45]) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(f) * s + s * 0.18, s, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = '#7a3b12';
  ctx.fillRect(x - s * 0.34, y - s * 1.14, s * 0.68, s * 0.22);
  ctx.fillRect(x - s * 0.34, y + s * 0.92, s * 0.68, s * 0.22);
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = Math.max(1, s * 0.1);
  ctx.beginPath(); ctx.moveTo(x, y + s * 1.14); ctx.lineTo(x, y + s * 1.55); ctx.stroke();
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

function sparkle(ctx, x, y, r, color = '#ffffff') {
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.2, r * 0.22); ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - r, y); ctx.lineTo(x + r, y);
  ctx.moveTo(x, y - r); ctx.lineTo(x, y + r);
  ctx.stroke();
}
function rooftops(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  const n = 4;
  for (let i = 0; i < n; i++) {
    const bw = w / n, bx = x + i * bw, bh = h * (0.55 + ((i * 37) % 40) / 100);
    ctx.fillRect(bx + 2, y + h - bh, bw - 4, bh);
    ctx.beginPath();
    ctx.moveTo(bx - 2, y + h - bh); ctx.lineTo(bx + bw / 2, y + h - bh - h * 0.34);
    ctx.lineTo(bx + bw + 2, y + h - bh); ctx.closePath(); ctx.fill();
  }
}

// Rich scene per suit: sky, rooftops, big subject, foam water at the foot.
export function cardArt(ctx, card, x, y, w, h) {
  const skies = {
    Salt: ['#f7d98b', '#e88f4a', '#7a4a63'], Spice: ['#5c1408', '#a83a0c', '#e8761e'],
    Silk: ['#3d0a33', '#8e1450', '#ff4fa3'], Tide: ['#062f45', '#0b5e7a', '#27c2e8'],
  };
  ctx.save(); rr(ctx, x, y, w, h, 8); ctx.clip();
  const [c0, c1, c2] = skies[card.suit];
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, c0); grad.addColorStop(0.62, c1); grad.addColorStop(1, c2);
  ctx.fillStyle = grad; ctx.fillRect(x, y, w, h);
  const mx = x + w * 0.8, my = y + h * 0.2;
  glow(ctx, mx, my, h * 0.42, card.suit === 'Tide' || card.suit === 'Silk'
    ? 'rgba(220,240,255,0.5)' : 'rgba(255,220,140,0.55)');
  ctx.fillStyle = card.suit === 'Tide' || card.suit === 'Silk' ? '#eef7ff' : '#fff3c4';
  ctx.beginPath(); ctx.arc(mx, my, h * 0.115, 0, 7); ctx.fill();
  rooftops(ctx, x - 4, y + h * 0.34, w + 8, h * 0.3, 'rgba(10,30,45,0.55)');
  const cx = x + w / 2, base = y + h * 0.9, u = Math.min(w, h * 1.5);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  if (card.suit === 'Salt') {
    ctx.fillStyle = '#fdf6e3';
    ctx.beginPath(); ctx.moveTo(cx - u * 0.46, base); ctx.lineTo(cx - u * 0.05, y + h * 0.16);
    ctx.lineTo(cx + u * 0.42, base); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e3d0a8';
    ctx.beginPath(); ctx.moveTo(cx - u * 0.05, y + h * 0.16); ctx.lineTo(cx + u * 0.42, base);
    ctx.lineTo(cx + u * 0.05, base); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(160,130,80,0.6)'; ctx.lineWidth = 1.6;
    for (const f of [0.3, 0.52, 0.74]) {
      ctx.beginPath(); ctx.moveTo(cx - u * 0.46 * (1 - f) - u * 0.05 * f, base - h * 0.74 * f);
      ctx.lineTo(cx + u * 0.42 * (1 - f) - u * 0.05 * f, base - h * 0.74 * f); ctx.stroke();
    }
    for (const [dx, s, col] of [[-0.3, 0.3, '#c9a45c'], [0.02, 0.38, '#dcbc77'], [0.32, 0.27, '#b98f45']]) {
      const sx = cx + u * dx, sw = u * s, sh = h * s * 1.15;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(sx - sw / 2, base); ctx.quadraticCurveTo(sx - sw * 0.62, base - sh * 0.72, sx - sw * 0.16, base - sh * 0.86);
      ctx.lineTo(sx + sw * 0.16, base - sh * 0.86);
      ctx.quadraticCurveTo(sx + sw * 0.62, base - sh * 0.72, sx + sw / 2, base);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fffdf4';
      ctx.beginPath(); ctx.ellipse(sx, base - sh * 0.88, sw * 0.2, sh * 0.1, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#7a5a24'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx - sw * 0.2, base - sh * 0.8); ctx.lineTo(sx + sw * 0.2, base - sh * 0.8); ctx.stroke();
      suitShape(ctx, 'Salt', sx, base - sh * 0.42, sw * 0.17, 'rgba(255,255,255,0.9)');
    }
    sparkle(ctx, cx - u * 0.34, y + h * 0.3, 6); sparkle(ctx, cx + u * 0.2, y + h * 0.42, 5);
    sparkle(ctx, cx + u * 0.38, y + h * 0.62, 4);
  } else if (card.suit === 'Spice') {
    ctx.strokeStyle = 'rgba(255,230,200,0.75)'; ctx.lineWidth = Math.max(2, u * 0.03);
    for (const dx of [-0.26, 0.02, 0.28]) {
      ctx.beginPath();
      ctx.moveTo(cx + u * dx, y + h * 0.42);
      ctx.bezierCurveTo(cx + u * (dx - 0.09), y + h * 0.3, cx + u * (dx + 0.09), y + h * 0.24, cx + u * dx, y + h * 0.12);
      ctx.stroke();
    }
    const bowls = [[-0.3, '#d92b1c', '#8e1408'], [0.0, '#ffb400', '#b45a12'], [0.3, '#3fae4a', '#1e6b2a']];
    for (const [dx, heap, dark] of bowls) {
      const bx = cx + u * dx, bw = u * 0.34;
      ctx.fillStyle = heap;
      ctx.beginPath(); ctx.moveTo(bx - bw / 2, base - h * 0.3);
      ctx.quadraticCurveTo(bx, base - h * 0.72, bx + bw / 2, base - h * 0.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(bx - bw * 0.14, base - h * 0.44, bw * 0.16, h * 0.07, -0.5, 0, 7); ctx.fill();
      const bg = ctx.createLinearGradient(bx - bw / 2, 0, bx + bw / 2, 0);
      bg.addColorStop(0, '#5a3a22'); bg.addColorStop(0.5, '#96683a'); bg.addColorStop(1, '#4a2d18');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.moveTo(bx - bw * 0.56, base - h * 0.3); ctx.lineTo(bx + bw * 0.56, base - h * 0.3);
      ctx.quadraticCurveTo(bx + bw * 0.4, base - h * 0.02, bx, base);
      ctx.quadraticCurveTo(bx - bw * 0.4, base - h * 0.02, bx - bw * 0.56, base - h * 0.3);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = dark; ctx.fillRect(bx - bw * 0.56, base - h * 0.34, bw * 1.12, h * 0.055);
    }
    for (const [dx, dy, rot] of [[-0.18, 0.16, 0.5], [0.16, 0.2, -0.4]]) {
      ctx.save(); ctx.translate(cx + u * dx, base - h * dy); ctx.rotate(rot);
      ctx.strokeStyle = '#e8321e'; ctx.lineWidth = Math.max(4, u * 0.07);
      ctx.beginPath(); ctx.moveTo(-u * 0.14, 0); ctx.quadraticCurveTo(0, u * 0.1, u * 0.16, -u * 0.02); ctx.stroke();
      ctx.strokeStyle = '#2e8b3a'; ctx.lineWidth = Math.max(2.5, u * 0.035);
      ctx.beginPath(); ctx.moveTo(-u * 0.14, 0); ctx.lineTo(-u * 0.2, -u * 0.06); ctx.stroke();
      ctx.restore();
    }
    suitShape(ctx, 'Spice', cx + u * 0.4, y + h * 0.34, u * 0.09, GOLD);
  } else if (card.suit === 'Silk') {
    ctx.strokeStyle = '#4a2a16'; ctx.lineWidth = Math.max(4, u * 0.05);
    ctx.strokeRect(cx - u * 0.44, y + h * 0.1, u * 0.88, h * 0.78);
    ctx.beginPath(); ctx.moveTo(cx - u * 0.44, y + h * 0.24); ctx.lineTo(cx + u * 0.44, y + h * 0.24); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const yy = y + h * (0.28 + i * 0.155);
      const cg = ctx.createLinearGradient(cx - u * 0.44, yy, cx + u * 0.44, yy + h * 0.14);
      cg.addColorStop(0, ['#ff4fa3', '#ff7ab8', '#e8328a', '#ff9fc9'][i]);
      cg.addColorStop(1, ['#c2186b', '#ff4fa3', '#a30f5c', '#ff7ab8'][i]);
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.moveTo(cx - u * 0.44, yy);
      ctx.bezierCurveTo(cx - u * 0.14, yy + h * 0.15, cx + u * 0.14, yy - h * 0.13, cx + u * 0.44, yy + h * 0.03);
      ctx.lineTo(cx + u * 0.44, yy + h * 0.16);
      ctx.bezierCurveTo(cx + u * 0.14, yy, cx - u * 0.14, yy + h * 0.28, cx - u * 0.44, yy + h * 0.13);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (let d = 0; d < 5; d++) {
        ctx.beginPath();
        ctx.arc(cx - u * 0.34 + d * u * 0.17, yy + h * 0.075 + Math.sin(d * 1.6 + i) * h * 0.03, 2.2, 0, 7);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#96683a';
    ctx.fillRect(cx + u * 0.3, base - h * 0.2, u * 0.13, h * 0.18);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(cx + u * 0.27, base - h * 0.23, u * 0.19, h * 0.045);
    ctx.fillRect(cx + u * 0.27, base - h * 0.045, u * 0.19, h * 0.045);
    ctx.strokeStyle = '#ffe9f4'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(cx + u * 0.36, base - h * 0.2);
    ctx.quadraticCurveTo(cx + u * 0.1, y + h * 0.34, cx - u * 0.2, y + h * 0.3); ctx.stroke();
    sparkle(ctx, cx - u * 0.3, y + h * 0.2, 5, '#ffd7ea');
  } else {
    ctx.strokeStyle = 'rgba(200,240,255,0.8)'; ctx.lineWidth = Math.max(2, u * 0.025);
    for (let i = 0; i < 7; i++) {
      const rx = x + ((i * 53 + card.value * 17) % Math.max(20, w - 8)), ry = y + ((i * 29) % Math.max(14, h * 0.4));
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + h * 0.11); ctx.stroke();
    }
    const sg = ctx.createLinearGradient(cx, y, cx + u * 0.4, base);
    sg.addColorStop(0, '#fff8e6'); sg.addColorStop(1, '#e8d9b8');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.moveTo(cx + u * 0.03, y + h * 0.08);
    ctx.quadraticCurveTo(cx + u * 0.44, y + h * 0.3, cx + u * 0.36, base - h * 0.34);
    ctx.lineTo(cx + u * 0.03, base - h * 0.34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f3e5c8';
    ctx.beginPath(); ctx.moveTo(cx - u * 0.03, y + h * 0.16);
    ctx.quadraticCurveTo(cx - u * 0.34, y + h * 0.34, cx - u * 0.28, base - h * 0.34);
    ctx.lineTo(cx - u * 0.03, base - h * 0.34); ctx.closePath(); ctx.fill();
    suitShape(ctx, 'Tide', cx + u * 0.17, y + h * 0.34, u * 0.11, '#0b5e7a');
    ctx.strokeStyle = '#4a2d18'; ctx.lineWidth = Math.max(3, u * 0.04);
    ctx.beginPath(); ctx.moveTo(cx, y + h * 0.05); ctx.lineTo(cx, base - h * 0.26); ctx.stroke();
    ctx.fillStyle = RED;
    ctx.beginPath(); ctx.moveTo(cx, y + h * 0.05); ctx.lineTo(cx + u * 0.2, y + h * 0.1);
    ctx.lineTo(cx, y + h * 0.16); ctx.closePath(); ctx.fill();
    lantern(ctx, cx - u * 0.34, base - h * 0.42, Math.max(5, u * 0.07));
    const hg = ctx.createLinearGradient(cx - u * 0.48, 0, cx + u * 0.48, 0);
    hg.addColorStop(0, '#6d4520'); hg.addColorStop(0.5, '#a06a34'); hg.addColorStop(1, '#54341a');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.moveTo(cx - u * 0.48, base - h * 0.32); ctx.lineTo(cx + u * 0.48, base - h * 0.32);
    ctx.quadraticCurveTo(cx + u * 0.34, base - h * 0.02, cx + u * 0.12, base);
    ctx.lineTo(cx - u * 0.14, base);
    ctx.quadraticCurveTo(cx - u * 0.38, base - h * 0.04, cx - u * 0.48, base - h * 0.32);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,20,5,0.55)'; ctx.lineWidth = 1.8;
    for (const f of [0.22, 0.13]) {
      ctx.beginPath(); ctx.moveTo(cx - u * 0.44, base - h * f);
      ctx.quadraticCurveTo(cx, base - h * (f - 0.05), cx + u * 0.44, base - h * f); ctx.stroke();
    }
    ctx.fillStyle = GOLD; ctx.fillRect(cx - u * 0.48, base - h * 0.35, u * 0.96, h * 0.045);
  }
  ctx.fillStyle = 'rgba(16,120,175,0.92)';
  ctx.beginPath(); ctx.moveTo(x, y + h);
  for (let i = 0; i <= 10; i++)
    ctx.lineTo(x + (w / 10) * i, y + h * 0.9 + Math.sin(i * 1.9 + card.value) * h * 0.03);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(240,253,255,0.95)'; ctx.lineWidth = Math.max(2, h * 0.035); ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 10; i++) {
    const px = x + (w / 10) * i, py = y + h * 0.9 + Math.sin(i * 1.9 + card.value) * h * 0.03;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

// THE FLOODLINE: opaque diagonal water with a thick foam crest, second
// foam line, bubbles, ripples, gold reflections and drifting debris.
// Surface runs from (x0,y0) to (x1,y1); fill down to bottom.
export function floodWater(ctx, t, x0, y0, x1, y1, bottom, alpha = 1) {
  const surf = (x) => y0 + (y1 - y0) * ((x - x0) / (x1 - x0))
    + Math.sin(x / 46 + t / 380) * 6 + Math.sin(x / 19 - t / 260) * 2.5;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath(); ctx.rect(x0, Math.min(y0, y1) - 26, x1 - x0, bottom - Math.min(y0, y1) + 26); ctx.clip();
  const wg = ctx.createLinearGradient(0, Math.min(y0, y1), 0, bottom);
  wg.addColorStop(0, 'rgba(64,200,240,0.42)');
  wg.addColorStop(0.35, 'rgba(18,130,195,0.72)');
  wg.addColorStop(1, 'rgba(4,62,110,0.94)');
  ctx.fillStyle = wg;
  ctx.beginPath(); ctx.moveTo(x0, surf(x0));
  for (let x = x0; x <= x1; x += 14) ctx.lineTo(x, surf(x));
  ctx.lineTo(x1, bottom); ctx.lineTo(x0, bottom); ctx.closePath(); ctx.fill();
  // submerged light shafts / reflections
  for (let i = 0; i < 22; i++) {
    const x = x0 + ((i * 149) % Math.max(60, x1 - x0 - 30)) + 14;
    const y = surf(x) + 16 + ((i * 67) % 110);
    if (y > bottom - 8) continue;
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(255,201,60,0.5)' : 'rgba(210,245,255,0.45)';
    ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 13 - (i % 3) * 6, y); ctx.lineTo(x + 13 + (i % 3) * 6, y); ctx.stroke();
  }
  // ripple rings + bubbles
  ctx.strokeStyle = 'rgba(230,252,255,0.7)'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 12; i++) {
    const x = x0 + 34 + ((i * 173) % Math.max(60, x1 - x0 - 68));
    const y = surf(x) + 22 + ((i * 53) % 96);
    if (y < bottom - 6) { ctx.beginPath(); ctx.ellipse(x, y, 15 + (i % 3) * 8, 4.5, 0, 0, 7); ctx.stroke(); }
  }
  ctx.fillStyle = 'rgba(235,253,255,0.85)';
  for (let i = 0; i < 34; i++) {
    const x = x0 + 12 + ((i * 127) % Math.max(40, x1 - x0 - 24));
    const y = surf(x) + 8 + ((i * 71 + Math.floor(t / 16)) % 130);
    if (y < bottom - 4) { ctx.beginPath(); ctx.arc(x, y, 2 + (i % 3) * 1.1, 0, 7); ctx.fill(); }
  }
  // drifting debris: plank + barrel + lantern, bobbing on the surface
  const dx1 = x0 + (x1 - x0) * 0.3, dy1 = surf(dx1);
  ctx.save(); ctx.translate(dx1, dy1 + 4); ctx.rotate(-0.1 + Math.sin(t / 600) * 0.05);
  ctx.fillStyle = '#8a5a2b'; rr(ctx, -44, -6, 88, 12, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(50,28,8,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.stroke();
  ctx.restore();
  const dx2 = x0 + (x1 - x0) * 0.78, dy2 = surf(dx2);
  ctx.save(); ctx.translate(dx2, dy2 + 2); ctx.rotate(0.16 + Math.sin(t / 700 + 2) * 0.06);
  ctx.fillStyle = '#96683a'; rr(ctx, -17, -20, 34, 34, 9); ctx.fill();
  ctx.strokeStyle = '#54341a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-17, -9); ctx.lineTo(17, -9); ctx.moveTo(-17, 5); ctx.lineTo(17, 5); ctx.stroke();
  ctx.restore();
  lantern(ctx, x0 + (x1 - x0) * 0.58, surf(x0 + (x1 - x0) * 0.58) - 8, 9);
  // second foam line below the crest
  ctx.strokeStyle = 'rgba(220,250,255,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 16) {
    const y = surf(x) + 17 + Math.sin(x / 30 - t / 300) * 3;
    x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  // THE CREST: thick scalloped white foam — reads at 300px
  ctx.strokeStyle = '#f4feff'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 12) {
    const y = surf(x);
    x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (let x = x0 + 8; x < x1; x += 34) {
    const y = surf(x);
    ctx.beginPath(); ctx.arc(x, y - 4 + Math.sin(x / 22 + t / 240) * 3, 7.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 15, y + 3, 5, 0, 7); ctx.fill();
  }
  // spray droplets above the crest
  ctx.fillStyle = 'rgba(240,253,255,0.9)';
  for (let i = 0; i < 26; i++) {
    const x = x0 + ((i * 97 + Math.floor(t / 9)) % Math.max(40, x1 - x0));
    const y = surf(x) - 12 - ((i * 41) % 26);
    ctx.beginPath(); ctx.arc(x, y, 1.8 + (i % 3), 0, 7); ctx.fill();
  }
  ctx.restore();
}

// A full card face. opts: owner, eff, rafted, danger, selected, ghost, tilt
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const s = SUITS[card.suit];
  ctx.save();
  if (opts.ghost) ctx.globalAlpha = 0.62;
  if (opts.tilt) {
    ctx.translate(x + w / 2, y + h / 2); ctx.rotate(opts.tilt); ctx.translate(-w / 2, -h / 2);
    x = 0; y = 0;
  }
  if (opts.selected) { ctx.shadowColor = 'rgba(255,201,60,0.95)'; ctx.shadowBlur = 26; }
  else { ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 6; }
  const pg = ctx.createLinearGradient(x, y, x, y + h);
  pg.addColorStop(0, '#fffaf0'); pg.addColorStop(1, '#f3e3bd');
  ctx.fillStyle = pg; rr(ctx, x, y, w, h, 11); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = opts.selected ? 5 : 3.5;
  ctx.strokeStyle = opts.selected ? GOLD : (opts.owner === 'foe' ? RED : opts.owner === 'you' ? '#1f9d63' : INK);
  rr(ctx, x, y, w, h, 11); ctx.stroke();
  // header band with gradient + owner strip at the foot
  ctx.save(); rr(ctx, x, y, w, h, 11); ctx.clip();
  const hg = ctx.createLinearGradient(x, y, x + w, y);
  hg.addColorStop(0, s.color); hg.addColorStop(1, s.deep);
  ctx.fillStyle = hg; ctx.fillRect(x, y, w, 31);
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(x, y, w, 9);
  ctx.fillStyle = opts.owner === 'foe' ? RED : '#1f9d63';
  ctx.fillRect(x, y + h - 10, w, 10);
  ctx.restore();
  suitShape(ctx, card.suit, x + 18, y + 16, 11, '#ffffff');
  txtSh(ctx, card.suit.toUpperCase(), x + 34, y + 16, 17, '#ffffff');
  // value medallion
  ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(x + w - 19, y + 16, 15, 0, 7); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  txt(ctx, String(card.value), x + w - 19, y + 17, 21, INK, 'center', 900);
  const tall = h > 140;
  if (tall) {
    cardArt(ctx, card, x + 8, y + 37, w - 16, 62);
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(10,36,50,0.5)';
    rr(ctx, x + 8, y + 37, w - 16, 62, 8); ctx.stroke();
    wrap(ctx, card.name, x + w / 2, y + 110, w - 10, 16, INK, 18, 'center', 900);
    ctx.fillStyle = 'rgba(10,36,50,0.1)'; rr(ctx, x + 34, y + h - 44, w - 42, 27, 8); ctx.fill();
    wrap(ctx, card.effectText, x + 34 + (w - 42) / 2, y + h - 36, w - 48, 12, '#33475c', 13.5, 'center', 800);
  } else {
    cardArt(ctx, card, x + 7, y + 37, 80, h - 54);
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(10,36,50,0.5)';
    rr(ctx, x + 7, y + 37, 80, h - 54, 8); ctx.stroke();
    wrap(ctx, card.name, x + 95, y + 50, w - 102, 16.5, INK, 19, 'left', 900);
    ctx.fillStyle = 'rgba(10,36,50,0.1)'; rr(ctx, x + 93, y + h - 44, w - 100, 30, 8); ctx.fill();
    wrap(ctx, card.effectText, x + 99, y + h - 36, w - 110, 12.5, '#33475c', 14.5, 'left', 800);
  }
  if (opts.eff !== undefined && opts.eff !== card.value) {
    ctx.fillStyle = opts.eff > card.value ? '#1f9d63' : RED;
    ctx.beginPath(); ctx.arc(x + 26, y + h - 28, 18, 0, 7); ctx.fill();
    ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    txt(ctx, String(opts.eff), x + 26, y + h - 27, 20, '#ffffff', 'center', 900);
  }
  if (opts.rafted) {
    ctx.fillStyle = '#0b5e7a'; rr(ctx, x + 5, y + 35, 66, 23, 7); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#bff1ff'; rr(ctx, x + 5, y + 35, 66, 23, 7); ctx.stroke();
    txt(ctx, 'RAFTED', x + 38, y + 47, 12.5, '#d8f7ff', 'center', 900);
  }
  if (opts.danger) {
    ctx.fillStyle = RED; rr(ctx, x + 4, y + 35, 80, 23, 7); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff'; rr(ctx, x + 4, y + 35, 80, 23, 7); ctx.stroke();
    txt(ctx, 'WILL DROWN', x + 44, y + 47, 11.5, '#ffffff', 'center', 900);
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, tilt = 0) {
  ctx.save();
  if (tilt) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(tilt); x = -w / 2; y = -h / 2; }
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#12506e'); g.addColorStop(1, '#07293d');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = 3; ctx.strokeStyle = CYAN; rr(ctx, x, y, w, h, 8); ctx.stroke();
  ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(255,201,60,0.8)';
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 6); ctx.stroke();
  ctx.strokeStyle = 'rgba(57,213,240,0.85)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    for (let px = 0; px <= w - 16; px += 4)
      ctx.lineTo(x + 8 + px, y + h * (0.3 + i * 0.2) + Math.sin(px / 6 + i * 1.7) * 3.2);
    ctx.stroke();
  }
  glow(ctx, x + w / 2, y + h / 2, Math.min(w, h) * 0.42, 'rgba(255,201,60,0.4)');
  suitShape(ctx, 'Tide', x + w / 2, y + h / 2, Math.min(w, h) * 0.21, GOLD);
  ctx.restore();
}

// Living portrait: scene backdrop, shaded face, per-rival headgear + props.
// mood: 'stern' | 'beaten' | 'locked'
export function portrait(ctx, rv, idx, x, y, w, h, mood = 'stern') {
  ctx.save(); rr(ctx, x, y, w, h, 13); ctx.clip();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, rv.hue); grad.addColorStop(0.55, '#14506e'); grad.addColorStop(1, '#07293d');
  ctx.fillStyle = grad; ctx.fillRect(x, y, w, h);
  glow(ctx, x + w * 0.82, y + h * 0.16, w * 0.34, 'rgba(255,240,200,0.55)');
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath(); ctx.arc(x + w * 0.82, y + h * 0.16, w * 0.075, 0, 7); ctx.fill();
  rooftops(ctx, x - 4, y + h * 0.3, w + 8, h * 0.26, 'rgba(6,30,45,0.6)');
  lantern(ctx, x + w * 0.13, y + h * 0.24, Math.max(6, w * 0.045));
  const cx = x + w / 2, fy = y + h * 0.46, fr = w * 0.205;
  // shoulders / garb with trim + pattern
  const gg = ctx.createLinearGradient(x, y + h * 0.6, x, y + h);
  gg.addColorStop(0, rv.garb); gg.addColorStop(1, '#0a2432');
  ctx.fillStyle = gg;
  ctx.beginPath(); ctx.moveTo(x + w * 0.04, y + h);
  ctx.quadraticCurveTo(cx, y + h * 0.56, x + w * 0.96, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = Math.max(2.5, w * 0.014);
  ctx.beginPath(); ctx.moveTo(cx - fr * 0.55, y + h * 0.7); ctx.lineTo(cx, y + h * 0.86);
  ctx.lineTo(cx + fr * 0.55, y + h * 0.7); ctx.stroke();
  ctx.fillStyle = 'rgba(255,201,60,0.75)';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.arc(cx + i * fr * 0.52, y + h * 0.94 - Math.abs(i) * 2, 2.6, 0, 7); ctx.fill();
  }
  // neck + ears + shaded face
  ctx.fillStyle = rv.skin;
  ctx.fillRect(cx - fr * 0.3, fy + fr * 0.62, fr * 0.6, fr * 0.85);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(cx - fr * 0.3, fy + fr * 0.62, fr * 0.6, fr * 0.3);
  ctx.fillStyle = rv.skin;
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(cx + sgn * fr * 0.98, fy + fr * 0.12, fr * 0.17, fr * 0.26, 0, 0, 7); ctx.fill();
  }
  const fg = ctx.createRadialGradient(cx - fr * 0.35, fy - fr * 0.4, fr * 0.2, cx, fy, fr * 1.5);
  fg.addColorStop(0, '#ffffff'); fg.addColorStop(0.25, rv.skin); fg.addColorStop(1, rv.skin);
  ctx.fillStyle = fg;
  ctx.beginPath(); ctx.ellipse(cx, fy, fr, fr * 1.16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.07)';
  ctx.beginPath(); ctx.ellipse(cx + fr * 0.72, fy + fr * 0.3, fr * 0.3, fr * 0.8, 0.15, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,120,110,0.28)';
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(cx + sgn * fr * 0.58, fy + fr * 0.34, fr * 0.24, fr * 0.14, 0, 0, 7); ctx.fill();
  }
  // hair / headgear per rival
  ctx.lineCap = 'round';
  if (idx === 0) { // Mira: wide ferryman hat, long hair, lantern earring
    ctx.fillStyle = rv.hair;
    ctx.beginPath(); ctx.moveTo(cx - fr * 1.02, fy - fr * 0.5);
    ctx.quadraticCurveTo(cx - fr * 1.25, fy + fr * 1.1, cx - fr * 0.92, y + h);
    ctx.lineTo(cx - fr * 0.55, y + h); ctx.quadraticCurveTo(cx - fr * 0.8, fy + fr * 0.4, cx - fr * 0.72, fy - fr * 0.55);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + fr * 1.02, fy - fr * 0.5);
    ctx.quadraticCurveTo(cx + fr * 1.25, fy + fr * 1.1, cx + fr * 0.92, y + h);
    ctx.lineTo(cx + fr * 0.55, y + h); ctx.quadraticCurveTo(cx + fr * 0.8, fy + fr * 0.4, cx + fr * 0.72, fy - fr * 0.55);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,200,235,0.5)'; ctx.lineWidth = 2;
    for (const sgn of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(cx + sgn * fr * (0.8 + i * 0.1), fy - fr * 0.3);
      ctx.quadraticCurveTo(cx + sgn * fr * (0.95 + i * 0.08), fy + fr * 0.8, cx + sgn * fr * (0.72 + i * 0.1), y + h * 0.96);
      ctx.stroke();
    }
    const hg2 = ctx.createLinearGradient(cx - fr * 1.6, fy, cx + fr * 1.6, fy);
    hg2.addColorStop(0, '#0d3a4d'); hg2.addColorStop(0.5, '#1c6a8a'); hg2.addColorStop(1, '#0d3a4d');
    ctx.fillStyle = hg2;
    ctx.beginPath(); ctx.ellipse(cx, fy - fr * 0.86, fr * 1.62, fr * 0.36, -0.04, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, fy - fr * 1.04, fr * 0.88, fr * 0.52, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = GOLD; ctx.fillRect(cx - fr * 0.88, fy - fr * 1.06, fr * 1.76, fr * 0.16);
    lantern(ctx, cx + fr * 1.28, fy + fr * 0.52, fr * 0.2);
  } else if (idx === 1) { // Boro: salt-crystal crown, white beard, gold chain
    for (let i = -2; i <= 2; i++) {
      suitShape(ctx, 'Salt', cx + i * fr * 0.44, fy - fr * (1.16 - Math.abs(i) * 0.15), fr * 0.32, '#ffffff');
      suitShape(ctx, 'Salt', cx + i * fr * 0.44, fy - fr * (1.16 - Math.abs(i) * 0.15), fr * 0.18, '#cfe8f2');
    }
    ctx.fillStyle = GOLD; ctx.fillRect(cx - fr * 1.02, fy - fr * 0.98, fr * 2.04, fr * 0.2);
    ctx.fillStyle = rv.hair;
    ctx.beginPath(); ctx.ellipse(cx, fy + fr * 0.82, fr * 0.88, fr * 0.72, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(150,140,115,0.8)'; ctx.lineWidth = 2;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(cx + i * fr * 0.2, fy + fr * 0.62);
      ctx.quadraticCurveTo(cx + i * fr * 0.26, fy + fr * 1.2, cx + i * fr * 0.18, fy + fr * 1.5); ctx.stroke();
    }
    ctx.strokeStyle = GOLD; ctx.lineWidth = Math.max(3, w * 0.016);
    ctx.beginPath(); ctx.arc(cx, y + h * 0.72, fr * 0.72, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    suitShape(ctx, 'Salt', cx, y + h * 0.72 + fr * 0.72, fr * 0.2, '#ffffff');
  } else if (idx === 2) { // Sefin: silk veil, jewel, beauty mark
    ctx.fillStyle = 'rgba(43,10,28,0.95)';
    ctx.beginPath(); ctx.moveTo(cx - fr * 1.3, y + h);
    ctx.quadraticCurveTo(cx - fr * 1.38, fy - fr * 1.55, cx, fy - fr * 1.5);
    ctx.quadraticCurveTo(cx + fr * 1.38, fy - fr * 1.55, cx + fr * 1.3, y + h);
    ctx.lineTo(cx + fr * 0.8, y + h); ctx.quadraticCurveTo(cx + fr * 0.98, fy, cx + fr * 0.74, fy - fr * 0.82);
    ctx.quadraticCurveTo(cx, fy - fr * 1.08, cx - fr * 0.74, fy - fr * 0.82);
    ctx.quadraticCurveTo(cx - fr * 0.98, fy, cx - fr * 0.8, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,79,163,0.65)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx - fr * 1.18, y + h);
    ctx.quadraticCurveTo(cx - fr * 1.24, fy - fr * 1.3, cx, fy - fr * 1.42);
    ctx.quadraticCurveTo(cx + fr * 1.24, fy - fr * 1.3, cx + fr * 1.18, y + h); ctx.stroke();
    suitShape(ctx, 'Silk', cx, fy - fr * 1.3, fr * 0.3, '#ff4fa3');
    glow(ctx, cx, fy - fr * 0.92, fr * 0.4, 'rgba(255,79,163,0.55)');
    ctx.fillStyle = '#ff4fa3'; ctx.beginPath(); ctx.arc(cx, fy - fr * 0.92, fr * 0.13, 0, 7); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx + fr * 0.52, fy + fr * 0.42, fr * 0.05, 0, 7); ctx.fill();
    for (const sgn of [-1, 1]) {
      ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(cx + sgn * fr * 1.0, fy + fr * 0.42, fr * 0.1, 0, 7); ctx.fill();
      ctx.fillStyle = '#ff9fc9'; ctx.beginPath(); ctx.arc(cx + sgn * fr * 1.0, fy + fr * 0.66, fr * 0.08, 0, 7); ctx.fill();
    }
  } else { // Old Vann: drowned crown, grey beard, seaweed, scar
    const cg = ctx.createLinearGradient(cx - fr, fy - fr * 1.4, cx + fr, fy - fr * 0.6);
    cg.addColorStop(0, '#b8860b'); cg.addColorStop(0.5, '#ffd94d'); cg.addColorStop(1, '#b8860b');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.moveTo(cx - fr * 1.02, fy - fr * 0.7);
    for (let i = 0; i < 4; i++) {
      ctx.lineTo(cx - fr * 1.02 + (i + 0.5) * fr * 0.51, fy - fr * 1.42);
      ctx.lineTo(cx - fr * 1.02 + (i + 1) * fr * 0.51, fy - fr * 0.7);
    }
    ctx.closePath(); ctx.fill();
    for (const [dx, col] of [[-0.5, RED], [0, CYAN], [0.5, '#ff4fa3']]) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx + fr * dx, fy - fr * 0.82, fr * 0.11, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = '#2e8b6a'; ctx.lineWidth = Math.max(3, w * 0.014);
    ctx.beginPath(); ctx.moveTo(cx - fr * 0.9, fy - fr * 1.1);
    ctx.quadraticCurveTo(cx - fr * 1.25, fy - fr * 0.4, cx - fr * 1.05, fy + fr * 0.3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + fr * 0.75, fy - fr * 1.25);
    ctx.quadraticCurveTo(cx + fr * 1.15, fy - fr * 0.6, cx + fr * 1.0, fy + fr * 0.05); ctx.stroke();
    ctx.fillStyle = '#9aa5a8';
    ctx.beginPath(); ctx.ellipse(cx, fy + fr * 0.86, fr * 0.94, fr * 0.78, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(90,105,110,0.85)'; ctx.lineWidth = 2;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(cx + i * fr * 0.22, fy + fr * 0.66);
      ctx.quadraticCurveTo(cx + i * fr * 0.3, fy + fr * 1.3, cx + i * fr * 0.2, fy + fr * 1.62); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(150,60,50,0.8)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx - fr * 0.62, fy - fr * 0.34); ctx.lineTo(cx - fr * 0.44, fy + fr * 0.1); ctx.stroke();
  }
  // eyes with whites + iris + highlight, brows, nose, mouth
  const ey = fy - fr * 0.06, ex = fr * 0.38;
  ctx.strokeStyle = INK; ctx.lineCap = 'round';
  if (mood === 'beaten') {
    ctx.lineWidth = Math.max(3, w * 0.018);
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + sgn * ex - fr * 0.15, ey - fr * 0.15); ctx.lineTo(cx + sgn * ex + fr * 0.15, ey + fr * 0.15);
      ctx.moveTo(cx + sgn * ex + fr * 0.15, ey - fr * 0.15); ctx.lineTo(cx + sgn * ex - fr * 0.15, ey + fr * 0.15);
      ctx.stroke();
    }
  } else {
    for (const sgn of [-1, 1]) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(cx + sgn * ex, ey, fr * 0.17, fr * 0.12, 0, 0, 7); ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(cx + sgn * ex - fr * 0.03, ey, fr * 0.085, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx + sgn * ex - fr * 0.06, ey - fr * 0.035, fr * 0.03, 0, 7); ctx.fill();
    }
    ctx.lineWidth = Math.max(3, w * 0.017);
    ctx.beginPath();
    ctx.moveTo(cx - ex - fr * 0.22, ey - fr * 0.36); ctx.lineTo(cx - ex + fr * 0.2, ey - fr * 0.2);
    ctx.moveTo(cx + ex + fr * 0.22, ey - fr * 0.36); ctx.lineTo(cx + ex - fr * 0.2, ey - fr * 0.2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = Math.max(2, w * 0.011);
  ctx.beginPath(); ctx.moveTo(cx + fr * 0.04, fy + fr * 0.08);
  ctx.quadraticCurveTo(cx - fr * 0.06, fy + fr * 0.3, cx + fr * 0.05, fy + fr * 0.36); ctx.stroke();
  ctx.strokeStyle = idx === 2 ? '#c2186b' : 'rgba(90,40,30,0.9)';
  ctx.lineWidth = Math.max(3, w * 0.016);
  ctx.beginPath();
  if (mood === 'beaten') ctx.arc(cx, fy + fr * 0.68, fr * 0.3, Math.PI * 1.15, Math.PI * 1.85);
  else if (idx === 1 || idx === 3) { ctx.moveTo(cx - fr * 0.2, fy + fr * 0.52); ctx.lineTo(cx + fr * 0.2, fy + fr * 0.52); }
  else ctx.arc(cx, fy + fr * 0.42, fr * 0.26, Math.PI * 0.12, Math.PI * 0.88);
  ctx.stroke();
  // rim light + rain + water at the foot
  ctx.strokeStyle = 'rgba(160,230,255,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(cx, fy, fr * 1.02, fr * 1.18, 0, -0.7, 0.75); ctx.stroke();
  ctx.strokeStyle = 'rgba(190,235,255,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const rx = x + ((i * 67) % Math.max(20, w - 10)), ry = y + ((i * 43) % Math.max(16, h * 0.55));
    ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 13);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(14,110,165,0.75)';
  ctx.beginPath(); ctx.moveTo(x, y + h);
  for (let i = 0; i <= 8; i++) ctx.lineTo(x + (w / 8) * i, y + h * 0.93 + Math.sin(i * 1.8 + idx) * 3);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(240,253,255,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) {
    const px = x + (w / 8) * i, py = y + h * 0.93 + Math.sin(i * 1.8 + idx) * 3;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.stroke();
  if (mood === 'locked') { ctx.fillStyle = 'rgba(4,20,28,0.6)'; ctx.fillRect(x, y, w, h); }
  ctx.restore();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,201,60,0.65)'; rr(ctx, x, y, w, h, 13); ctx.stroke();
}

// Counter wheel: glowing nodes, fat arrows chasing clockwise.
export function counterWheel(ctx, cx, cy, r, labelSize = 15) {
  ctx.save();
  glow(ctx, cx, cy, r * 1.5, 'rgba(57,213,240,0.16)');
  ctx.strokeStyle = 'rgba(253,246,227,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  const pos = {};
  SUIT_ORDER.forEach((suit, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 2;
    pos[suit] = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  for (const suit of SUIT_ORDER) {
    const [x1, y1] = pos[suit], [x2, y2] = pos[SUITS[suit].beats];
    const mx = (x1 + x2) / 2 + (cx - (x1 + x2) / 2) * 0.3, my = (y1 + y2) / 2 + (cy - (y1 + y2) / 2) * 0.3;
    ctx.strokeStyle = SUITS[suit].color; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
    const ang = Math.atan2(y2 - my, x2 - mx);
    ctx.fillStyle = SUITS[suit].color;
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - Math.cos(ang - 0.45) * 15, y2 - Math.sin(ang - 0.45) * 15);
    ctx.lineTo(x2 - Math.cos(ang + 0.45) * 15, y2 - Math.sin(ang + 0.45) * 15);
    ctx.closePath(); ctx.fill();
  }
  for (const suit of SUIT_ORDER) {
    const [x, y] = pos[suit];
    const ng = ctx.createRadialGradient(x - r * 0.12, y - r * 0.14, 2, x, y, r * 0.38);
    ng.addColorStop(0, '#ffffff'); ng.addColorStop(0.35, SUITS[suit].color); ng.addColorStop(1, SUITS[suit].deep);
    ctx.fillStyle = ng;
    ctx.beginPath(); ctx.arc(x, y, r * 0.36, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    suitShape(ctx, suit, x, y - r * 0.11, r * 0.16, INK);
    txt(ctx, suit, x, y + r * 0.18, labelSize, INK, 'center', 900);
  }
  txtSh(ctx, 'BEATS', cx, cy, labelSize, GOLD, 'center', 900);
  ctx.restore();
}
