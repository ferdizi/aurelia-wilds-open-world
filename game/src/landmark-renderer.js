// Landmark art: the giant glowing Aurelia Tower, village houses, windmill,
// lighthouse, trees, shrines and big readable name labels.
'use strict';
window.AW = window.AW || {};

AW.drawTreeBillboard = function drawTreeBillboard(ctx, p, tree, time) {
  const s = tree.s;
  ctx.fillStyle = 'rgba(20,60,20,0.25)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, 30 * s, 9 * s, 0, 0, 6.29); ctx.fill();
  if (tree.palm) {
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 9 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x + 14 * s, p.y - 55 * s, p.x + 26 * s, p.y - 96 * s); ctx.stroke();
    ctx.strokeStyle = '#1f9d55'; ctx.lineWidth = 7 * s;
    for (let i = 0; i < 6; i++) {
      const a = -0.4 - i * 0.52 + Math.sin(time * 1.6 + tree.x) * 0.04;
      ctx.beginPath();
      ctx.moveTo(p.x + 26 * s, p.y - 96 * s);
      ctx.quadraticCurveTo(p.x + 26 * s + Math.cos(a) * 42 * s, p.y - 96 * s + Math.sin(a) * 30 * s - 16 * s,
        p.x + 26 * s + Math.cos(a) * 66 * s, p.y - 96 * s + Math.sin(a) * 44 * s + 18 * s);
      ctx.stroke();
    }
    return;
  }
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(p.x - 6 * s, p.y - 44 * s, 12 * s, 44 * s);
  if (tree.pine) {
    const greens = ['#14663c', '#1a7f4a', '#22a35c'];
    for (let i = 0; i < 3; i++) {
      const w = (58 - i * 13) * s, top = p.y - (62 + i * 40) * s;
      ctx.fillStyle = greens[i];
      ctx.beginPath();
      ctx.moveTo(p.x - w / 2, top + 52 * s);
      ctx.lineTo(p.x, top);
      ctx.lineTo(p.x + w / 2, top + 52 * s);
      ctx.closePath(); ctx.fill();
    }
    return;
  }
  const sway = Math.sin(time * 1.3 + tree.x * 0.01) * 3;
  const greens = tree.hue > 0.82 ? ['#ff8c42', '#ffa726', '#ffb74d'] : ['#1f9d55', '#27c46b', '#3ddc84'];
  ctx.fillStyle = greens[0];
  ctx.beginPath(); ctx.arc(p.x - 26 * s + sway, p.y - 72 * s, 34 * s, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(p.x + 26 * s + sway, p.y - 72 * s, 34 * s, 0, 6.29); ctx.fill();
  ctx.fillStyle = greens[1];
  ctx.beginPath(); ctx.arc(p.x + sway, p.y - 104 * s, 42 * s, 0, 6.29); ctx.fill();
  ctx.fillStyle = greens[2];
  ctx.beginPath(); ctx.arc(p.x - 14 * s + sway, p.y - 118 * s, 24 * s, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ff5d8f';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(p.x + Math.sin(tree.x + i * 2.4) * 30 * s + sway, p.y - (78 + i * 13) * s, 4.5 * s, 0, 6.29);
    ctx.fill();
  }
};

AW.drawRockBillboard = function drawRockBillboard(ctx, p, rock) {
  const s = rock.s;
  ctx.fillStyle = '#90a4ae';
  ctx.beginPath();
  ctx.moveTo(p.x - 30 * s, p.y);
  ctx.lineTo(p.x - 14 * s, p.y - 30 * s);
  ctx.lineTo(p.x + 12 * s, p.y - 38 * s);
  ctx.lineTo(p.x + 32 * s, p.y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b0bec5';
  ctx.beginPath();
  ctx.moveTo(p.x - 14 * s, p.y - 30 * s);
  ctx.lineTo(p.x + 12 * s, p.y - 38 * s);
  ctx.lineTo(p.x + 8 * s, p.y - 8 * s);
  ctx.lineTo(p.x - 12 * s, p.y - 6 * s);
  ctx.closePath(); ctx.fill();
};

AW.drawHouseBillboard = function drawHouseBillboard(ctx, p, s, wall, roof) {
  ctx.fillStyle = 'rgba(20,60,20,0.25)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, 74 * s, 14 * s, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = wall;
  ctx.fillRect(p.x - 58 * s, p.y - 92 * s, 116 * s, 92 * s);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(p.x - 72 * s, p.y - 88 * s);
  ctx.lineTo(p.x, p.y - 152 * s);
  ctx.lineTo(p.x + 72 * s, p.y - 88 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b3f22';
  ctx.beginPath(); ctx.roundRect(p.x - 16 * s, p.y - 58 * s, 32 * s, 58 * s, 14 * s); ctx.fill();
  ctx.fillStyle = '#ffe082';
  ctx.fillRect(p.x - 46 * s, p.y - 74 * s, 24 * s, 24 * s);
  ctx.fillRect(p.x + 24 * s, p.y - 74 * s, 24 * s, 24 * s);
  ctx.strokeStyle = '#6b3f22'; ctx.lineWidth = 3 * s;
  ctx.strokeRect(p.x - 46 * s, p.y - 74 * s, 24 * s, 24 * s);
  ctx.strokeRect(p.x + 24 * s, p.y - 74 * s, 24 * s, 24 * s);
};

AW.drawAureliaTower = function drawAureliaTower(ctx, p, time, scale) {
  const s = scale || 1;
  const glow = 0.65 + Math.sin(time * 2.2) * 0.2;
  const halo = ctx.createRadialGradient(p.x, p.y - 330 * s, 10, p.x, p.y - 330 * s, 260 * s);
  halo.addColorStop(0, 'rgba(255,225,120,' + (0.75 * glow) + ')');
  halo.addColorStop(1, 'rgba(255,225,120,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(p.x, p.y - 330 * s, 260 * s, 0, 6.29); ctx.fill();
  // light beam into the sky
  ctx.fillStyle = 'rgba(255,240,170,0.35)';
  ctx.beginPath();
  ctx.moveTo(p.x - 14 * s, p.y - 360 * s);
  ctx.lineTo(p.x + 14 * s, p.y - 360 * s);
  ctx.lineTo(p.x + 90 * s, p.y - 900 * s);
  ctx.lineTo(p.x - 90 * s, p.y - 900 * s);
  ctx.closePath(); ctx.fill();
  // stone shaft, tapering
  const shaft = ctx.createLinearGradient(p.x - 70 * s, 0, p.x + 70 * s, 0);
  shaft.addColorStop(0, '#cfd8dc'); shaft.addColorStop(0.5, '#ffffff'); shaft.addColorStop(1, '#90a4ae');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(p.x - 78 * s, p.y);
  ctx.lineTo(p.x - 34 * s, p.y - 320 * s);
  ctx.lineTo(p.x + 34 * s, p.y - 320 * s);
  ctx.lineTo(p.x + 78 * s, p.y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 4 * s; ctx.stroke();
  ctx.strokeStyle = 'rgba(84,110,122,0.5)'; ctx.lineWidth = 3 * s;
  for (let i = 1; i < 6; i++) {
    const yy = p.y - i * 52 * s, half = (78 - i * 7.4) * s;
    ctx.beginPath(); ctx.moveTo(p.x - half, yy); ctx.lineTo(p.x + half, yy); ctx.stroke();
  }
  // golden rings + glowing windows
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(p.x - 46 * s, p.y - 330 * s, 92 * s, 16 * s);
  ctx.fillRect(p.x - 60 * s, p.y - 190 * s, 120 * s, 12 * s);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#ffe082';
    ctx.beginPath();
    ctx.roundRect(p.x - 11 * s, p.y - (110 + i * 58) * s, 22 * s, 34 * s, 10 * s);
    ctx.fill();
  }
  // crystal crown
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - 452 * s);
  ctx.lineTo(p.x + 34 * s, p.y - 356 * s);
  ctx.lineTo(p.x, p.y - 322 * s);
  ctx.lineTo(p.x - 34 * s, p.y - 356 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - 452 * s);
  ctx.lineTo(p.x + 16 * s, p.y - 356 * s);
  ctx.lineTo(p.x, p.y - 330 * s);
  ctx.closePath(); ctx.fill();
  AW.drawStarShape(ctx, p.x, p.y - 392 * s, 17 * s, '#ffffff', '#e8930c');
};

AW.drawLandmarkBuilding = function drawLandmarkBuilding(ctx, lm, p, time) {
  if (lm.kind === 'tower') { AW.drawAureliaTower(ctx, p, time, 0.52); return; }
  if (lm.kind === 'village') {
    AW.drawHouseBillboard(ctx, { x: p.x - 150, y: p.y + 30 }, 1.05, '#fff3e0', '#e64a19');
    AW.drawHouseBillboard(ctx, { x: p.x + 10, y: p.y - 26 }, 1.25, '#fce4ec', '#ad1457');
    AW.drawHouseBillboard(ctx, { x: p.x + 170, y: p.y + 36 }, 0.95, '#e3f2fd', '#1565c0');
    return;
  }
  if (lm.kind === 'windmill') {
    ctx.fillStyle = '#d7ccc8';
    ctx.beginPath();
    ctx.moveTo(p.x - 44, p.y); ctx.lineTo(p.x - 24, p.y - 190);
    ctx.lineTo(p.x + 24, p.y - 190); ctx.lineTo(p.x + 44, p.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8d6e63';
    ctx.beginPath(); ctx.moveTo(p.x - 36, p.y - 186); ctx.lineTo(p.x, p.y - 232); ctx.lineTo(p.x + 36, p.y - 186); ctx.closePath(); ctx.fill();
    ctx.save();
    ctx.translate(p.x, p.y - 196);
    ctx.rotate(time * 0.7);
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(16, -104); ctx.lineTo(42, -104); ctx.lineTo(12, 0);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#bcaaa4'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#6b3f22';
    ctx.beginPath(); ctx.arc(p.x, p.y - 196, 10, 0, 6.29); ctx.fill();
    return;
  }
  if (lm.kind === 'lighthouse') {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff' : '#e53935';
      const wTop = 30 - i * 2.6, wBot = 33 - i * 2.6, yTop = p.y - (i + 1) * 46;
      ctx.beginPath();
      ctx.moveTo(p.x - wBot, yTop + 46); ctx.lineTo(p.x - wTop, yTop);
      ctx.lineTo(p.x + wTop, yTop); ctx.lineTo(p.x + wBot, yTop + 46);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#37474f'; ctx.fillRect(p.x - 24, p.y - 262, 48, 34);
    ctx.fillStyle = '#ffe082'; ctx.fillRect(p.x - 15, p.y - 256, 30, 22);
    ctx.fillStyle = '#e53935';
    ctx.beginPath(); ctx.moveTo(p.x - 30, p.y - 260); ctx.lineTo(p.x, p.y - 296); ctx.lineTo(p.x + 30, p.y - 260); ctx.closePath(); ctx.fill();
    ctx.save();
    ctx.globalAlpha = 0.28 + Math.sin(time * 1.8) * 0.1;
    ctx.fillStyle = '#fff59d';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 245);
    ctx.lineTo(p.x + Math.cos(time * 0.9) * 340, p.y - 245 + Math.sin(time * 0.9) * 90 - 46);
    ctx.lineTo(p.x + Math.cos(time * 0.9) * 340, p.y - 245 + Math.sin(time * 0.9) * 90 + 46);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    return;
  }
  if (lm.kind === 'camp') {
    ctx.fillStyle = '#ff8c42';
    ctx.beginPath();
    ctx.moveTo(p.x - 78, p.y); ctx.lineTo(p.x, p.y - 104); ctx.lineTo(p.x + 78, p.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d3413';
    ctx.beginPath();
    ctx.moveTo(p.x - 26, p.y); ctx.lineTo(p.x, p.y - 62); ctx.lineTo(p.x + 26, p.y);
    ctx.closePath(); ctx.fill();
    // campfire
    ctx.fillStyle = '#6b3f22'; ctx.fillRect(p.x + 92, p.y - 8, 44, 9);
    const fl = 1 + Math.sin(time * 9) * 0.16;
    ctx.fillStyle = '#ff7043';
    ctx.beginPath(); ctx.ellipse(p.x + 114, p.y - 26 * fl, 17, 27 * fl, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffd93d';
    ctx.beginPath(); ctx.ellipse(p.x + 114, p.y - 18 * fl, 9, 16 * fl, 0, 0, 6.29); ctx.fill();
    return;
  }
  if (lm.kind === 'dock') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(p.x - 130, p.y - 16, 260, 22);
    ctx.fillStyle = '#a9713a';
    for (let i = 0; i < 8; i++) ctx.fillRect(p.x - 124 + i * 32, p.y - 16, 26, 22);
    ctx.fillStyle = '#6b3f22';
    ctx.fillRect(p.x - 112, p.y + 4, 12, 34); ctx.fillRect(p.x + 100, p.y + 4, 12, 34);
    return;
  }
  if (lm.kind === 'oasis') {
    ctx.fillStyle = '#29b6f6';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 130, 44, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#81d4fa';
    ctx.beginPath(); ctx.ellipse(p.x - 20, p.y - 8, 82, 26, 0, 0, 6.29); ctx.fill();
    AW.drawTreeBillboard(ctx, { x: p.x - 130, y: p.y + 6 }, { s: 1.25, palm: true, x: lm.x }, time);
    AW.drawTreeBillboard(ctx, { x: p.x + 140, y: p.y + 10 }, { s: 1.05, palm: true, x: lm.x + 9 }, time);
    return;
  }
  if (lm.kind === 'forest') {
    AW.drawTreeBillboard(ctx, { x: p.x - 90, y: p.y + 16 }, { s: 1.7, pine: true, x: lm.x }, time);
    AW.drawTreeBillboard(ctx, { x: p.x + 20, y: p.y - 8 }, { s: 2.0, pine: true, x: lm.x + 3 }, time);
    AW.drawTreeBillboard(ctx, { x: p.x + 120, y: p.y + 20 }, { s: 1.5, pine: true, x: lm.x + 6 }, time);
  }
};

AW.drawShrine = function drawShrine(ctx, shrine, p, time) {
  ctx.fillStyle = '#78909c';
  ctx.fillRect(p.x - 34, p.y - 12, 68, 12);
  ctx.fillStyle = '#90a4ae';
  ctx.fillRect(p.x - 26, p.y - 66, 13, 56);
  ctx.fillRect(p.x + 13, p.y - 66, 13, 56);
  ctx.fillRect(p.x - 36, p.y - 82, 72, 15);
  const lit = shrine.lit;
  const pulse = 0.7 + Math.sin(time * 3.4) * 0.3;
  if (lit) {
    const halo = ctx.createRadialGradient(p.x, p.y - 42, 4, p.x, p.y - 42, 74);
    halo.addColorStop(0, 'rgba(255,217,61,' + 0.8 * pulse + ')');
    halo.addColorStop(1, 'rgba(255,217,61,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(p.x, p.y - 42, 74, 0, 6.29); ctx.fill();
  }
  AW.drawStarShape(ctx, p.x, p.y - 42, lit ? 21 : 15, lit ? '#ffd93d' : '#cfd8dc', lit ? '#e8930c' : '#78909c');
};

AW.drawLandmarkLabel = function drawLandmarkLabel(ctx, lm, p, hero) {
  const dist = Math.round(Math.hypot(lm.x - hero.x, lm.y - hero.y) / 10);
  const label = lm.icon + ' ' + lm.name + '  ·  ' + dist + 'm';
  ctx.font = '800 25px system-ui, sans-serif';
  const w = ctx.measureText(label).width + 34;
  const lift = lm.kind === 'tower' ? 310 : lm.kind === 'lighthouse' ? 330 : 215;
  const x = Math.max(14, Math.min(1280 - w - 14, p.x - w / 2)), y = p.y - lift;
  if (y < 66) return;
  if (x < 450 && y < 380) return; // keep clear of the quest panel
  if (x + w > 950 && y < 300) return; // keep clear of the minimap
  ctx.fillStyle = 'rgba(16,42,67,0.82)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 42, 21); ctx.fill();
  ctx.strokeStyle = lm.kind === 'tower' ? '#ffd93d' : 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 22);
  // little pointer triangle
  ctx.fillStyle = 'rgba(16,42,67,0.82)';
  ctx.beginPath();
  ctx.moveTo(p.x - 10, y + 42); ctx.lineTo(p.x + 10, y + 42); ctx.lineTo(p.x, y + 56);
  ctx.closePath(); ctx.fill();
};
