// Minimap (top-right, always on), the full-screen world map (M), and the
// compass strip that points at the active quest.
'use strict';
window.AW = window.AW || {};

AW.drawWorldMapInto = function drawWorldMapInto(ctx, x, y, w, h, state, detailed) {
  const sx = (wx) => x + (wx / AW.WORLD.width) * w;
  const sy = (wy) => y + (wy / AW.WORLD.height) * h;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, detailed ? 24 : 16); ctx.clip();
  ctx.fillStyle = '#57c84e'; ctx.fillRect(x, y, w, h);
  const regionColors = { meadow: '#57c84e', village: '#7ed957', forest: '#2fae5f', lake: '#1fb6d9', desert: '#f2c14e', peaks: '#8fd0e8' };
  for (const r of AW.REGIONS) {
    if (r.id === 'lake') continue;
    ctx.fillStyle = regionColors[r.id];
    ctx.beginPath();
    ctx.roundRect(sx(r.x), sy(r.y), (r.w / AW.WORLD.width) * w, (r.h / AW.WORLD.height) * h, 18);
    ctx.fill();
  }
  // lake ellipse
  ctx.fillStyle = '#1fb6d9';
  ctx.beginPath();
  ctx.ellipse(sx(2125), sy(725), (620 / AW.WORLD.width) * w, (470 / AW.WORLD.height) * h, 0, 0, 6.29);
  ctx.fill();
  // golden route
  ctx.strokeStyle = '#e8930c'; ctx.lineWidth = detailed ? 7 : 4.5;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  AW.ROUTE.forEach(([rx, ry], i) => { if (i === 0) ctx.moveTo(sx(rx), sy(ry)); else ctx.lineTo(sx(rx), sy(ry)); });
  ctx.stroke();
  ctx.strokeStyle = '#ffe082'; ctx.lineWidth = detailed ? 3.5 : 2.2;
  ctx.stroke();
  // shrines
  for (const s of AW.SHRINES) {
    AW.drawStarShape(ctx, sx(s.x), sy(s.y), detailed ? 11 : 7, s.lit ? '#ffd93d' : '#eceff1', '#78909c');
  }
  // landmarks
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const lm of AW.LANDMARKS) {
    ctx.fillStyle = lm.kind === 'tower' ? '#ffd93d' : '#ffffff';
    ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), detailed ? 13 : 8, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#0d263f'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.font = (detailed ? '17px' : '11px') + ' system-ui, sans-serif';
    ctx.fillText(lm.icon, sx(lm.x), sy(lm.y) + 1);
    if (detailed) {
      ctx.font = '800 19px system-ui, sans-serif';
      ctx.fillStyle = '#0d263f';
      ctx.fillText(lm.name, sx(lm.x), sy(lm.y) - 26);
    }
  }
  // quest target pulsing ring
  const q = AW.activeQuest(state.quests);
  if (q) {
    const pulse = 1 + Math.sin(state.time * 4) * 0.25;
    ctx.strokeStyle = '#ff4081'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(sx(q.target[0]), sy(q.target[1]), (detailed ? 26 : 16) * pulse, 0, 6.29); ctx.stroke();
  }
  // hero marker: red arrow with white ring
  const hx = sx(state.hero.x), hy = sy(state.hero.y);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(hx, hy, detailed ? 15 : 10, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#e53935';
  ctx.beginPath();
  ctx.moveTo(hx, hy - (detailed ? 13 : 9));
  ctx.lineTo(hx + (detailed ? 9 : 6), hy + (detailed ? 9 : 6));
  ctx.lineTo(hx - (detailed ? 9 : 6), hy + (detailed ? 9 : 6));
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, detailed ? 24 : 16); ctx.stroke();
};

AW.drawMinimap = function drawMinimap(ctx, state, view) {
  const w = 272, h = 186, x = view.w - w - 22, y = 86;
  ctx.fillStyle = 'rgba(13,38,63,0.86)';
  ctx.beginPath(); ctx.roundRect(x - 10, y - 44, w + 20, h + 58, 20); ctx.fill();
  ctx.strokeStyle = '#ffd93d'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffd93d';
  ctx.font = '900 23px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('🗺 MAP', x, y - 22);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('M = big map', x + w, y - 22);
  AW.drawWorldMapInto(ctx, x, y, w, h, state, false);
};

AW.drawFullMapOverlay = function drawFullMapOverlay(ctx, state, view) {
  ctx.fillStyle = 'rgba(6,24,42,0.94)';
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.fillStyle = '#ffd93d';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🗺  MAP OF AURELIA WILDS', view.w / 2, 52);
  const w = 1020, h = 620, x = view.w / 2 - w / 2, y = 92;
  AW.drawWorldMapInto(ctx, x, y, w, h, state, true);
  // region names on the big map
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(13,38,63,0.75)';
  const labels = [
    ['Sunpetal Meadow', 700, 2320],
    ['Mirror Lake', 2050, 1010], ['Amber Dunes', 3050, 1450], ['Aurelia Peaks', 3000, 1150],
  ];
  for (const [name, wx, wy] of labels) {
    ctx.fillText(name, x + (wx / AW.WORLD.width) * w, y + (wy / AW.WORLD.height) * h);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('Golden route = your journey  ·  Pink ring = quest  ·  Red arrow = you  ·  Press M to close', view.w / 2, y + h + 42);
};

AW.drawCompassStrip = function drawCompassStrip(ctx, state, view) {
  const w = 460, x = view.w / 2 - w / 2, y = 18;
  ctx.fillStyle = 'rgba(13,38,63,0.82)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 46, 23); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const dirs = [['W', 0.12], ['NW', 0.3], ['N', 0.5], ['NE', 0.7], ['E', 0.88]];
  for (const [label, frac] of dirs) {
    ctx.fillStyle = label === 'N' ? '#ffd93d' : '#ffffff';
    ctx.fillText(label, x + w * frac, y + 24);
  }
  // quest diamond slides along the strip by bearing
  const q = AW.activeQuest(state.quests);
  if (q) {
    const ang = Math.atan2(q.target[0] - state.hero.x, -(q.target[1] - state.hero.y));
    const frac = 0.5 + (ang / Math.PI) * 0.46;
    const qx = x + w * Math.max(0.04, Math.min(0.96, frac));
    ctx.fillStyle = '#ff4081';
    ctx.beginPath();
    ctx.moveTo(qx, y + 8); ctx.lineTo(qx + 11, y + 23); ctx.lineTo(qx, y + 38); ctx.lineTo(qx - 11, y + 23);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }
};
