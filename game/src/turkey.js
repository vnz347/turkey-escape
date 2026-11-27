// The turkey: run, jump, slide, dash and stumble. Pure state + physics, no drawing.
import { GROUND_Y, TURKEY } from './config.js';

export function createTurkey() {
  return {
    x: 320,
    y: GROUND_Y, // feet position
    vy: 0,
    grounded: true,
    sliding: 0, // seconds of slide left
    dashing: 0, // seconds of dash left
    dashCd: 0, // dash cooldown
    stumbling: 0, // seconds of stumble left
    invuln: 0, // seconds of post-hit invulnerability
    runPhase: 0, // leg animation phase
    hidden: false, // inside a haystack this frame
  };
}

// Returns the turkey's hitbox {x, y, w, h} in world (screen) coordinates.
export function turkeyBox(t) {
  const h = t.sliding > 0 ? TURKEY.slideH : TURKEY.h;
  return { x: t.x - TURKEY.w / 2, y: t.y - h, w: TURKEY.w, h };
}

export function tryJump(t) {
  if (!t.grounded || t.stumbling > 0) return false;
  t.vy = -TURKEY.jumpV;
  t.grounded = false;
  t.sliding = 0;
  return true;
}

export function trySlide(t) {
  if (!t.grounded || t.stumbling > 0) return false;
  t.sliding = TURKEY.slideTime;
  return true;
}

export function tryDash(t) {
  if (t.dashCd > 0 || t.stumbling > 0) return false;
  t.dashing = TURKEY.dashTime;
  t.dashCd = TURKEY.dashCooldown;
  return true;
}

// A hit costs a life. Returns true if the hit landed (not invulnerable).
export function takeHit(t) {
  if (t.invuln > 0 || t.stumbling > 0) return false;
  t.stumbling = TURKEY.stumbleTime;
  t.invuln = TURKEY.stumbleTime + 0.6;
  t.sliding = 0;
  t.vy = -320;
  t.grounded = false;
  return true;
}

export function updateTurkey(t, dt, input) {
  if (input.jumpQueued) {
    if (tryJump(t)) input.jumpQueued = false;
  }
  if (input.slideQueued) {
    if (trySlide(t)) input.slideQueued = false;
  }
  if (input.dashQueued) {
    if (tryDash(t)) input.dashQueued = false;
  }

  t.dashCd = Math.max(0, t.dashCd - dt);
  t.stumbling = Math.max(0, t.stumbling - dt);
  t.invuln = Math.max(0, t.invuln - dt);
  t.sliding = Math.max(0, t.sliding - dt);
  t.dashing = Math.max(0, t.dashing - dt);

  const speedFactor = t.stumbling > 0 ? 0.55 : 1;
  t.runPhase += dt * (t.dashing > 0 ? 26 : 15) * speedFactor;

  if (!t.grounded) {
    t.vy += TURKEY.gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      t.grounded = true;
    }
  }
  return speedFactor;
}
