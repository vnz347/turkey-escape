// The world: obstacle and pickup spawning, knife drops, collisions.
// Entities live in screen px and scroll left at the world speed.
import { GROUND_Y, VIEW_W, PX_PER_M, stageAt, speedAt, SCORE } from './config.js';
import { makeRng, range, int, pick, chance } from './random.js';
import { turkeyBox } from './turkey.js';

export function createWorld(seed) {
  return {
    rng: makeRng(seed),
    seed,
    entities: [],
    lastSpawnX: 900, // screen x of the last spawned pattern
    nextGap: 420,
    knives: 0,
    collected: { corn: 0, feather: 0, heart: 0 },
    hideCount: 0,
  };
}

function boxOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function entityBox(e) {
  switch (e.kind) {
    case 'hay': return { x: e.x, y: GROUND_Y - 64, w: 70, h: 64 };
    case 'fence': return { x: e.x, y: GROUND_Y - 84, w: 46, h: 84 };
    case 'beam': return { x: e.x, y: GROUND_Y - 92, w: 90, h: 26 };
    case 'oven': return { x: e.x, y: GROUND_Y - 26, w: 120, h: 26 };
    case 'pin': return { x: e.x, y: GROUND_Y - 30, w: 56, h: 30 };
    case 'haystack': return { x: e.x, y: GROUND_Y - 112, w: 96, h: 112 };
    case 'knife': {
      if (e.state !== 'fall' && e.state !== 'stuck') return null; // not solid yet
      return { x: e.x + 4, y: e.y, w: 22, h: GROUND_Y - e.y };
    }
    default: return null;
  }
}

function pickupBox(e) {
  return { x: e.x, y: e.y, w: 30, h: 40 };
}

function spawnPattern(world, metres, events) {
  const rng = world.rng;
  const stage = stageAt(metres);
  const x0 = VIEW_W + 120;
  const roll = rng();
  const gapBase = Math.max(240, 430 - metres * 0.12);

  // Pickup rows appear between obstacles.
  if (roll < 0.22) {
    const n = int(rng, 3, 5);
    for (let i = 0; i < n; i++) {
      // Alternate low corn (grabbed while running) and high corn (jump for it).
      world.entities.push({ kind: 'corn', x: x0 + i * 52, y: GROUND_Y - 70 - (i % 2) * 70, bob: rng() * 6.28 });
    }
    if (chance(rng, 0.25)) world.entities.push({ kind: 'feather', x: x0 + n * 52 + 30, y: GROUND_Y - 190, bob: 0 });
    world.nextGap = gapBase * range(rng, 0.9, 1.2);
    return;
  }

  const pool = ['hay', 'fence', 'beam', 'haystack'];
  if (stage.name !== 'FARMYARD') pool.push('knife', 'knife');
  if (stage.name === 'THE KITCHEN') pool.push('oven', 'pin', 'pin');
  const kind = pick(rng, pool);

  if (kind === 'knife') {
    // Waits in the sky until it is close, then telegraphs and drops.
    world.entities.push({ kind: 'knife', x: x0 + range(rng, 0, 160), y: -90, vy: 0, state: 'wait', t: 0.55, stuck: 0 });
    world.knives += 1;
  } else if (kind === 'oven') {
    world.entities.push({ kind: 'oven', x: x0 });
  } else if (kind === 'pin') {
    world.entities.push({ kind: 'pin', x: x0 + 60, vx: 190 });
  } else {
    world.entities.push({ kind, x: x0 });
    // Sometimes a second obstacle rides along, spaced for a second jump.
    if (chance(rng, 0.35)) {
      world.entities.push({ kind: pick(rng, ['hay', 'fence']), x: x0 + range(rng, 320, 400) });
    }
    if (chance(rng, 0.4)) {
      world.entities.push({ kind: 'corn', x: x0 + 120, y: GROUND_Y - 150, bob: 0 });
    }
  }
  if (chance(rng, 0.06)) world.entities.push({ kind: 'heart', x: x0 + 260, y: GROUND_Y - 130, bob: 0 });
  world.nextGap = gapBase * range(rng, 0.85, 1.35);
}

export function updateWorld(world, dt, metres, turkey, events) {
  const speed = speedAt(metres);
  const scroll = speed * dt;

  // Spawn when the last pattern has scrolled far enough in.
  const last = world.entities[world.entities.length - 1];
  const lastX = last ? last.x : -9999;
  if (lastX < VIEW_W - world.nextGap) {
    spawnPattern(world, metres, events);
  }

  const tb = turkeyBox(turkey);
  for (let i = world.entities.length - 1; i >= 0; i--) {
    const e = world.entities[i];
    e.x -= scroll;
    if (e.kind === 'pin') e.x -= e.vx * dt;
    if (e.kind === 'knife') {
      if (e.state === 'wait') {
        if (e.x < 800) { e.state = 'tele'; e.t = 0.55; }
      } else if (e.state === 'tele') {
        e.t -= dt;
        if (e.t <= 0) { e.state = 'fall'; e.vy = 60; }
      } else if (e.state === 'fall') {
        e.vy += 5200 * dt;
        e.y += e.vy * dt;
        if (e.y >= GROUND_Y - 70) { e.y = GROUND_Y - 70; e.state = 'stuck'; e.stuck = 4; }
      } else {
        e.stuck -= dt;
        if (e.stuck <= 0) { world.entities.splice(i, 1); continue; }
      }
    }
    if (e.x < -260) { world.entities.splice(i, 1); continue; }

    // Pickups.
    if (e.kind === 'corn' || e.kind === 'feather' || e.kind === 'heart') {
      e.bob += dt * 4;
      if (boxOverlap(tb, pickupBox(e))) {
        world.entities.splice(i, 1);
        if (e.kind === 'corn') { world.collected.corn += 1; events.push({ type: 'corn', x: e.x, y: e.y }); }
        if (e.kind === 'feather') { world.collected.feather += 1; events.push({ type: 'feather', x: e.x, y: e.y }); }
        if (e.kind === 'heart') { world.collected.heart += 1; events.push({ type: 'heart', x: e.x, y: e.y }); }
        continue;
      }
    }

    // Haystack: slide through it to hide from the farmer.
    if (e.kind === 'haystack') {
      const b = entityBox(e);
      if (boxOverlap(tb, b)) {
        if (turkey.sliding > 0) {
          if (!e.hid) {
            e.hid = true;
            world.hideCount += 1;
            events.push({ type: 'hide', x: e.x, y: e.y });
          }
        } else if (turkey.invuln <= 0) {
          events.push({ type: 'hit', kind: 'haystack', x: e.x, y: e.y });
        }
      }
      continue;
    }

    const b = entityBox(e);
    if (b && boxOverlap(tb, b) && turkey.invuln <= 0) {
      events.push({ type: 'hit', kind: e.kind, x: e.x, y: e.y });
    }
  }
  return speed;
}

// Distance in px the world has scrolled, for background parallax.
export function scrollPx(metres) {
  return metres * PX_PER_M;
}
