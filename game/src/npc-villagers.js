// Villagers who wander the world and talk in big friendly speech bubbles.
// Walk up to one and press E to chat.
'use strict';
window.AW = window.AW || {};

AW.createVillagers = function createVillagers() {
  return [
    { name: 'Mira', home: [760, 1330], x: 760, y: 1330, color: '#e91e63', hair: '#4a2c14', phase: 0, line: 'Follow the golden route, hero!' },
    { name: 'Old Bram', home: [880, 1180], x: 880, y: 1180, color: '#5d4037', hair: '#eceff1', phase: 2, line: 'The tower glows brighter every day.' },
    { name: 'Pip', home: [1180, 1680], x: 1180, y: 1680, color: '#fb8c00', hair: '#263238', phase: 4, line: 'Press F to ride a horse. So fast!' },
    { name: 'Sailor June', home: [1700, 980], x: 1700, y: 980, color: '#1e88e5', hair: '#f9a825', phase: 1, line: 'A boat waits at the dock. Press F!' },
    { name: 'Fern', home: [1920, 1420], x: 1920, y: 1420, color: '#43a047', hair: '#1b5e20', phase: 3, line: 'Light the 4 shrines for luck.' },
    { name: 'Zara', home: [2980, 1920], x: 2980, y: 1920, color: '#8e24aa', hair: '#212121', phase: 5, line: 'The oasis water is sweet and cold.' },
    { name: 'Keeper Lio', home: [3400, 580], x: 3400, y: 580, color: '#fdd835', hair: '#ffffff', phase: 2.6, line: 'You made it. Aurelia is yours!' },
  ];
};

AW.updateVillagers = function updateVillagers(state, dt) {
  for (const npc of state.villagers) {
    npc.phase += dt * 0.55;
    npc.x = npc.home[0] + Math.sin(npc.phase) * 95;
    npc.y = npc.home[1] + Math.cos(npc.phase * 0.8) * 55;
  }
};

AW.nearestVillager = function nearestVillager(state) {
  let best = null, bestD = 1e9;
  for (const npc of state.villagers) {
    const d = Math.hypot(npc.x - state.hero.x, npc.y - state.hero.y);
    if (d < bestD) { bestD = d; best = npc; }
  }
  return { npc: best, distance: bestD };
};

AW.drawVillager = function drawVillager(ctx, npc, p, time, hero) {
  const bob = Math.abs(Math.sin(time * 5 + npc.phase * 4)) * 4;
  const y = p.y - bob;
  ctx.fillStyle = 'rgba(20,60,20,0.28)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, 30, 9, 0, 0, 6.29); ctx.fill();
  // robe body
  ctx.fillStyle = npc.color;
  ctx.beginPath();
  ctx.moveTo(p.x - 24, y);
  ctx.quadraticCurveTo(p.x - 20, y - 74, p.x, y - 80);
  ctx.quadraticCurveTo(p.x + 20, y - 74, p.x + 24, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(p.x - 21, y - 34, 42, 8);
  // head + hair
  ctx.fillStyle = '#f6c79b';
  ctx.beginPath(); ctx.arc(p.x, y - 98, 21, 0, 6.29); ctx.fill();
  ctx.fillStyle = npc.hair;
  ctx.beginPath(); ctx.arc(p.x, y - 106, 21, Math.PI, 6.29); ctx.fill();
  ctx.fillRect(p.x - 21, y - 108, 8, 26);
  ctx.fillRect(p.x + 13, y - 108, 8, 26);
  ctx.fillStyle = '#263238';
  ctx.beginPath(); ctx.arc(p.x - 7, y - 97, 2.8, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(p.x + 7, y - 97, 2.8, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#a85b2a'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(p.x, y - 90, 6.5, 0.2, 2.9); ctx.stroke();
  // name tag
  ctx.font = '800 18px system-ui, sans-serif';
  const nw = ctx.measureText(npc.name).width + 22;
  ctx.fillStyle = 'rgba(13,38,63,0.8)';
  ctx.beginPath(); ctx.roundRect(p.x - nw / 2, y - 152, nw, 28, 14); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(npc.name, p.x, y - 137);
  // speech bubble when the hero is close
  const dist = Math.hypot(npc.x - hero.x, npc.y - hero.y);
  if (dist < 330) {
    ctx.font = '700 20px system-ui, sans-serif';
    const tw = ctx.measureText(npc.line).width + 34;
    const bx = p.x - tw / 2, by = y - 212;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect(bx, by, tw, 44, 16); ctx.fill();
    ctx.strokeStyle = '#0d263f'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(p.x - 9, by + 44); ctx.lineTo(p.x + 9, by + 44); ctx.lineTo(p.x, by + 58);
    ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.fillStyle = '#0d263f';
    ctx.fillText(npc.line, p.x, by + 23);
  }
};
