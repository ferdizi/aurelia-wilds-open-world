// Vehicles of Aurelia: ride a horse on land, sail a boat on Mirror Lake,
// and glide from high jumps. Press F to mount / board / dismount.
'use strict';
window.AW = window.AW || {};

AW.speedForMode = function speedForMode(hero, keys) {
  const inWater = AW.isWaterAt(hero.x, hero.y);
  let base = 265;
  if (hero.mode === 'horse') base = 470;
  if (hero.mode === 'boat') base = inWater ? 430 : 90;
  if (hero.mode === 'foot' && inWater) base = 120; // wading is slow
  if (keys.shift && hero.stamina > 2) base *= 1.55;
  return base;
};

AW.toggleMountOrBoat = function toggleMountOrBoat(state) {
  const hero = state.hero;
  if (hero.mode !== 'foot') {
    state.toast = { text: hero.mode === 'boat' ? '⚓ You step ashore.' : '🐴 You dismount.', until: state.time + 2.4 };
    hero.mode = 'foot';
    AW.playTone(392, 0.14, 'triangle', 0.09);
    return;
  }
  if (AW.isWaterAt(hero.x, hero.y) || Math.hypot(hero.x - 1750, hero.y - 900) < 300) {
    hero.mode = 'boat';
    state.toast = { text: '⛵ Sailing! Cross Mirror Lake to the lighthouse.', until: state.time + 3.2 };
    AW.playTone(587, 0.18, 'triangle', 0.1);
  } else {
    hero.mode = 'horse';
    state.toast = { text: '🐴 Giddy-up! Shift for a gallop.', until: state.time + 2.8 };
    AW.playTone(494, 0.16, 'triangle', 0.1);
  }
};

AW.drawHorseUnderHero = function drawHorseUnderHero(ctx, p, hero, time) {
  const f = hero.facing;
  const gallop = hero.moving ? Math.sin(hero.walkPhase) : 0;
  const bob = hero.moving ? Math.abs(Math.sin(hero.walkPhase)) * 8 : Math.sin(time * 2) * 2;
  ctx.save();
  ctx.translate(p.x, p.y - bob);
  ctx.scale(f, 1);
  ctx.fillStyle = 'rgba(20,60,20,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 8 + bob, 86, 16, 0, 0, 6.29); ctx.fill();
  // legs
  ctx.strokeStyle = '#6d4423'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  const legSwing = gallop * 34;
  ctx.beginPath(); ctx.moveTo(-52, -52); ctx.lineTo(-58 - legSwing, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-34, -52); ctx.lineTo(-28 + legSwing, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(48, -52); ctx.lineTo(56 + legSwing, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(64, -52); ctx.lineTo(58 - legSwing, -4); ctx.stroke();
  // tail
  ctx.strokeStyle = '#3d2716'; ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-82, -96);
  ctx.quadraticCurveTo(-116, -70 + gallop * 8, -108, -22);
  ctx.stroke();
  // body
  const body = ctx.createLinearGradient(0, -130, 0, -40);
  body.addColorStop(0, '#a9713a'); body.addColorStop(1, '#7c4f24');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(0, -88, 88, 44, 0, 0, 6.29); ctx.fill();
  // neck + head
  ctx.fillStyle = '#96652f';
  ctx.beginPath();
  ctx.moveTo(58, -112); ctx.lineTo(112, -168); ctx.lineTo(138, -150); ctx.lineTo(92, -84);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(132, -156, 36, 21, 0.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#c99a63';
  ctx.beginPath(); ctx.ellipse(158, -142, 17, 12, 0.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#263238';
  ctx.beginPath(); ctx.arc(124, -164, 4.5, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(164, -140, 3.4, 0, 6.29); ctx.fill();
  // mane + ears
  ctx.strokeStyle = '#3d2716'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(104, -178); ctx.quadraticCurveTo(70, -140, 62, -104); ctx.stroke();
  ctx.fillStyle = '#7c4f24';
  ctx.beginPath(); ctx.moveTo(104, -176); ctx.lineTo(112, -198); ctx.lineTo(122, -176); ctx.closePath(); ctx.fill();
  // saddle blanket + saddle
  ctx.fillStyle = '#d92b3a';
  ctx.beginPath(); ctx.roundRect(-38, -128, 76, 40, 10); ctx.fill();
  ctx.fillStyle = '#ffd93d'; ctx.fillRect(-38, -96, 76, 7);
  ctx.fillStyle = '#5d3413';
  ctx.beginPath(); ctx.ellipse(0, -130, 34, 13, 0, 0, 6.29); ctx.fill();
  ctx.restore();
  // hero sits on top, drawn a little higher
  AW.drawHero(ctx, { x: p.x, y: p.y - 92 - bob }, hero, time);
};

AW.drawBoatUnderHero = function drawBoatUnderHero(ctx, p, hero, time) {
  const f = hero.facing;
  const rock = Math.sin(time * 2.1) * 0.045;
  const bob = Math.sin(time * 2.6) * 5;
  // wake
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(p.x - f * (60 + i * 34), p.y + 16, 42 + i * 22, 10 + i * 4, 0, 0.2, 2.9);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(p.x, p.y + bob);
  ctx.rotate(rock * f);
  ctx.scale(f, 1);
  // hull
  const hull = ctx.createLinearGradient(0, -46, 0, 26);
  hull.addColorStop(0, '#a9713a'); hull.addColorStop(1, '#6d4423');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-118, -34);
  ctx.lineTo(118, -34);
  ctx.quadraticCurveTo(92, 26, 30, 30);
  ctx.lineTo(-52, 30);
  ctx.quadraticCurveTo(-104, 22, -118, -34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d92b3a'; ctx.fillRect(-118, -44, 236, 13);
  ctx.fillStyle = '#ffd93d'; ctx.fillRect(-118, -33, 236, 5);
  // mast + big sail with golden star
  ctx.strokeStyle = '#5d3413'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, -36); ctx.lineTo(6, -252); ctx.stroke();
  const billow = Math.sin(time * 2.4) * 10;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(14, -246);
  ctx.quadraticCurveTo(96 + billow, -168, 84, -58);
  ctx.lineTo(14, -58);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffe9ec';
  ctx.beginPath();
  ctx.moveTo(-2, -232);
  ctx.quadraticCurveTo(-66 - billow, -160, -58, -62);
  ctx.lineTo(-2, -62);
  ctx.closePath(); ctx.fill();
  AW.drawStarShape(ctx, 48, -150, 30, '#ffd93d', '#e8930c');
  // pennant flag
  ctx.fillStyle = '#ff4081';
  ctx.beginPath();
  ctx.moveTo(6, -252); ctx.lineTo(52 + billow, -240); ctx.lineTo(6, -228);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  AW.drawHero(ctx, { x: p.x - f * 34, y: p.y - 34 + bob }, hero, time);
};
