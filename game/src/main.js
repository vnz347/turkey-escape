// Gobble Run — game loop, state machine and wiring.
// States: title -> playing <-> paused -> caught | escaped.
import { VIEW_W, VIEW_H, GROUND_Y, TURKEY_X, PX_PER_M, ESCAPE_M, SCORE, MAX_LIVES, stageAt, speedAt } from './config.js';
import { createTurkey, updateTurkey, takeHit } from './turkey.js';
import { createFarmer, updateFarmer, farmerStumble, farmerDash, farmerHide, farmerCatch } from './farmer.js';
import { createWorld, updateWorld } from './world.js';
import { createInput, attachInput, clearTransient } from './input.js';
import { createAudio, unlockAudio, sfxJump, sfxCorn, sfxFeather, sfxHit, sfxDash, sfxHide, sfxEscape, sfxCaught, sfxClick } from './audio.js';
import { createParticles, puff, featherBurst, confetti, updateParticles } from './particles.js';
import { render } from './render.js';
import { parseShot, applyShot, autopilot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const shot = parseShot();

const g = {
  state: 'title',
  time: 0,
  distanceM: 0,
  score: 0,
  lives: MAX_LIVES,
  best: 0,
  speed: 0,
  stage: stageAt(0),
  banner: '',
  bannerT: 0,
  farmerGap: 170,
  farmerClose: false,
  corn: 0,
  feathers: 0,
  stars: 0,
  prevDash: false,
  turkey: createTurkey(),
  farmer: createFarmer(),
  world: createWorld(shot.seed),
  input: createInput(),
  audio: createAudio(),
  particles: createParticles(),
};
g.turkey.x = TURKEY_X;

attachInput(g.input, canvas);

function resetRun() {
  g.distanceM = shot.warp || 0;
  g.score = 0;
  g.lives = MAX_LIVES;
  g.stage = stageAt(g.distanceM);
  g.banner = '';
  g.bannerT = 0;
  g.corn = 0;
  g.feathers = 0;
  g.stars = 0;
  g.turkey = createTurkey();
  g.turkey.x = TURKEY_X;
  g.farmer = createFarmer();
  g.world = createWorld(shot.seed);
  g.particles = createParticles();
  g.state = 'playing';
}

function startGame() {
  unlockAudio(g.audio);
  sfxClick(g.audio);
  resetRun();
}

function endRun(escaped) {
  if (escaped) {
    g.score += SCORE.escapeBonus;
    g.stars = g.score >= 2200 ? 3 : g.score >= 1400 ? 2 : 1;
    g.state = 'escaped';
    confetti(g.particles, 640, 300, 90);
    sfxEscape(g.audio);
  } else {
    farmerCatch(g.farmer);
    g.state = 'caught';
    featherBurst(g.particles, g.turkey.x, g.turkey.y - 40, 26);
    sfxCaught(g.audio);
  }
  if (g.score > g.best) g.best = g.score;
}

function handleEvents(events) {
  for (const ev of events) {
    if (ev.type === 'hit') {
      if (takeHit(g.turkey)) {
        g.lives -= 1;
        farmerStumble(g.farmer);
        featherBurst(g.particles, g.turkey.x, g.turkey.y - 40, 14);
        puff(g.particles, ev.x, GROUND_Y - 30, 10, '#caa46a');
        sfxHit(g.audio);
        if (g.lives <= 0) endRun(false);
      }
    } else if (ev.type === 'corn') {
      g.score += SCORE.corn;
      g.corn += 1;
      puff(g.particles, ev.x, ev.y, 6, '#ffd23f');
      sfxCorn(g.audio);
    } else if (ev.type === 'feather') {
      g.score += SCORE.feather;
      g.feathers += 1;
      puff(g.particles, ev.x, ev.y, 10, '#ffd23f');
      sfxFeather(g.audio);
    } else if (ev.type === 'heart') {
      g.lives = Math.min(MAX_LIVES, g.lives + 1);
      puff(g.particles, ev.x, ev.y, 8, '#ff5a6e');
      sfxFeather(g.audio);
    } else if (ev.type === 'hide') {
      g.score += SCORE.hide;
      farmerHide(g.farmer);
      puff(g.particles, ev.x, GROUND_Y - 60, 8, '#e0b93c');
      sfxHide(g.audio);
    }
  }
}

function step(dt) {
  g.time += dt;
  const input = g.input;

  if (input.muteQueued) {
    g.audio.muted = !g.audio.muted;
    input.muteQueued = false;
  }

  if (g.state === 'title') {
    if (input.startQueued || input.clickQueued) startGame();
    updateParticles(g.particles, dt);
    clearTransient(input);
    return;
  }

  if (g.state === 'paused') {
    if (input.pauseQueued) { g.state = 'playing'; input.pauseQueued = false; }
    if (input.restartQueued) { resetRun(); input.restartQueued = false; }
    clearTransient(input);
    return;
  }

  if (g.state === 'caught' || g.state === 'escaped') {
    updateParticles(g.particles, dt);
    if (input.restartQueued || input.clickQueued) { resetRun(); }
    clearTransient(input);
    return;
  }

  // Playing.
  if (input.pauseQueued) { g.state = 'paused'; input.pauseQueued = false; clearTransient(input); return; }
  if (input.restartQueued) { resetRun(); input.restartQueued = false; return; }

  if (shot.autoplay) autopilot(g);

  const speedFactor = updateTurkey(g.turkey, dt, input);
  const wasDash = g.turkey.dashing > 0;
  if (wasDash && !g.prevDash) farmerDash(g.farmer); // one push per dash
  g.prevDash = wasDash;
  g.speed = speedAt(g.distanceM) * (wasDash ? 1.6 : 1) * speedFactor;
  g.distanceM += (g.speed * dt) / PX_PER_M;
  g.score += (g.speed * dt) / PX_PER_M * SCORE.perMetre;

  const stage = stageAt(g.distanceM);
  if (stage.name !== g.stage.name) {
    g.stage = stage;
    g.banner = stage.name;
    g.bannerT = 2.2;
    g.score += SCORE.stageBonus;
  }
  if (g.bannerT > 0) {
    g.bannerT -= dt;
    if (g.bannerT <= 0) g.banner = '';
  }

  g.farmerClose = updateFarmer(g.farmer, dt, g.turkey.stumbling > 0);
  g.farmerGap = g.farmer.gap;

  const events = [];
  updateWorld(g.world, dt, g.distanceM, g.turkey, events);
  handleEvents(events);
  updateParticles(g.particles, dt);

  if (g.distanceM >= ESCAPE_M && g.state === 'playing') endRun(true);

  clearTransient(input);
}

// Fixed timestep so gameplay is deterministic given the same inputs.
let acc = 0;
let last = performance.now();
const STEP = 1 / 120;

function frame(now) {
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.25) dt = 0.25;
  acc += dt;
  let n = 0;
  while (acc >= STEP && n < 40) {
    step(STEP);
    acc -= STEP;
    n++;
  }
  render(ctx, g, g.time);
  requestAnimationFrame(frame);
}

// Debug handle for playtests (read-only state + distance warp).
window.__gobble = {
  get state() { return g.state; },
  get score() { return Math.floor(g.score); },
  get distance() { return g.distanceM; },
  get lives() { return g.lives; },
  get farmerGap() { return g.farmer.gap; },
  get entities() { return g.world.entities.length; },
  get turkey() {
    const t = g.turkey;
    return { y: Math.round(t.y), grounded: t.grounded, sliding: +t.sliding.toFixed(2), stumbling: +t.stumbling.toFixed(2), invuln: +t.invuln.toFixed(2), dashing: +t.dashing.toFixed(2) };
  },
  get ents() {
    return g.world.entities.map((e) => ({ kind: e.kind, x: Math.round(e.x), state: e.state || '' }));
  },
};

applyShot(g, shot.shot);
requestAnimationFrame(frame);
