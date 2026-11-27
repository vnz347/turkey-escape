// The farmer: he chases from behind, closes in on every stumble, and grabs
// the turkey when the last life is gone. Gap is measured in px behind the turkey.
import { FARMER } from './config.js';

export function createFarmer() {
  return {
    gap: FARMER.startGap,
    runPhase: 0,
    lunge: 0, // seconds of lunge animation left
    grabbing: false,
  };
}

export function updateFarmer(f, dt, stumbling) {
  f.runPhase += dt * 14;
  f.lunge = Math.max(0, f.lunge - dt);
  if (!f.grabbing) {
    f.gap = Math.min(FARMER.maxGap, f.gap + FARMER.recoverPerSec * dt);
  }
  return f.gap <= FARMER.closeWarn;
}

export function farmerStumble(f) {
  f.gap = Math.max(8, f.gap - FARMER.stumbleClose);
  f.lunge = 0.45;
}

export function farmerDash(f) {
  f.gap = Math.min(FARMER.maxGap, f.gap + FARMER.dashPush);
}

export function farmerHide(f) {
  f.gap = Math.min(FARMER.maxGap, f.gap + FARMER.hidePush);
}

export function farmerCatch(f) {
  f.grabbing = true;
  f.gap = 26;
}
