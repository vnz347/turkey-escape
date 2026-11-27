// Screenshot staging (?shot=) and a simple autopilot for playtests.
// Staged states are deterministic: same seed, same picture every time.
import { GROUND_Y, VIEW_W, stageAt } from './config.js';

export function parseShot() {
  const q = new URLSearchParams(window.location.search);
  return {
    shot: q.get('shot') || '',
    seed: parseInt(q.get('seed') || '1', 10),
    warp: parseFloat(q.get('warp') || '0'),
    autoplay: q.get('autoplay') === '1',
  };
}

// Put the game into a fixed, photogenic state for a screenshot.
export function applyShot(g, shot) {
  if (!shot) return;
  if (shot === 'start') {
    g.state = 'title';
    return;
  }
  if (shot === 'play') {
    g.state = 'playing';
    g.distanceM = 180;
    g.stage = stageAt(180);
    g.score = 214;
    g.lives = 3;
    g.world.entities = [
      { kind: 'corn', x: 620, y: GROUND_Y - 120, bob: 0 },
      { kind: 'corn', x: 672, y: GROUND_Y - 160, bob: 0 },
      { kind: 'corn', x: 724, y: GROUND_Y - 120, bob: 0 },
      { kind: 'hay', x: 880 },
      { kind: 'fence', x: 1060 },
      { kind: 'feather', x: 1150, y: GROUND_Y - 190, bob: 0 },
    ];
    g.world.lastSpawnX = 1150;
    return;
  }
  if (shot === 'chase') {
    g.state = 'playing';
    g.distanceM = 1150;
    g.stage = stageAt(1150);
    g.score = 1286;
    g.lives = 2;
    g.farmer.gap = 82;
    g.world.entities = [
      { kind: 'knife', x: 820, y: -90, vy: 0, state: 'tele', t: 0.55, stuck: 0 },
      { kind: 'oven', x: 900 },
      { kind: 'pin', x: 1080, vx: 190 },
      { kind: 'corn', x: 560, y: GROUND_Y - 120, bob: 0 },
      { kind: 'haystack', x: 1220 },
    ];
    g.world.lastSpawnX = 1220;
    return;
  }
  if (shot === 'end') {
    g.state = 'escaped';
    g.distanceM = 1500;
    g.score = 2430;
    g.lives = 2;
    g.corn = 41;
    g.feathers = 3;
    g.stars = 3;
    return;
  }
}

// Autopilot: jump over low obstacles, slide under beams, dash past knives.
// Used by playtests so the game can be driven hands-off.
export function autopilot(g) {
  const t = g.turkey;
  if (g.state !== 'playing' || t.stumbling > 0) return;
  const tb = t.x;
  let nearest = null;
  for (const e of g.world.entities) {
    if (e.kind === 'corn' || e.kind === 'feather' || e.kind === 'heart') continue;
    if (e.kind === 'knife' && (e.state === 'wait' || e.state === 'tele')) continue; // not a threat yet
    const ex = e.x + (e.kind === 'haystack' ? 48 : 35);
    if (ex > tb - 10 && (!nearest || ex < nearest.x + 35)) nearest = { e, x: ex };
  }
  if (!nearest) return;
  const d = nearest.x - tb;
  const kind = nearest.e.kind;
  if (kind === 'beam' || kind === 'haystack') {
    if (d < 145 && t.grounded) t.sliding = 0.7;
    return;
  }
  // Jumpable: hay, fence, oven, pin, and knives stuck in the ground.
  // Jump late, when the leading edge is under ~115 px out: the 1.06 s jump
  // then carries the turkey clean over the obstacle, trailing edge included.
  if (d < 150 && d > 0 && t.grounded) {
    t.vy = -950;
    t.grounded = false;
    t.sliding = 0;
  }
}
