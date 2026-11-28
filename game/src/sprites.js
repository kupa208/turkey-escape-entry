// sprites.js — every character and prop in Pardon Run, drawn with canvas
// shapes. No image files: the turkey, the farmer, the oven and the rest
// are all original vector art in the game's autumn palette.

import { PALETTE } from './config.js';

// Small helper: a rounded rectangle path.
export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// --- The turkey -------------------------------------------------------
// Drawn facing right, origin at the ground between its feet.
// h is its standing height in pixels; phase drives the leg cycle.
export function drawTurkey(ctx, x, y, h, { phase = 0, ducking = false, flap = 0, hurt = false } = {}) {
  const squash = ducking ? 0.72 : 1;
  const bodyY = y - h * 0.52 * squash;
  const legSwing = Math.sin(phase) * h * 0.16;
  const legLen = h * 0.3 * squash;

  ctx.save();
  if (hurt) ctx.globalAlpha = 0.55;

  // Legs: two orange sticks trading places as it runs.
  ctx.strokeStyle = '#e07b24';
  ctx.lineWidth = Math.max(2, h * 0.045);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - h * 0.05, y - legLen * 0.4);
  ctx.lineTo(x - h * 0.05 + legSwing, y);
  ctx.moveTo(x + h * 0.1, y - legLen * 0.4);
  ctx.lineTo(x + h * 0.1 - legSwing, y);
  ctx.stroke();

  // Tail fan: five layered feathers fanned behind the body.
  const fanColors = ['#6e4520', '#8a5a2e', '#a5713a', '#8a5a2e', '#6e4520'];
  for (let i = 0; i < 5; i++) {
    const a = (-0.95 + i * 0.34) * (ducking ? 0.8 : 1);
    const fx = x - h * 0.3 + Math.sin(a) * h * 0.3;
    const fy = bodyY - h * 0.1 + Math.cos(a) * -h * 0.34 * squash;
    ctx.save();
    ctx.translate(x - h * 0.28, bodyY);
    ctx.rotate(a - 0.5);
    ellipse(ctx, -h * 0.2, 0, h * 0.24, h * 0.085, fanColors[i]);
    ctx.restore();
    void fx; void fy;
  }

  // Body.
  ellipse(ctx, x, bodyY, h * 0.34, h * 0.27 * squash, '#8a5a2e');
  ellipse(ctx, x + h * 0.05, bodyY + h * 0.05, h * 0.26, h * 0.19 * squash, '#9c6a36');

  // Wing: flaps when the turkey double-jumps.
  ctx.save();
  ctx.translate(x - h * 0.02, bodyY - h * 0.02);
  ctx.rotate(-0.25 - flap * 0.9);
  ellipse(ctx, -h * 0.05, h * 0.05, h * 0.2, h * 0.1, '#75501f');
  ctx.restore();

  // Neck and head, stretched forward while running.
  const headX = x + h * 0.36;
  const headY = bodyY - h * 0.24 * squash;
  ctx.strokeStyle = '#8a5a2e';
  ctx.lineWidth = h * 0.13;
  ctx.beginPath();
  ctx.moveTo(x + h * 0.2, bodyY - h * 0.08);
  ctx.lineTo(headX, headY + h * 0.06);
  ctx.stroke();
  ellipse(ctx, headX, headY, h * 0.13, h * 0.115, '#96682f');

  // Beak and snood: the red wattle that makes it read as a turkey.
  ctx.fillStyle = '#f2a81d';
  ctx.beginPath();
  ctx.moveTo(headX + h * 0.1, headY - h * 0.02);
  ctx.lineTo(headX + h * 0.24, headY + h * 0.03);
  ctx.lineTo(headX + h * 0.1, headY + h * 0.07);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.red;
  ctx.beginPath();
  ctx.ellipse(headX + h * 0.09, headY + h * 0.09, h * 0.035, h * 0.09, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Blue-grey head skin patch and the eye.
  ellipse(ctx, headX - h * 0.02, headY - h * 0.03, h * 0.07, h * 0.06, '#7fa6b8');
  ellipse(ctx, headX + h * 0.03, headY - h * 0.02, h * 0.022, h * 0.022, PALETTE.ink);

  ctx.restore();
}

// --- The farmer -------------------------------------------------------
// Origin at the ground between his boots; h is his full height.
export function drawFarmer(ctx, x, y, h, { phase = 0, reach = 0 } = {}) {
  const legSwing = Math.sin(phase) * h * 0.13;
  ctx.save();

  // Boots and legs in denim overalls.
  ctx.strokeStyle = '#33526e';
  ctx.lineWidth = h * 0.09;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - h * 0.06, y - h * 0.42);
  ctx.lineTo(x - h * 0.06 + legSwing, y - h * 0.03);
  ctx.moveTo(x + h * 0.08, y - h * 0.42);
  ctx.lineTo(x + h * 0.08 - legSwing, y - h * 0.03);
  ctx.stroke();
  ctx.fillStyle = '#4a3220';
  rr(ctx, x - h * 0.06 + legSwing - h * 0.07, y - h * 0.05, h * 0.15, h * 0.05, h * 0.02); ctx.fill();
  rr(ctx, x + h * 0.08 - legSwing - h * 0.02, y - h * 0.05, h * 0.15, h * 0.05, h * 0.02); ctx.fill();

  // Torso: red shirt under overalls.
  rr(ctx, x - h * 0.17, y - h * 0.78, h * 0.34, h * 0.4, h * 0.06);
  ctx.fillStyle = '#b03a2e';
  ctx.fill();
  rr(ctx, x - h * 0.13, y - h * 0.62, h * 0.26, h * 0.24, h * 0.04);
  ctx.fillStyle = '#3d6484';
  ctx.fill();

  // Back arm pumping; front arm reaching for the turkey with a net.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = h * 0.075;
  ctx.beginPath();
  ctx.moveTo(x - h * 0.14, y - h * 0.7);
  ctx.lineTo(x - h * 0.26, y - h * 0.52 + Math.sin(phase) * h * 0.05);
  ctx.stroke();
  const handX = x + h * (0.22 + reach * 0.22);
  const handY = y - h * 0.66;
  ctx.beginPath();
  ctx.moveTo(x + h * 0.14, y - h * 0.7);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  // The catching net: hoop and mesh.
  ctx.strokeStyle = '#7a5a30';
  ctx.lineWidth = h * 0.03;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.lineTo(handX + h * 0.2, handY - h * 0.1);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,227,0.85)';
  ctx.lineWidth = h * 0.016;
  ctx.beginPath();
  ctx.ellipse(handX + h * 0.3, handY - h * 0.14, h * 0.13, h * 0.1, -0.4, 0, Math.PI * 2);
  ctx.stroke();

  // Head with a straw hat and a determined grin.
  ellipse(ctx, x, y - h * 0.88, h * 0.105, h * 0.1, '#e8b08a');
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.ellipse(x, y - h * 0.95, h * 0.19, h * 0.035, 0, 0, Math.PI * 2);
  ctx.fill();
  rr(ctx, x - h * 0.09, y - h * 1.06, h * 0.18, h * 0.1, h * 0.03);
  ctx.fill();
  ellipse(ctx, x + h * 0.04, y - h * 0.89, h * 0.016, h * 0.016, PALETTE.ink);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = h * 0.014;
  ctx.beginPath();
  ctx.arc(x + h * 0.03, y - h * 0.83, h * 0.04, 0.15, Math.PI - 0.4);
  ctx.stroke();

  ctx.restore();
}

// --- Obstacles --------------------------------------------------------
// All ground obstacles take (x = centre, y = ground line, h = height).

export function drawOven(ctx, x, y, h) {
  const w = h * 1.05;
  ctx.save();
  rr(ctx, x - w / 2, y - h, w, h, h * 0.06);
  ctx.fillStyle = '#4c4f57';
  ctx.fill();
  rr(ctx, x - w / 2, y - h, w, h * 0.2, h * 0.06);
  ctx.fillStyle = '#33363d';
  ctx.fill();
  // Burners on top, one glowing.
  ellipse(ctx, x - w * 0.24, y - h * 0.99, w * 0.13, h * 0.035, '#22242a');
  ellipse(ctx, x + w * 0.24, y - h * 0.99, w * 0.13, h * 0.035, '#c33d21');
  // The oven door: a window of firelight.
  rr(ctx, x - w * 0.36, y - h * 0.72, w * 0.72, h * 0.48, h * 0.04);
  ctx.fillStyle = '#ff8c3a';
  ctx.fill();
  rr(ctx, x - w * 0.36, y - h * 0.72, w * 0.72, h * 0.48, h * 0.04);
  ctx.fillStyle = 'rgba(255,214,120,0.75)';
  ctx.fillRect(x - w * 0.36, y - h * 0.5, w * 0.72, h * 0.07);
  ctx.fillStyle = '#ffd678';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.08, y - h * 0.26);
  ctx.quadraticCurveTo(x, y - h * 0.52, x + w * 0.08, y - h * 0.26);
  ctx.quadraticCurveTo(x, y - h * 0.34, x - w * 0.08, y - h * 0.26);
  ctx.fill();
  // Handle and dials.
  ctx.fillStyle = '#c9ccd4';
  ctx.fillRect(x - w * 0.36, y - h * 0.79, w * 0.72, h * 0.045);
  ellipse(ctx, x - w * 0.28, y - h * 0.1, w * 0.045, w * 0.045, '#c9ccd4');
  ellipse(ctx, x + w * 0.28, y - h * 0.1, w * 0.045, w * 0.045, '#c9ccd4');
  ctx.restore();
}

export function drawKnifeRack(ctx, x, y, h) {
  const w = h * 0.8;
  ctx.save();
  rr(ctx, x - w / 2, y - h * 0.52, w, h * 0.52, h * 0.05);
  ctx.fillStyle = '#7a4a26';
  ctx.fill();
  ctx.fillStyle = '#96622f';
  ctx.fillRect(x - w / 2, y - h * 0.52, w, h * 0.08);
  // Three knife handles rising from the block, blades hidden inside.
  for (let i = -1; i <= 1; i++) {
    const kx = x + i * w * 0.26;
    ctx.save();
    ctx.translate(kx, y - h * 0.5);
    ctx.rotate(i * 0.16);
    rr(ctx, -h * 0.045, -h * 0.34, h * 0.09, h * 0.36, h * 0.04);
    ctx.fillStyle = '#33231a';
    ctx.fill();
    ctx.fillStyle = '#d8dbe2';
    ctx.fillRect(-h * 0.05, -h * 0.4, h * 0.1, h * 0.07);
    ctx.restore();
  }
  ctx.restore();
}

export function drawFlyingKnife(ctx, x, y, h, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Blade.
  ctx.fillStyle = '#d8dbe2';
  ctx.beginPath();
  ctx.moveTo(-h * 0.5, 0);
  ctx.lineTo(h * 0.08, -h * 0.16);
  ctx.lineTo(h * 0.16, 0);
  ctx.lineTo(h * 0.08, h * 0.1);
  ctx.closePath();
  ctx.fill();
  // Handle.
  rr(ctx, h * 0.14, -h * 0.07, h * 0.36, h * 0.14, h * 0.06);
  ctx.fillStyle = '#33231a';
  ctx.fill();
  ctx.restore();
}

export function drawFence(ctx, x, y, h) {
  ctx.save();
  ctx.fillStyle = '#a4713a';
  ctx.fillRect(x - h * 0.7, y - h * 0.62, h * 1.4, h * 0.13);
  ctx.fillRect(x - h * 0.7, y - h * 0.3, h * 1.4, h * 0.13);
  for (let i = -1; i <= 1; i++) {
    const px = x + i * h * 0.55;
    ctx.beginPath();
    ctx.moveTo(px - h * 0.09, y);
    ctx.lineTo(px - h * 0.09, y - h * 0.82);
    ctx.lineTo(px, y - h * 0.95);
    ctx.lineTo(px + h * 0.09, y - h * 0.82);
    ctx.lineTo(px + h * 0.09, y);
    ctx.closePath();
    ctx.fillStyle = '#bb8446';
    ctx.fill();
  }
  ctx.restore();
}

export function drawHayBale(ctx, x, y, h) {
  ctx.save();
  ellipse(ctx, x, y - h / 2, h * 0.52, h * 0.5, '#e3b84e');
  ctx.strokeStyle = '#c49a35';
  ctx.lineWidth = h * 0.05;
  for (const r of [0.36, 0.24, 0.12]) {
    ctx.beginPath();
    ctx.ellipse(x, y - h / 2, h * r, h * r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#a87f2a';
  ctx.beginPath();
  ctx.moveTo(x - h * 0.52, y - h * 0.2);
  ctx.lineTo(x + h * 0.52, y - h * 0.2);
  ctx.stroke();
  ctx.restore();
}

// --- Pickups ----------------------------------------------------------

export function drawCorn(ctx, x, y, h, t) {
  const bob = Math.sin(t * 3 + x * 0.01) * h * 0.06;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(-0.25);
  rr(ctx, -h * 0.16, -h * 0.5, h * 0.32, h * 0.72, h * 0.14);
  ctx.fillStyle = '#f7c948';
  ctx.fill();
  ctx.strokeStyle = '#dfa41e';
  ctx.lineWidth = h * 0.03;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * h * 0.1, -h * 0.46);
    ctx.lineTo(i * h * 0.1, h * 0.18);
    ctx.stroke();
  }
  // Husk leaves at the base.
  ctx.fillStyle = '#5d9242';
  ctx.beginPath();
  ctx.moveTo(-h * 0.16, h * 0.2);
  ctx.quadraticCurveTo(-h * 0.4, h * 0.42, -h * 0.12, h * 0.46);
  ctx.quadraticCurveTo(-h * 0.05, h * 0.3, -h * 0.02, h * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(h * 0.16, h * 0.2);
  ctx.quadraticCurveTo(h * 0.4, h * 0.42, h * 0.12, h * 0.46);
  ctx.quadraticCurveTo(h * 0.05, h * 0.3, h * 0.02, h * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawPie(ctx, x, y, h, t) {
  const bob = Math.sin(t * 3 + x * 0.013) * h * 0.06;
  ctx.save();
  ctx.translate(x, y + bob);
  // Steam curls.
  ctx.strokeStyle = 'rgba(255,246,227,0.8)';
  ctx.lineWidth = h * 0.045;
  ctx.lineCap = 'round';
  for (const off of [-0.18, 0.12]) {
    ctx.beginPath();
    ctx.moveTo(off * h, -h * 0.34);
    ctx.quadraticCurveTo(off * h + h * 0.14, -h * 0.52, off * h, -h * 0.68);
    ctx.stroke();
  }
  // Dish and pumpkin filling with a lattice top.
  ellipse(ctx, 0, h * 0.16, h * 0.52, h * 0.14, '#c9ccd4');
  ellipse(ctx, 0, 0, h * 0.46, h * 0.2, '#d2691e');
  ctx.strokeStyle = '#a34d12';
  ctx.lineWidth = h * 0.05;
  for (const off of [-0.22, 0, 0.22]) {
    ctx.beginPath();
    ctx.moveTo(off * h - h * 0.1, -h * 0.13);
    ctx.lineTo(off * h + h * 0.1, h * 0.1);
    ctx.stroke();
  }
  ctx.restore();
}

// --- Scenery and the goal ---------------------------------------------

export function drawBarn(ctx, x, y, h) {
  ctx.save();
  ctx.fillStyle = '#a03a30';
  ctx.fillRect(x - h * 0.7, y - h * 0.8, h * 1.4, h * 0.8);
  ctx.beginPath();
  ctx.moveTo(x - h * 0.82, y - h * 0.8);
  ctx.lineTo(x, y - h * 1.25);
  ctx.lineTo(x + h * 0.82, y - h * 0.8);
  ctx.closePath();
  ctx.fillStyle = '#6e2a22';
  ctx.fill();
  ctx.fillStyle = '#7c2d24';
  ctx.fillRect(x - h * 0.24, y - h * 0.52, h * 0.48, h * 0.52);
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = h * 0.035;
  ctx.strokeRect(x - h * 0.24, y - h * 0.52, h * 0.48, h * 0.52);
  ctx.beginPath();
  ctx.moveTo(x - h * 0.24, y - h * 0.52);
  ctx.lineTo(x + h * 0.24, y);
  ctx.moveTo(x + h * 0.24, y - h * 0.52);
  ctx.lineTo(x - h * 0.24, y);
  ctx.stroke();
  ctx.restore();
}

export function drawAutumnTree(ctx, x, y, h) {
  ctx.save();
  ctx.strokeStyle = '#6e4520';
  ctx.lineWidth = h * 0.09;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - h * 0.62);
  ctx.moveTo(x, y - h * 0.45);
  ctx.lineTo(x - h * 0.22, y - h * 0.66);
  ctx.moveTo(x, y - h * 0.5);
  ctx.lineTo(x + h * 0.2, y - h * 0.74);
  ctx.stroke();
  const blobs = [
    [0, -0.82, 0.3, '#d2691e'],
    [-0.24, -0.7, 0.22, '#e07b24'],
    [0.24, -0.72, 0.24, '#c0392b'],
    [0.05, -0.98, 0.22, '#e8a15c'],
  ];
  for (const [bx, by, br, color] of blobs) ellipse(ctx, x + bx * h, y + by * h, br * h, br * h * 0.85, color);
  ctx.restore();
}

export function drawPumpkins(ctx, x, y, h) {
  ctx.save();
  ellipse(ctx, x, y - h * 0.16, h * 0.3, h * 0.17, '#e07b24');
  ellipse(ctx, x + h * 0.34, y - h * 0.11, h * 0.2, h * 0.12, '#d2691e');
  ctx.fillStyle = '#5d9242';
  ctx.fillRect(x - h * 0.03, y - h * 0.36, h * 0.06, h * 0.08);
  ctx.restore();
}

export function drawPardonGate(ctx, x, y, h) {
  ctx.save();
  // Two white pillars and a gold arch: the finish line of the whole run.
  for (const side of [-1, 1]) {
    const px = x + side * h * 0.85;
    rr(ctx, px - h * 0.11, y - h * 1.5, h * 0.22, h * 1.5, h * 0.03);
    ctx.fillStyle = '#f4f1e8';
    ctx.fill();
    rr(ctx, px - h * 0.16, y - h * 1.56, h * 0.32, h * 0.12, h * 0.03);
    ctx.fillStyle = PALETTE.gold;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(x, y - h * 1.44, h * 0.85, Math.PI, 0);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = h * 0.07;
  ctx.stroke();
  // Banner.
  rr(ctx, x - h * 0.78, y - h * 1.78, h * 1.56, h * 0.34, h * 0.08);
  ctx.fillStyle = '#274b73';
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold ${h * 0.2}px 'Trebuchet MS', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PARDON GATE', x, y - h * 1.6);
  ctx.restore();
}

export function drawHeart(ctx, x, y, s, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 20, s / 20);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -3, -7, -11, 0, -5);
  ctx.bezierCurveTo(7, -11, 11, -3, 0, 6);
  ctx.closePath();
  ctx.fillStyle = filled ? '#e0453a' : 'rgba(51,35,26,0.25)';
  ctx.fill();
  ctx.restore();
}
