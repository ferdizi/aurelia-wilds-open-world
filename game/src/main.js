// Aurelia Wilds — Open World Explorer. Main loop, input, HUD and the
// screenshot poses (?shot=1..4) that frame real gameplay moments.
'use strict';
window.AW = window.AW || {};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const view = { w: 1280, h: 800 };

const state = {
  hero: AW.createHero(),
  quests: AW.createQuests(),
  villagers: AW.createVillagers(),
  weather: AW.createWeather(),
  cam: { x: 520, y: 2050 },
  keys: { left: false, right: false, up: false, down: false, shift: false, jump: false },
  time: 0,
  toast: null,
  confetti: [],
  mapOpen: false,
  regionName: '',
  regionBannerUntil: 0,
  won: false,
  shotMode: 0,
};

function poseForScreenshot(shot) {
  state.shotMode = shot;
  state.weather.dayPhase = 0.42; // bright late morning
  state.weather.raining = false;
  if (shot === 1) {
    // Cover: hero on the golden route, village ahead, tower on horizon.
    state.hero.x = 640; state.hero.y = 1620; state.hero.facing = 1;
    state.hero.mode = 'horse';
    state.toast = { text: '✦ Follow the golden route to AURELIA TOWER!', until: 1e9 };
  } else if (shot === 2) {
    state.hero.x = 1620; state.hero.y = 1520; state.hero.facing = 1;
    state.quests[0].done = true;
    state.mapOpen = true;
  } else if (shot === 3) {
    // Sailing Mirror Lake toward the lighthouse.
    state.hero.x = 2125; state.hero.y = 800; state.hero.facing = 1;
    state.hero.mode = 'boat';
    state.quests[0].done = true;
    state.toast = { text: '⛵ Sailing Mirror Lake — lighthouse ahead!', until: 1e9 };
  } else if (shot === 4) {
    // Arrival at the tower, quests complete, confetti in the air.
    state.hero.x = 3120; state.hero.y = 600; state.hero.facing = 1;
    state.quests.forEach((q) => { q.done = true; });
    state.won = true;
    state.toast = { text: '🏆 YOU REACHED AURELIA TOWER — WORLD EXPLORED!', until: 1e9 };
    AW.spawnConfetti(state, state.hero.x, state.hero.y - 180);
    AW.spawnConfetti(state, state.hero.x + 160, state.hero.y - 260);
  }
  state.cam.x = state.hero.x;
  state.cam.y = state.hero.y;
  state.regionName = AW.regionAt(state.hero.x, state.hero.y).name;
}

const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) poseForScreenshot(parseInt(shotParam, 10) || 1);
else {
  state.toast = { text: '✦ Follow the golden route to AURELIA TOWER!', until: 6 };
  state.regionName = AW.regionAt(state.hero.x, state.hero.y).name;
  state.regionBannerUntil = 4;
}

// ---------- input ----------
const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ShiftLeft: 'shift', ShiftRight: 'shift', Space: 'jump',
};
window.addEventListener('keydown', (e) => {
  AW.ensureAudio();
  if (KEYMAP[e.code]) { state.keys[KEYMAP[e.code]] = true; e.preventDefault(); }
  if (e.repeat) return;
  if (e.code === 'KeyM') { state.mapOpen = !state.mapOpen; AW.playTone(660, 0.1, 'triangle', 0.07); }
  if (e.code === 'KeyF') AW.toggleMountOrBoat(state);
  if (e.code === 'KeyE') interactWithWorld();
  if (e.code === 'KeyN') { AW.audioMuted = !AW.audioMuted; state.toast = { text: AW.audioMuted ? '🔇 Sound off' : '🔊 Sound on', until: state.time + 1.6 }; }
});
window.addEventListener('keyup', (e) => {
  if (KEYMAP[e.code]) state.keys[KEYMAP[e.code]] = false;
});
canvas.addEventListener('pointerdown', () => AW.ensureAudio());

function interactWithWorld() {
  const hero = state.hero;
  for (const shrine of AW.SHRINES) {
    if (!shrine.lit && Math.hypot(shrine.x - hero.x, shrine.y - hero.y) < 170) {
      shrine.lit = true;
      hero.health = 100; hero.stamina = 100;
      const lit = AW.SHRINES.filter((s) => s.lit).length;
      state.toast = { text: '✦ ' + shrine.name + ' lit! Shrines ' + lit + ' / 4 — healed!', until: state.time + 3.6 };
      AW.spawnConfetti(state, shrine.x, shrine.y - 90);
      AW.playShrineChord();
      return;
    }
  }
  const near = AW.nearestVillager(state);
  if (near.distance < 300) {
    state.toast = { text: near.npc.name + ': "' + near.npc.line + '"', until: state.time + 3.6 };
    AW.playTone(740, 0.12, 'sine', 0.07);
    return;
  }
  const lm = AW.nearestLandmark(hero.x, hero.y);
  state.toast = { text: lm.landmark.icon + ' ' + lm.landmark.name + ' is ' + Math.round(lm.distance / 10) + 'm away', until: state.time + 2.6 };
}

// ---------- pickups ----------
function collectNearbyStars() {
  for (const star of AW.STARS) {
    if (star.taken) continue;
    if (Math.hypot(star.x - state.hero.x, star.y - state.hero.y) < 86) {
      star.taken = true;
      state.hero.stars++;
      AW.playPickupChime(state.hero.stars);
      if (state.hero.stars % 10 === 0) {
        state.toast = { text: '★ ' + state.hero.stars + ' star shards collected!', until: state.time + 2.8 };
      }
    }
  }
}

// ---------- HUD ----------
function drawHudBars() {
  const x = 22, y = 18;
  ctx.fillStyle = 'rgba(13,38,63,0.86)';
  ctx.beginPath(); ctx.roundRect(x, y, 360, 60, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.5; ctx.stroke();
  // portrait medallion
  ctx.fillStyle = '#0e9aa7';
  ctx.beginPath(); ctx.arc(x + 34, y + 30, 24, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#f6c79b';
  ctx.beginPath(); ctx.arc(x + 34, y + 27, 15, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#6b3f22';
  ctx.beginPath(); ctx.arc(x + 34, y + 21, 15, Math.PI, 6.29); ctx.fill();
  AW.drawStarShape(ctx, x + 34, y + 12, 7, '#ffd93d', '#c47f02');
  const bar = (by, frac, color, label) => {
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.roundRect(x + 68, by, 196, 17, 8); ctx.fill();
    ctx.fillStyle = color;
    if (frac > 0.02) { ctx.beginPath(); ctx.roundRect(x + 68, by, 196 * frac, 17, 8); ctx.fill(); }
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 76, by + 9);
  };
  bar(y + 9, state.hero.health / 100, '#ff4d6d', '♥ HP');
  bar(y + 34, state.hero.stamina / 100, '#3ddc84', '⚡ STAMINA');
  AW.drawStarShape(ctx, x + 292, y + 30, 15, '#ffd93d', '#e8930c');
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText(String(state.hero.stars), x + 314, y + 31);
}

function drawControlsBar() {
  const modeLabel = { foot: '🚶 On foot', horse: '🐴 Horse', boat: '⛵ Boat' }[state.hero.mode];
  const text = modeLabel + '   ·   WASD / Arrows move   ·   Shift sprint   ·   Space jump + glide   ·   F horse/boat   ·   E interact   ·   M map';
  ctx.font = '800 20px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 44;
  const x = view.w / 2 - w / 2, y = view.h - 58;
  ctx.fillStyle = 'rgba(13,38,63,0.86)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 42, 21); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, view.w / 2, y + 22);
}

function drawRegionBanner() {
  if (state.time > state.regionBannerUntil || state.mapOpen) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, (state.regionBannerUntil - state.time) / 0.7);
  ctx.font = '900 46px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(13,38,63,0.85)';
  ctx.strokeText('✦ ' + state.regionName + ' ✦', view.w / 2, 118);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('✦ ' + state.regionName + ' ✦', view.w / 2, 118);
  ctx.restore();
}

function drawQuestArrow() {
  const q = AW.activeQuest(state.quests);
  if (!q || state.mapOpen) return;
  const dx = q.target[0] - state.hero.x, dy = q.target[1] - state.hero.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 520) return; // target is on screen already
  const ang = Math.atan2(dy * 0.74, dx);
  const ax = view.w / 2 + Math.cos(ang) * 250;
  const ay = view.h / 2 + Math.sin(ang) * 215;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(ang);
  ctx.fillStyle = '#ff4081';
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30, 0); ctx.lineTo(-16, -19); ctx.lineTo(-6, 0); ctx.lineTo(-16, 19);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(13,38,63,0.85)';
  const label = Math.round(dist / 10) + 'm';
  ctx.strokeText(label, ax, ay + 36);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, ax, ay + 36);
}

// ---------- render ----------
function render() {
  const cam = state.cam;
  AW.drawSkyAndHorizon(ctx, state, view);
  // ground starts below the horizon band; region wash covers the rest
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 268, view.w, view.h - 268); ctx.clip();
  AW.drawGroundRegions(ctx, cam, view, state.time);
  AW.drawGoldenRoute(ctx, cam, view, state.time);
  AW.drawFlowersAndStars(ctx, cam, view, state.time);
  ctx.restore(); // tall billboards (hero, tower, sails) may rise into the sky
  ctx.save();

  // depth-sorted billboards: trees, rocks, buildings, shrines, NPCs, hero
  const drawables = [];
  for (const tree of AW.TREES) {
    const p = AW.project(tree.x, tree.y, cam, view);
    if (p.x > -140 && p.x < view.w + 140 && p.y > 120 && p.y < view.h + 80) {
      drawables.push({ y: tree.y, draw: () => AW.drawTreeBillboard(ctx, p, tree, state.time) });
    }
  }
  for (const rock of AW.ROCKS) {
    const p = AW.project(rock.x, rock.y, cam, view);
    if (p.x > -90 && p.x < view.w + 90 && p.y > 200 && p.y < view.h + 60) {
      drawables.push({ y: rock.y, draw: () => AW.drawRockBillboard(ctx, p, rock) });
    }
  }
  for (const lm of AW.LANDMARKS) {
    const p = AW.project(lm.x, lm.y, cam, view);
    if (p.x > -420 && p.x < view.w + 420 && p.y > -260 && p.y < view.h + 120) {
      drawables.push({ y: lm.y - 4, draw: () => AW.drawLandmarkBuilding(ctx, lm, p, state.time) });
      if (Math.hypot(lm.x - state.hero.x, lm.y - state.hero.y) < 1500) {
        drawables.push({ y: lm.y + 4000, draw: () => AW.drawLandmarkLabel(ctx, lm, p, state.hero) });
      }
    }
  }
  for (const shrine of AW.SHRINES) {
    const p = AW.project(shrine.x, shrine.y, cam, view);
    if (p.x > -120 && p.x < view.w + 120 && p.y > 160 && p.y < view.h + 60) {
      drawables.push({ y: shrine.y, draw: () => AW.drawShrine(ctx, shrine, p, state.time) });
    }
  }
  for (const npc of state.villagers) {
    const p = AW.project(npc.x, npc.y, cam, view);
    if (p.x > -220 && p.x < view.w + 220 && p.y > 140 && p.y < view.h + 60) {
      drawables.push({ y: npc.y, draw: () => AW.drawVillager(ctx, npc, p, state.time, state.hero) });
    }
  }
  const heroP = AW.project(state.hero.x, state.hero.y, cam, view);
  drawables.push({
    y: state.hero.y,
    draw: () => {
      AW.drawHeroShadow(ctx, heroP, state.hero);
      if (state.hero.mode === 'horse') AW.drawHorseUnderHero(ctx, heroP, state.hero, state.time);
      else if (state.hero.mode === 'boat') AW.drawBoatUnderHero(ctx, heroP, state.hero, state.time);
      else AW.drawHero(ctx, heroP, state.hero, state.time);
    },
  });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();
  AW.updateAndDrawConfetti(ctx, state, cam, view, 0);
  ctx.restore();

  AW.drawHorizonTower(ctx, state, view);
  AW.drawRainAndDayTint(ctx, state, view, 0);
  if (state.mapOpen) { AW.drawFullMapOverlay(ctx, state, view); return; }
  drawQuestArrow();
  drawHudBars();
  AW.drawQuestPanel(ctx, state, view);
  AW.drawMinimap(ctx, state, view);
  AW.drawCompassStrip(ctx, state, view);
  drawRegionBanner();
  AW.drawToast(ctx, state, view);
  drawControlsBar();
}

// ---------- loop ----------
let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  state.time += dt;
  if (!state.mapOpen) {
    AW.updateHeroMovement(state.hero, state.keys, dt, state.time);
    AW.updateVillagers(state, dt);
    AW.updateQuests(state);
    collectNearbyStars();
    // confetti physics tick (drawing happens in render with dt 0)
    for (const c of state.confetti) { /* integrated in draw helper via filter pass */ }
    state.confetti = state.confetti.filter((c) => {
      c.life -= dt; c.vy += 520 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += dt * 7;
      return c.life > 0;
    });
    const region = AW.regionAt(state.hero.x, state.hero.y).name;
    if (region !== state.regionName) {
      state.regionName = region;
      state.regionBannerUntil = state.time + 3.2;
    }
  }
  AW.updateWeather(state.weather, dt);
  AW.updateAmbientMusic(dt);
  // smooth camera follow
  state.cam.x += (state.hero.x - state.cam.x) * Math.min(1, dt * 5);
  state.cam.y += (state.hero.y - state.cam.y) * Math.min(1, dt * 5);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
