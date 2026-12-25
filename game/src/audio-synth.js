// Tiny synthesized sound: quest fanfares, pickups, splashes and a soft
// wandering music loop. No audio files, everything is WebAudio oscillators.
'use strict';
window.AW = window.AW || {};

AW.audioCtx = null;
AW.audioMuted = false;

AW.ensureAudio = function ensureAudio() {
  if (!AW.audioCtx) {
    try { AW.audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AW.audioCtx = null; }
  }
  if (AW.audioCtx && AW.audioCtx.state === 'suspended') AW.audioCtx.resume();
  return AW.audioCtx;
};

AW.playTone = function playTone(freq, seconds, type, volume, delay) {
  if (AW.audioMuted) return;
  const ctx = AW.ensureAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(volume || 0.08, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + seconds + 0.05);
};

AW.playFanfare = function playFanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => AW.playTone(f, 0.34, 'triangle', 0.11, i * 0.11));
  AW.playTone(1318.5, 0.6, 'sine', 0.09, 0.46);
};

AW.playPickupChime = function playPickupChime(combo) {
  const base = 880 * Math.pow(1.059, Math.min(combo || 0, 12));
  AW.playTone(base, 0.16, 'sine', 0.09);
  AW.playTone(base * 1.5, 0.22, 'sine', 0.06, 0.05);
};

AW.playShrineChord = function playShrineChord() {
  [392, 493.88, 587.33, 783.99].forEach((f, i) => AW.playTone(f, 0.9, 'sine', 0.07, i * 0.09));
};

// A gentle pentatonic wander melody, one note every couple of seconds.
AW.musicTimer = 0;
AW.musicStep = 0;
AW.updateAmbientMusic = function updateAmbientMusic(dt) {
  if (AW.audioMuted || !AW.audioCtx) return;
  AW.musicTimer -= dt;
  if (AW.musicTimer > 0) return;
  AW.musicTimer = 1.7;
  const scale = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];
  const pattern = [0, 2, 4, 5, 4, 2, 1, 2, 4, 7, 5, 4, 2, 1, 0, -1];
  const idx = pattern[AW.musicStep % pattern.length];
  AW.musicStep++;
  if (idx >= 0) AW.playTone(scale[idx], 1.5, 'sine', 0.028);
  if (AW.musicStep % 8 === 0) AW.playTone(130.81, 3.2, 'triangle', 0.022);
};
