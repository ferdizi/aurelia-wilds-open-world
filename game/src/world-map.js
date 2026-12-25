// Aurelia Wilds — the world itself: regions, landmarks, the golden route,
// scattered nature, shrines and collectibles. Everything is placed by hand
// or by a seeded scatter so every visit to Aurelia looks the same.
'use strict';
window.AW = window.AW || {};

AW.WORLD = { width: 3800, height: 2600 };

AW.REGIONS = [
  { id: 'meadow', name: 'Sunpetal Meadow', x: 0, y: 1300, w: 1500, h: 1300, ground: '#57c84e', dark: '#46ad3e' },
  { id: 'village', name: 'Emberbrook Village', x: 250, y: 700, w: 1100, h: 900, ground: '#7ed957', dark: '#68c248' },
  { id: 'forest', name: 'Whisperpine Forest', x: 1300, y: 900, w: 1200, h: 1300, ground: '#2fae5f', dark: '#268f4e' },
  { id: 'lake', name: 'Mirror Lake', x: 1500, y: 250, w: 1250, h: 950, ground: '#1fb6d9', dark: '#149ec2' },
  { id: 'desert', name: 'Amber Dunes', x: 2450, y: 1300, w: 1350, h: 1300, ground: '#f2c14e', dark: '#e0ab35' },
  { id: 'peaks', name: 'Aurelia Peaks', x: 2550, y: 0, w: 1250, h: 1350, ground: '#8fd0e8', dark: '#74bcd8' },
];

AW.LANDMARKS = [
  { id: 'start', name: 'Trailhead', icon: '🏕', x: 520, y: 2050, kind: 'camp' },
  { id: 'village', name: 'Emberbrook Village', icon: '🏠', x: 800, y: 1250, kind: 'village' },
  { id: 'windmill', name: 'Old Windmill', icon: '🌾', x: 1250, y: 1600, kind: 'windmill' },
  { id: 'forest', name: 'Whisperpine Forest', icon: '🌲', x: 1850, y: 1500, kind: 'forest' },
  { id: 'dock', name: 'Mirror Lake Dock', icon: '⛵', x: 1750, y: 900, kind: 'dock' },
  { id: 'lighthouse', name: 'Lake Lighthouse', icon: '🗼', x: 2550, y: 620, kind: 'lighthouse' },
  { id: 'oasis', name: 'Amber Oasis', icon: '🌴', x: 3050, y: 1850, kind: 'oasis' },
  { id: 'tower', name: 'AURELIA TOWER', icon: '✦', x: 3300, y: 420, kind: 'tower' },
];

// The golden route the player follows across the whole map.
AW.ROUTE = [
  [520, 2050], [650, 1700], [800, 1250], [1080, 1420], [1250, 1600],
  [1550, 1560], [1850, 1500], [1800, 1180], [1750, 900], [2100, 760],
  [2550, 620], [2920, 560], [3300, 420],
];

AW.SHRINES = [
  { id: 'shrine-meadow', name: 'Meadow Shrine', x: 980, y: 1980, lit: false },
  { id: 'shrine-forest', name: 'Pine Shrine', x: 2150, y: 1780, lit: false },
  { id: 'shrine-lake', name: 'Lake Shrine', x: 2280, y: 420, lit: false },
  { id: 'shrine-dune', name: 'Dune Shrine', x: 3320, y: 2200, lit: false },
];

AW.STARS = [];
(function scatterStars() {
  let seed = 1234567;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let i = 0; i < 42; i++) {
    AW.STARS.push({ x: 200 + rnd() * 3400, y: 200 + rnd() * 2200, taken: false, phase: rnd() * 6.28 });
  }
})();

AW.isWaterAt = function isWaterAt(x, y) {
  const dx = (x - 2125) / 620, dy = (y - 725) / 470;
  return dx * dx + dy * dy < 1;
};

AW.TREES = [];
AW.ROCKS = [];
AW.FLOWERS = [];
(function scatterNature() {
  let seed = 987654;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const nearRoute = (x, y) => AW.ROUTE.some(([rx, ry]) => Math.hypot(rx - x, ry - y) < 200);
  const nearLandmark = (x, y) => AW.LANDMARKS.some((lm) => Math.hypot(lm.x - x, lm.y - y) < 300);
  for (let i = 0; i < 230; i++) {
    const x = 80 + rnd() * 3640, y = 120 + rnd() * 2360;
    if (AW.isWaterAt(x, y) || nearRoute(x, y) || nearLandmark(x, y)) continue;
    const desert = x > 2450 && y > 1300;
    AW.TREES.push({ x, y, s: 0.65 + rnd() * 0.65, pine: x > 1300 && x < 2500 && y > 900, palm: desert && rnd() > 0.4, hue: rnd() });
  }
  for (let i = 0; i < 90; i++) {
    const x = 80 + rnd() * 3640, y = 120 + rnd() * 2360;
    if (!AW.isWaterAt(x, y)) AW.ROCKS.push({ x, y, s: 0.6 + rnd() * 1.1 });
  }
  for (let i = 0; i < 320; i++) {
    const x = 60 + rnd() * 3680, y = 120 + rnd() * 2360;
    if (!AW.isWaterAt(x, y)) AW.FLOWERS.push({ x, y, c: ['#ff5d8f', '#ffd93d', '#ffffff', '#c084fc', '#ff8c42'][i % 5] });
  }
})();

AW.regionAt = function regionAt(x, y) {
  let best = AW.REGIONS[0];
  for (const r of AW.REGIONS) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) best = r;
  }
  if (AW.isWaterAt(x, y)) return AW.REGIONS[3];
  return best;
};

AW.nearestLandmark = function nearestLandmark(x, y) {
  let best = null, bestD = 1e9;
  for (const lm of AW.LANDMARKS) {
    const d = Math.hypot(lm.x - x, lm.y - y);
    if (d < bestD) { bestD = d; best = lm; }
  }
  return { landmark: best, distance: bestD };
};

// World -> screen: oblique projection, y squashed so the world feels deep.
AW.project = function project(wx, wy, cam, view) {
  return {
    x: view.w / 2 + (wx - cam.x),
    y: view.h / 2 + 60 + (wy - cam.y) * 0.74,
  };
};

AW.drawGroundRegions = function drawGroundRegions(ctx, cam, view, time) {
  // base meadow wash
  ctx.fillStyle = '#57c84e';
  ctx.fillRect(0, 0, view.w, view.h);
  for (const r of AW.REGIONS) {
    if (r.id === 'lake') continue;
    const a = AW.project(r.x, r.y, cam, view);
    const b = AW.project(r.x + r.w, r.y + r.h, cam, view);
    if (b.x < -80 || a.x > view.w + 80 || b.y < -80 || a.y > view.h + 80) continue;
    ctx.fillStyle = r.ground;
    ctx.beginPath();
    ctx.roundRect(a.x, a.y, b.x - a.x, b.y - a.y, 90);
    ctx.fill();
    // soft mowing stripes for texture
    ctx.save();
    ctx.clip();
    ctx.fillStyle = r.dark;
    ctx.globalAlpha = 0.35;
    for (let sx = Math.floor(a.x / 140) * 140; sx < b.x; sx += 280) ctx.fillRect(sx, a.y, 140, b.y - a.y);
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  AW.drawMirrorLake(ctx, cam, view, time);
};

AW.drawMirrorLake = function drawMirrorLake(ctx, cam, view, time) {
  const c = AW.project(2125, 725, cam, view);
  const rx = 620, ry = 470 * 0.74;
  if (c.x + rx < 0 || c.x - rx > view.w || c.y + ry < 0 || c.y - ry > view.h) return;
  const grad = ctx.createRadialGradient(c.x, c.y - 60, 60, c.x, c.y, rx);
  grad.addColorStop(0, '#4fe3ff');
  grad.addColorStop(0.65, '#1fb6d9');
  grad.addColorStop(1, '#0e8fc4');
  ctx.fillStyle = '#f7e3a1'; // sandy shore ring
  ctx.beginPath(); ctx.ellipse(c.x, c.y, rx + 26, ry + 20, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.ellipse(c.x, c.y, rx, ry, 0, 0, 6.29); ctx.fill();
  // animated sparkle waves
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const ang = i * 2.39996, rad = 0.25 + (i % 7) * 0.11;
    const wx = c.x + Math.cos(ang) * rx * rad + Math.sin(time * 1.4 + i) * 14;
    const wy = c.y + Math.sin(ang) * ry * rad;
    ctx.beginPath();
    ctx.moveTo(wx - 22, wy);
    ctx.quadraticCurveTo(wx, wy - 7, wx + 22, wy);
    ctx.stroke();
  }
};

AW.drawGoldenRoute = function drawGoldenRoute(ctx, cam, view, time) {
  const pts = AW.ROUTE.map(([x, y]) => AW.project(x, y, cam, view));
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
  };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(120,72,0,0.35)'; ctx.lineWidth = 34; trace(); ctx.stroke();
  ctx.strokeStyle = '#f7d774'; ctx.lineWidth = 26; trace(); ctx.stroke();
  ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 15; trace(); ctx.stroke();
  // marching golden chevrons point the way
  ctx.save();
  ctx.strokeStyle = '#e8930c'; ctx.lineWidth = 6;
  ctx.setLineDash([4, 46]); ctx.lineDashOffset = -time * 90;
  trace(); ctx.stroke();
  ctx.restore();
};

AW.drawFlowersAndStars = function drawFlowersAndStars(ctx, cam, view, time) {
  for (const f of AW.FLOWERS) {
    const p = AW.project(f.x, f.y, cam, view);
    if (p.x < -20 || p.x > view.w + 20 || p.y < -20 || p.y > view.h + 20) continue;
    ctx.fillStyle = f.c;
    for (let k = 0; k < 5; k++) {
      const a = k * 1.2566;
      ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * 5, p.y + Math.sin(a) * 4, 4.5, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = '#ffdf3d';
    ctx.beginPath(); ctx.arc(p.x, p.y, 3.4, 0, 6.29); ctx.fill();
  }
  for (const s of AW.STARS) {
    if (s.taken) continue;
    const p = AW.project(s.x, s.y, cam, view);
    if (p.x < -40 || p.x > view.w + 40 || p.y < -40 || p.y > view.h + 40) continue;
    const bob = Math.sin(time * 2.6 + s.phase) * 6;
    AW.drawStarShape(ctx, p.x, p.y - 26 + bob, 17, '#ffd93d', '#e8930c');
  }
};

AW.drawStarShape = function drawStarShape(ctx, x, y, r, fill, stroke) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.stroke();
};
