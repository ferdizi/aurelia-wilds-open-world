// The hero of Aurelia: a big, readable explorer with a flowing red cape,
// a teal tunic, a golden circlet and a trusty sword. Drawn large on purpose
// so the character reads instantly even in a thumbnail.
'use strict';
window.AW = window.AW || {};

AW.createHero = function createHero() {
  return {
    x: 520, y: 2050, vx: 0, vy: 0,
    facing: 1, moving: false, walkPhase: 0,
    jumpZ: 0, jumpV: 0, gliding: false,
    health: 100, stamina: 100, stars: 0,
    mode: 'foot', // foot | horse | boat | glider
  };
};

AW.updateHeroMovement = function updateHeroMovement(hero, keys, dt, time) {
  let dx = 0, dy = 0;
  if (keys.left) dx -= 1;
  if (keys.right) dx += 1;
  if (keys.up) dy -= 1;
  if (keys.down) dy += 1;
  const len = Math.hypot(dx, dy) || 1;
  dx /= len; dy /= len;
  hero.moving = dx !== 0 || dy !== 0;
  if (dx !== 0) hero.facing = dx > 0 ? 1 : -1;

  const speed = AW.speedForMode(hero, keys);
  hero.vx = dx * speed;
  hero.vy = dy * speed;
  hero.x = Math.max(60, Math.min(AW.WORLD.width - 60, hero.x + hero.vx * dt));
  hero.y = Math.max(90, Math.min(AW.WORLD.height - 60, hero.y + hero.vy * dt));
  if (hero.moving) hero.walkPhase += dt * (hero.mode === 'horse' ? 13 : 9);

  // jump, then hold Space to glide down slowly
  if (keys.jump && hero.jumpZ === 0 && hero.mode === 'foot') {
    hero.jumpV = 560;
    AW.playTone(520, 0.12, 'sine', 0.08);
  }
  if (hero.jumpV !== 0 || hero.jumpZ > 0) {
    hero.gliding = keys.jump && hero.jumpV < 0 && hero.jumpZ > 40;
    hero.jumpZ += hero.jumpV * dt;
    hero.jumpV -= (hero.gliding ? 260 : 1500) * dt;
    if (hero.jumpZ <= 0) { hero.jumpZ = 0; hero.jumpV = 0; hero.gliding = false; }
  }
  // stamina: sprinting and gliding drain it, resting refills it
  const draining = (keys.shift && hero.moving) || hero.gliding;
  hero.stamina = Math.max(0, Math.min(100, hero.stamina + (draining ? -26 : 20) * dt));
  hero.health = Math.min(100, hero.health + 1.2 * dt);
  void time;
};

AW.drawHeroShadow = function drawHeroShadow(ctx, p, hero) {
  const lift = hero.jumpZ * 0.55;
  ctx.fillStyle = 'rgba(20,60,20,0.30)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 6, 52 - lift * 0.12, 15 - lift * 0.03, 0, 0, 6.29);
  ctx.fill();
};

// Draws the hero standing at screen point p (feet). Height ~190px.
AW.drawHero = function drawHero(ctx, p, hero, time) {
  const f = hero.facing;
  const bob = hero.moving && hero.jumpZ === 0 ? Math.abs(Math.sin(hero.walkPhase)) * 7 : Math.sin(time * 2) * 2;
  const baseY = p.y - hero.jumpZ * 0.55 - bob;
  const swing = hero.moving ? Math.sin(hero.walkPhase) * 22 : 0;

  ctx.save();
  ctx.translate(p.x, baseY);
  ctx.scale(f, 1);

  // flowing red cape behind the body
  const capeWave = Math.sin(time * 6 + hero.walkPhase) * 10;
  ctx.fillStyle = '#d92b3a';
  ctx.beginPath();
  ctx.moveTo(-6, -128);
  ctx.quadraticCurveTo(-72 - capeWave, -96, -84 - capeWave, -18 + capeWave * 0.4);
  ctx.quadraticCurveTo(-44, -34, -20, -8);
  ctx.quadraticCurveTo(-8, -58, 2, -96);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b01e2c';
  ctx.beginPath();
  ctx.moveTo(-14, -120);
  ctx.quadraticCurveTo(-58 - capeWave, -88, -66 - capeWave, -30);
  ctx.quadraticCurveTo(-34, -40, -16, -16);
  ctx.closePath(); ctx.fill();

  // legs with brown boots
  ctx.strokeStyle = '#5b3a24'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-6 + swing, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -52); ctx.lineTo(12 - swing, -6); ctx.stroke();
  ctx.fillStyle = '#3d2716';
  ctx.beginPath(); ctx.ellipse(2 + swing, -4, 15, 8, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(20 - swing, -4, 15, 8, 0, 0, 6.29); ctx.fill();

  // teal tunic with golden belt
  ctx.fillStyle = '#0e9aa7';
  ctx.beginPath();
  ctx.moveTo(-26, -132);
  ctx.quadraticCurveTo(0, -146, 28, -132);
  ctx.lineTo(34, -46);
  ctx.quadraticCurveTo(0, -34, -32, -46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0b7d88';
  ctx.beginPath();
  ctx.moveTo(-26, -132); ctx.lineTo(-4, -140); ctx.lineTo(-8, -42); ctx.lineTo(-32, -46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(-30, -74, 62, 13);
  ctx.fillStyle = '#fff3c4'; ctx.fillRect(-6, -76, 16, 17);
  // chest emblem: golden star
  AW.drawStarShape(ctx, 4, -108, 13, '#ffd93d', '#c47f02');

  // back arm
  ctx.strokeStyle = '#0b7d88'; ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(-20, -124); ctx.lineTo(-34 - swing * 0.6, -76); ctx.stroke();
  ctx.fillStyle = '#f6c79b';
  ctx.beginPath(); ctx.arc(-35 - swing * 0.6, -72, 10, 0, 6.29); ctx.fill();

  // head: warm skin, chestnut hair, golden circlet
  ctx.fillStyle = '#f6c79b';
  ctx.beginPath(); ctx.arc(4, -164, 30, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#6b3f22';
  ctx.beginPath();
  ctx.arc(0, -176, 31, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(30, -152, 20, -146);
  ctx.quadraticCurveTo(12, -164, -2, -162);
  ctx.quadraticCurveTo(-18, -160, -24, -146);
  ctx.quadraticCurveTo(-34, -156, -30, -176);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffd93d'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(3, -172, 29, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  AW.drawStarShape(ctx, 4, -196, 9, '#ffd93d', '#c47f02');
  // friendly face
  ctx.fillStyle = '#263238';
  ctx.beginPath(); ctx.arc(15, -162, 3.6, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#a85b2a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(14, -150, 8, 0.15, 1.5); ctx.stroke();
  ctx.fillStyle = 'rgba(255,120,130,0.55)';
  ctx.beginPath(); ctx.arc(24, -152, 6, 0, 6.29); ctx.fill();

  // front arm holding a shining sword, raised while gliding
  const armLift = hero.gliding ? -52 : swing * 0.6;
  ctx.strokeStyle = '#0e9aa7'; ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(22, -124); ctx.lineTo(46, -88 + armLift); ctx.stroke();
  ctx.fillStyle = '#f6c79b';
  ctx.beginPath(); ctx.arc(48, -86 + armLift, 10, 0, 6.29); ctx.fill();
  ctx.save();
  ctx.translate(48, -86 + armLift);
  ctx.rotate(hero.gliding ? -0.5 : -0.9 + Math.sin(time * 2.2) * 0.06);
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-4, -6, 9, 26);
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(-15, -12, 32, 8);
  const blade = ctx.createLinearGradient(0, -12, 0, -104);
  blade.addColorStop(0, '#cfe8f5'); blade.addColorStop(1, '#ffffff');
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(-6, -12); ctx.lineTo(0, -108); ctx.lineTo(7, -12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8fb8cc'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();

  // glider wing overhead
  if (hero.gliding) {
    ctx.fillStyle = '#ff8c42';
    ctx.beginPath();
    ctx.moveTo(-96, -196);
    ctx.quadraticCurveTo(0, -238, 104, -196);
    ctx.quadraticCurveTo(0, -212, -96, -196);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c75b12'; ctx.lineWidth = 4; ctx.stroke();
  }
  ctx.restore();
};
