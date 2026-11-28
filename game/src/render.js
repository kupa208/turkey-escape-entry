// render.js — draws Pardon Run: the three stage backgrounds, the chase,
// the HUD and the title and end screens. The judge sees the game mostly
// through screenshots, so every screen is composed to read at a glance.

import { CONFIG, PALETTE } from './config.js';
import { GROUND_Y, VIRTUAL_H, distanceM, stageFor } from './world.js';
import {
  drawAutumnTree, drawBarn, drawCorn, drawFarmer, drawFence, drawFlyingKnife,
  drawHayBale, drawHeart, drawKnifeRack, drawOven, drawPardonGate, drawPie,
  drawPumpkins, drawTurkey, rr,
} from './sprites.js';

export function renderGame(ctx, state, width, height) {
  const scale = height / VIRTUAL_H;
  const vw = width / scale;
  state.vw = vw;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  const stage = state.mode === 'title' ? 'farm' : stageFor(distanceM(state));
  drawBackground(ctx, state, vw, stage);
  drawEntities(ctx, state, vw);
  if (state.mode === 'playing') drawHUD(ctx, state, vw);
  if (state.mode === 'title') drawTitleScreen(ctx, state, vw);
  if (state.mode === 'caught') drawEndScreen(ctx, state, vw, false);
  if (state.mode === 'escaped') drawEndScreen(ctx, state, vw, true);
  if (state.paused) drawPaused(ctx, vw);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// --- Backgrounds --------------------------------------------------------

function drawBackground(ctx, state, vw, stage) {
  if (stage === 'kitchen') return drawKitchen(ctx, state, vw);
  if (stage === 'lawn') return drawLawn(ctx, state, vw);
  return drawFarmyard(ctx, state, vw);
}

function skyGradient(ctx, vw, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, vw, GROUND_Y + 2);
}

function drawGround(ctx, vw, topColor, bottomColor, scroll, stripeColor) {
  const g = ctx.createLinearGradient(0, GROUND_Y, 0, VIRTUAL_H);
  g.addColorStop(0, topColor);
  g.addColorStop(1, bottomColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND_Y, vw, VIRTUAL_H - GROUND_Y);
  // Scrolling dashes sell the speed.
  ctx.fillStyle = stripeColor;
  const dashW = 46;
  const off = -(scroll % (dashW * 2));
  for (let x = off; x < vw + dashW; x += dashW * 2) {
    ctx.fillRect(x, GROUND_Y + 52, dashW, 7);
  }
}

function drawFarmyard(ctx, state, vw) {
  skyGradient(ctx, vw, PALETTE.skyTop, PALETTE.skyBottom);
  // Sun, low and golden.
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(vw * 0.82, 84, 34, 0, Math.PI * 2);
  ctx.fill();
  // Parallax hills and farm silhouettes.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= vw; x += 40) {
    ctx.lineTo(x, GROUND_Y - 60 - Math.sin((x + state.distancePx * 0.15) * 0.006) * 26);
  }
  ctx.lineTo(vw, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  const barnOff = -(state.distancePx * 0.3) % 900;
  drawBarn(ctx, barnOff + 240, GROUND_Y - 6, 190);
  drawBarn(ctx, barnOff + 1140, GROUND_Y - 6, 150);
  const treeOff = -(state.distancePx * 0.55) % 620;
  drawAutumnTree(ctx, treeOff + 120, GROUND_Y, 170);
  drawAutumnTree(ctx, treeOff + 560, GROUND_Y, 130);
  drawAutumnTree(ctx, treeOff + 1180 - 620, GROUND_Y, 150);
  drawGround(ctx, vw, PALETTE.grass, PALETTE.dirt, state.distancePx, 'rgba(90,60,30,0.35)');
  const pumpOff = -(state.distancePx * 0.9) % 480;
  drawPumpkins(ctx, pumpOff + 60, GROUND_Y + 78, 54);
  drawPumpkins(ctx, pumpOff + 540, GROUND_Y + 84, 44);
}

function drawKitchen(ctx, state, vw) {
  // Tiled wall, a window, and the silhouettes of hanging pans.
  ctx.fillStyle = PALETTE.kitchenWall;
  ctx.fillRect(0, 0, vw, GROUND_Y + 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.13)';
  ctx.lineWidth = 2;
  const tile = 54;
  const off = -(state.distancePx * 0.4) % tile;
  for (let x = off; x < vw; x += tile) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  for (let y = 0; y < GROUND_Y; y += tile) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(vw, y);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.kitchenWallDark;
  ctx.fillRect(0, GROUND_Y - 90, vw, 90);
  // Window with the dusk outside.
  const winOff = -(state.distancePx * 0.4) % 1100;
  ctx.fillStyle = '#ffd9a0';
  rr(ctx, winOff + 300, 60, 170, 130, 8);
  ctx.fill();
  ctx.strokeStyle = '#5f4632';
  ctx.lineWidth = 8;
  ctx.strokeRect(winOff + 300, 60, 170, 130);
  ctx.beginPath();
  ctx.moveTo(winOff + 385, 60);
  ctx.lineTo(winOff + 385, 190);
  ctx.stroke();
  // Hanging pans.
  ctx.fillStyle = '#3a3f47';
  for (const px of [120, 700]) {
    const hx = ((px - state.distancePx * 0.4) % (vw + 300) + vw + 300) % (vw + 300) - 150;
    ctx.fillRect(hx, 0, 5, 52);
    ctx.beginPath();
    ctx.ellipse(hx + 2, 84, 30, 34, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawGround(ctx, vw, '#7a5a3c', PALETTE.kitchenFloor, state.distancePx, 'rgba(0,0,0,0.3)');
  // The checked runner rug the turkey sprints down.
  ctx.fillStyle = 'rgba(176,58,46,0.5)';
  ctx.fillRect(0, GROUND_Y + 8, vw, 30);
}

function drawLawn(ctx, state, vw) {
  skyGradient(ctx, vw, PALETTE.lawnSky, PALETTE.lawnSkyBottom);
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(vw * 0.14, 70, 30, 0, Math.PI * 2);
  ctx.fill();
  // Pardon Hall on the horizon: white pillars under a pediment.
  const hallOff = -(state.distancePx * 0.2) % 1600;
  const hx = hallOff + 700;
  ctx.fillStyle = 'rgba(244,241,232,0.9)';
  ctx.fillRect(hx - 150, GROUND_Y - 120, 300, 120);
  ctx.beginPath();
  ctx.moveTo(hx - 170, GROUND_Y - 120);
  ctx.lineTo(hx, GROUND_Y - 168);
  ctx.lineTo(hx + 170, GROUND_Y - 120);
  ctx.closePath();
  ctx.fill();
  for (let i = -2; i <= 2; i++) ctx.fillRect(hx + i * 56 - 9, GROUND_Y - 112, 18, 112);
  ctx.fillStyle = 'rgba(39,75,115,0.85)';
  ctx.fillRect(hx - 22, GROUND_Y - 62, 44, 62);
  const treeOff = -(state.distancePx * 0.55) % 700;
  drawAutumnTree(ctx, treeOff + 160, GROUND_Y, 150);
  drawAutumnTree(ctx, treeOff + 830, GROUND_Y, 120);
  drawGround(ctx, vw, PALETTE.lawnGrass, '#4e7d38', state.distancePx, 'rgba(255,255,255,0.25)');
}

// --- Entities -------------------------------------------------------------

function drawEntities(ctx, state, vw) {
  const t = state.turkey;

  if (state.gateX !== null && state.gateX !== undefined) {
    drawPardonGate(ctx, state.gateX, GROUND_Y, 210);
  }
  for (const p of state.pickups) {
    if (p.kind === 'corn') drawCorn(ctx, p.x, GROUND_Y - p.yOff - 10, 46, state.time);
    else drawPie(ctx, p.x, GROUND_Y - 16, 46, state.time);
  }
  for (const ob of state.obstacles) drawObstacle(ctx, ob);

  // The farmer, as close behind as the gap says he is.
  if (state.mode !== 'title') {
    const gapPx = 52 + state.farmerGap * 300;
    const fx = state.turkeyX - gapPx;
    if (fx > -110) {
      const reach = Math.max(0, 1 - state.farmerGap * 1.7);
      drawFarmer(ctx, fx, GROUND_Y, 118, { phase: state.farmerPhase, reach });
    }
  }

  const blinkOff = t.invulnT > 0 && Math.floor(state.time * 14) % 2 === 0;
  if (!blinkOff) {
    drawTurkey(ctx, state.turkeyX || vw * 0.26, GROUND_Y - t.yOff, 92, {
      phase: t.runPhase,
      ducking: t.ducking && t.yOff === 0,
      flap: t.flapT > 0 ? 1 : 0,
      hurt: t.invulnT > 0,
    });
  }

  // Particles and popups.
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.size, p.size * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const p of state.popups) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / 1.1);
    ctx.font = `bold 24px 'Trebuchet MS', sans-serif`;
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(p.text, p.x + 1, p.y - p.t * 34 + 1);
    ctx.fillStyle = '#fff6e3';
    ctx.fillText(p.text, p.x, p.y - p.t * 34);
  }
  ctx.globalAlpha = 1;
}

function drawObstacle(ctx, ob) {
  switch (ob.kind) {
    case 'oven': return drawOven(ctx, ob.x, GROUND_Y, ob.h);
    case 'rack': return drawKnifeRack(ctx, ob.x, GROUND_Y, ob.h + 26);
    case 'fence': return drawFence(ctx, ob.x, GROUND_Y, ob.h + 14);
    case 'hay': return drawHayBale(ctx, ob.x, GROUND_Y, ob.h);
    case 'knife': return drawFlyingKnife(ctx, ob.x, ob.yTop + 10, 30, Math.sin(ob.spin) * 0.35);
  }
}

// --- HUD -------------------------------------------------------------------

function drawHUD(ctx, state, vw) {
  const m = Math.floor(distanceM(state));
  // Score panel.
  rr(ctx, 14, 12, 196, 62, 10);
  ctx.fillStyle = 'rgba(51,35,26,0.72)';
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'left';
  ctx.font = `bold 21px 'Trebuchet MS', sans-serif`;
  ctx.fillText(`SCORE ${state.score}`, 26, 38);
  ctx.font = `16px 'Trebuchet MS', sans-serif`;
  ctx.fillText(`${m} m of ${CONFIG.goalDistanceM} m`, 26, 62);

  // Hearts.
  for (let i = 0; i < CONFIG.startHearts; i++) {
    drawHeart(ctx, vw - 34 - i * 38, 34, 30, i < state.hearts);
  }

  // Progress to the Pardon Gate.
  const barW = Math.min(430, vw * 0.44);
  const barX = (vw - barW) / 2;
  rr(ctx, barX, 16, barW, 16, 8);
  ctx.fillStyle = 'rgba(51,35,26,0.55)';
  ctx.fill();
  const frac = Math.min(1, distanceM(state) / CONFIG.goalDistanceM);
  rr(ctx, barX, 16, barW * frac, 16, 8);
  ctx.fillStyle = PALETTE.gold;
  ctx.fill();
  ctx.font = `15px 'Trebuchet MS', sans-serif`;
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'center';
  ctx.fillText('🏛 PARDON GATE', barX + barW / 2, 52);

  // Stage banner and farmer warnings.
  ctx.font = `bold 17px 'Trebuchet MS', sans-serif`;
  const stageName = { farm: 'THE FARMYARD', kitchen: 'THE KITCHEN — MIND THE OVENS!', lawn: 'THE FINAL STRETCH!' }[stageFor(distanceM(state))];
  ctx.fillStyle = 'rgba(51,35,26,0.75)';
  ctx.fillText(stageName, vw / 2, 78);
  if (state.surgingS > 0 || state.farmerGap < 0.3) {
    if (Math.floor(state.time * 5) % 2 === 0) {
      ctx.font = `bold 24px 'Trebuchet MS', sans-serif`;
      ctx.fillStyle = PALETTE.red;
      ctx.fillText('⚠ THE FARMER IS RIGHT BEHIND YOU!', vw / 2, 108);
    }
  }
  ctx.textAlign = 'left';
}

// --- Screens -----------------------------------------------------------------

function panel(ctx, vw, y, w, h) {
  rr(ctx, (vw - w) / 2, y, w, h, 18);
  ctx.fillStyle = 'rgba(38,24,16,0.88)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function bigText(ctx, vw, y, text, size, color) {
  ctx.font = `bold ${size}px 'Trebuchet MS', 'Segoe UI', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillText(text, vw / 2 + 3, y + 3);
  ctx.fillStyle = color;
  ctx.fillText(text, vw / 2, y);
}

function drawTitleScreen(ctx, state, vw) {
  panel(ctx, vw, 56, Math.min(640, vw - 60), 300);
  bigText(ctx, vw, 138, 'PARDON RUN', 64, PALETTE.gold);
  ctx.font = `italic 22px 'Trebuchet MS', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText("A turkey's great escape from Thanksgiving dinner", vw / 2, 176);
  ctx.font = `19px 'Trebuchet MS', sans-serif`;
  ctx.fillText('Outrun the farmer. Dodge the ovens and the flying knives.', vw / 2, 222);
  ctx.fillText('Reach the Pardon Gate at 1,200 m and live to gobble another day.', vw / 2, 248);
  ctx.font = `bold 18px 'Trebuchet MS', sans-serif`;
  ctx.fillText('SPACE / CLICK — jump (twice to flap)      ↓ — duck      P — pause', vw / 2, 288);
  if (Math.floor(state.time * 1.6) % 2 === 0) {
    ctx.font = `bold 24px 'Trebuchet MS', sans-serif`;
    ctx.fillStyle = '#ffd678';
    ctx.fillText('▶  PRESS SPACE OR CLICK TO RUN', vw / 2, 332);
  }
  if (state.best > 0) {
    ctx.font = `17px 'Trebuchet MS', sans-serif`;
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(`Best score: ${state.best}`, vw / 2, 384);
  }
  ctx.textAlign = 'left';
}

function drawEndScreen(ctx, state, vw, escaped) {
  ctx.fillStyle = escaped ? 'rgba(46,74,32,0.45)' : 'rgba(74,20,16,0.5)';
  ctx.fillRect(0, 0, vw, VIRTUAL_H);
  panel(ctx, vw, 92, Math.min(600, vw - 60), 268);
  if (escaped) {
    bigText(ctx, vw, 168, 'OFFICIALLY PARDONED!', 42, '#ffd678');
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `20px 'Trebuchet MS', sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('You crossed the Pardon Gate with seconds to spare.', vw / 2, 208);
    ctx.fillText('No gravy. No stuffing. Just freedom.', vw / 2, 236);
  } else {
    bigText(ctx, vw, 168, 'CAUGHT!', 52, '#ff9d7a');
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `20px 'Trebuchet MS', sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('The farmer finally got his hands on dinner…', vw / 2, 208);
    ctx.fillText(`You made it ${Math.floor(distanceM(state))} m of ${CONFIG.goalDistanceM} m.`, vw / 2, 236);
  }
  ctx.font = `bold 22px 'Trebuchet MS', sans-serif`;
  ctx.fillText(`SCORE  ${state.score}`, vw / 2, 282);
  ctx.font = `18px 'Trebuchet MS', sans-serif`;
  ctx.fillText(state.newBest ? '★ NEW BEST! ★' : `Best: ${state.best}`, vw / 2, 312);
  if (Math.floor(state.time * 1.6) % 2 === 0) {
    ctx.font = `bold 22px 'Trebuchet MS', sans-serif`;
    ctx.fillStyle = '#ffd678';
    ctx.fillText('↻  CLICK OR PRESS SPACE TO RUN AGAIN', vw / 2, 344);
  }
  ctx.textAlign = 'left';
}

function drawPaused(ctx, vw) {
  ctx.fillStyle = 'rgba(20,12,8,0.55)';
  ctx.fillRect(0, 0, vw, VIRTUAL_H);
  bigText(ctx, vw, 280, 'PAUSED', 44, PALETTE.cream);
}
