// Quests: three clear tasks that carry the player across the whole world,
// plus toasts, confetti and the big quest panel HUD.
'use strict';
window.AW = window.AW || {};

AW.createQuests = function createQuests() {
  return [
    { id: 'village', title: 'Reach Emberbrook Village', hint: 'Follow the golden route north', target: [800, 1250], radius: 230, done: false },
    { id: 'sail', title: 'Sail to the Lighthouse', hint: 'Cross Mirror Lake by boat', target: [2550, 620], radius: 240, done: false },
    { id: 'tower', title: 'Climb to AURELIA TOWER', hint: 'The glowing tower on the horizon', target: [3300, 420], radius: 260, done: false },
  ];
};

AW.activeQuest = function activeQuest(quests) {
  return quests.find((q) => !q.done) || null;
};

AW.updateQuests = function updateQuests(state) {
  const q = AW.activeQuest(state.quests);
  if (!q) return;
  const d = Math.hypot(q.target[0] - state.hero.x, q.target[1] - state.hero.y);
  if (d < q.radius) {
    q.done = true;
    state.toast = { text: '✔ QUEST COMPLETE: ' + q.title, until: state.time + 4.2 };
    AW.spawnConfetti(state, state.hero.x, state.hero.y - 120);
    AW.playFanfare();
    const next = AW.activeQuest(state.quests);
    if (!next) {
      state.toast = { text: '🏆 YOU REACHED AURELIA TOWER — WORLD EXPLORED!', until: state.time + 6 };
      state.won = true;
    }
  }
};

AW.spawnConfetti = function spawnConfetti(state, wx, wy) {
  const colors = ['#ffd93d', '#ff5d8f', '#3ddc84', '#4fc3f7', '#ff8c42'];
  for (let i = 0; i < 90; i++) {
    const a = Math.random() * 6.28, sp = 90 + Math.random() * 300;
    state.confetti.push({
      x: wx, y: wy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 260,
      life: 1.6 + Math.random(), c: colors[i % colors.length], rot: Math.random() * 6.28,
    });
  }
};

AW.updateAndDrawConfetti = function updateAndDrawConfetti(ctx, state, cam, view, dt) {
  state.confetti = state.confetti.filter((c) => c.life > 0);
  for (const c of state.confetti) {
    c.life -= dt; c.vy += 520 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += dt * 7;
    const p = AW.project(c.x, c.y, cam, view);
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(c.rot);
    ctx.fillStyle = c.c;
    ctx.fillRect(-6, -3.5, 12, 7);
    ctx.restore();
  }
};

AW.drawQuestPanel = function drawQuestPanel(ctx, state, view) {
  const x = 22, y = 86, w = 408;
  const rows = state.quests.length;
  const h = 64 + rows * 62 + 16;
  ctx.fillStyle = 'rgba(13,38,63,0.86)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = '#ffd93d'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffd93d';
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('✦ QUESTS  ' + state.quests.filter((q) => q.done).length + ' / ' + rows, x + 20, y + 34);
  state.quests.forEach((q, i) => {
    const ry = y + 72 + i * 62;
    const isActive = AW.activeQuest(state.quests) === q;
    if (isActive) {
      ctx.fillStyle = 'rgba(255,217,61,0.18)';
      ctx.beginPath(); ctx.roundRect(x + 10, ry - 26, w - 20, 56, 14); ctx.fill();
    }
    // checkbox
    ctx.strokeStyle = q.done ? '#3ddc84' : '#ffffff'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(x + 20, ry - 15, 30, 30, 8); ctx.stroke();
    if (q.done) {
      ctx.strokeStyle = '#3ddc84'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 26, ry); ctx.lineTo(x + 34, ry + 9); ctx.lineTo(x + 46, ry - 10);
      ctx.stroke();
    }
    ctx.fillStyle = q.done ? '#9fb8c8' : '#ffffff';
    ctx.font = '800 21px system-ui, sans-serif';
    ctx.fillText(q.title, x + 64, ry - 8);
    ctx.fillStyle = isActive ? '#ffe082' : '#9fb8c8';
    ctx.font = '600 17px system-ui, sans-serif';
    const dist = Math.round(Math.hypot(q.target[0] - state.hero.x, q.target[1] - state.hero.y) / 10);
    ctx.fillText(q.done ? 'Complete' : q.hint + ' · ' + dist + 'm', x + 64, ry + 16);
  });
  void view;
};

AW.drawToast = function drawToast(ctx, state, view) {
  if (!state.toast || state.time > state.toast.until) return;
  const text = state.toast.text;
  ctx.font = '900 30px system-ui, sans-serif';
  const w = Math.min(view.w - 60, ctx.measureText(text).width + 56);
  const x = view.w / 2 - w / 2, y = view.h - 148;
  ctx.fillStyle = 'rgba(13,38,63,0.92)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 58, 29); ctx.fill();
  ctx.strokeStyle = '#3ddc84'; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, view.w / 2, y + 30, w - 36);
};
