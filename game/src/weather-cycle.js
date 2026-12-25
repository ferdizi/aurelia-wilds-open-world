// Sky, sun, drifting clouds, distant mountains, the tower on the horizon,
// a gentle day cycle and passing rain showers.
'use strict';
window.AW = window.AW || {};

AW.createWeather = function createWeather() {
  const clouds = [];
  for (let i = 0; i < 14; i++) {
    clouds.push({ x: (i * 317) % 1500, y: 26 + (i * 53) % 130, s: 0.7 + (i % 4) * 0.28, speed: 6 + (i % 5) * 3 });
  }
  return { clouds, dayPhase: 0.32, raining: false, rainTimer: 26, drops: [] };
};

AW.updateWeather = function updateWeather(weather, dt) {
  weather.dayPhase = (weather.dayPhase + dt / 240) % 1; // a full day in 4 minutes
  for (const c of weather.clouds) {
    c.x += c.speed * dt;
    if (c.x > 1450) c.x = -220;
  }
  weather.rainTimer -= dt;
  if (weather.rainTimer <= 0) {
    weather.raining = !weather.raining;
    weather.rainTimer = weather.raining ? 14 : 30 + Math.random() * 25;
  }
};

AW.skyColors = function skyColors(dayPhase) {
  // dayPhase 0.25 = morning, 0.5 = noon, 0.75 = sunset, 0/1 = night
  const sun = Math.sin((dayPhase - 0.25) * Math.PI * 2); // -1..1
  if (sun > 0.45) return { top: '#1e9be0', mid: '#5ec8f2', low: '#c9f2ff', sun: sun, night: 0 };
  if (sun > 0) return { top: '#3a6fd8', mid: '#f2a65a', low: '#ffd9a0', sun: sun, night: 0.15 };
  if (sun > -0.45) return { top: '#2b3a6b', mid: '#7a4a7e', low: '#e88ca0', sun: sun, night: 0.55 };
  return { top: '#0b1e3f', mid: '#173a6b', low: '#2b5a8a', sun: sun, night: 1 };
};

AW.drawSkyAndHorizon = function drawSkyAndHorizon(ctx, state, view) {
  const sky = AW.skyColors(state.weather.dayPhase);
  const grad = ctx.createLinearGradient(0, 0, 0, 300);
  grad.addColorStop(0, sky.top);
  grad.addColorStop(0.62, sky.mid);
  grad.addColorStop(1, sky.low);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, view.w, 308);

  // sun or moon travelling across the sky
  const phase = state.weather.dayPhase;
  const sunX = view.w * (0.08 + ((phase - 0.25 + 1) % 1) * 0.84);
  const sunY = 210 - Math.max(0, sky.sun) * 150;
  if (sky.sun > -0.15) {
    const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
    halo.addColorStop(0, 'rgba(255,236,150,0.95)');
    halo.addColorStop(1, 'rgba(255,236,150,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(sunX, sunY, 130, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff59d';
    ctx.beginPath(); ctx.arc(sunX, sunY, 42, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffd93d';
    ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 6.29); ctx.fill();
  } else {
    ctx.fillStyle = '#f5f7fa';
    ctx.beginPath(); ctx.arc(view.w * 0.82, 84, 34, 0, 6.29); ctx.fill();
    ctx.fillStyle = sky.top;
    ctx.beginPath(); ctx.arc(view.w * 0.82 + 16, 74, 30, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 60; i++) {
      const sx = (i * 211) % view.w, sy = (i * 97) % 240;
      ctx.globalAlpha = 0.4 + ((i * 37) % 10) / 16;
      ctx.fillRect(sx, sy, 3, 3);
    }
    ctx.globalAlpha = 1;
  }

  // puffy clouds
  for (const c of state.weather.clouds) {
    ctx.fillStyle = state.weather.raining ? 'rgba(120,140,160,0.92)' : 'rgba(255,255,255,0.94)';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, 62 * c.s, 24 * c.s, 0, 0, 6.29);
    ctx.ellipse(c.x - 40 * c.s, c.y + 8 * c.s, 42 * c.s, 18 * c.s, 0, 0, 6.29);
    ctx.ellipse(c.x + 44 * c.s, c.y + 8 * c.s, 46 * c.s, 19 * c.s, 0, 0, 6.29);
    ctx.ellipse(c.x + 4 * c.s, c.y - 16 * c.s, 40 * c.s, 22 * c.s, 0, 0, 6.29);
    ctx.fill();
  }

  // distant mountain ranges with parallax from the camera
  const par = -state.cam.x * 0.045;
  const ridge = (baseY, amp, color, seedOff) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-40, 308);
    for (let x = -40; x <= view.w + 40; x += 90) {
      const peak = baseY - amp * (0.55 + 0.45 * Math.sin((x + par + seedOff) * 0.011));
      ctx.lineTo(x + 45, peak);
      ctx.lineTo(x + 90, baseY - amp * 0.25);
    }
    ctx.lineTo(view.w + 40, 308);
    ctx.closePath(); ctx.fill();
  };
  ridge(300, 150, 'rgba(90,140,190,0.75)', 0);
  ridge(308, 105, 'rgba(46,110,90,0.9)', 700);

};

AW.drawHorizonTower = function drawHorizonTower(ctx, state, view) {
  // THE TOWER on the horizon: always visible, glowing, your destination.
  // It slides with parallax and grows as you approach it in the world.
  const tower = AW.LANDMARKS.find((l) => l.kind === 'tower');
  const distToTower = Math.hypot(tower.x - state.hero.x, tower.y - state.hero.y);
  if (distToTower > 620) {
    const bearing = Math.atan2(tower.x - state.hero.x, -(tower.y - state.hero.y));
    const tx = Math.max(330, Math.min(850, view.w / 2 + Math.sin(bearing) * 430));
    const tScale = Math.max(0.55, Math.min(0.82, 1700 / distToTower));
    AW.drawAureliaTower(ctx, { x: tx, y: 330 }, state.time, tScale * 0.72);
    ctx.font = '900 21px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const label = '✦ AURELIA TOWER · ' + Math.round(distToTower / 10) + 'm';
    const w = ctx.measureText(label).width + 30;
    ctx.fillStyle = 'rgba(13,38,63,0.85)';
    ctx.beginPath(); ctx.roundRect(tx - w / 2, 336, w, 36, 18); ctx.fill();
    ctx.strokeStyle = '#ffd93d'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#ffe082';
    ctx.fillText(label, tx, 355);
  }
};

AW.drawRainAndDayTint = function drawRainAndDayTint(ctx, state, view, dt) {
  const sky = AW.skyColors(state.weather.dayPhase);
  if (sky.night > 0.03) {
    ctx.fillStyle = 'rgba(10,22,64,' + (sky.night * 0.34) + ')';
    ctx.fillRect(0, 0, view.w, view.h);
  }
  if (!state.weather.raining) return;
  ctx.fillStyle = 'rgba(70,100,140,0.16)';
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.strokeStyle = 'rgba(190,225,255,0.75)';
  ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 130; i++) {
    const rx = (i * 173 + state.time * 620) % (view.w + 120) - 60;
    const ry = (i * 311 + state.time * 1150) % (view.h + 60) - 30;
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 7, ry + 26);
  }
  ctx.stroke();
  void dt;
};
