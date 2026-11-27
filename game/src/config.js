// Gobble Run — configuration: every tuning number for the game lives here.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const GROUND_Y = 660;
export const TURKEY_X = 320;

// 1 metre of running = 20 px of world. The escape window sits at 1500 m.
export const PX_PER_M = 20;
export const ESCAPE_M = 1500;

// Stages along the run: farmyard, then the barn, then the kitchen.
export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 500, sky: ['#ffd9a0', '#ffeecf'], sun: '#ffdf6b' },
  { name: 'THE BARN', from: 500, to: 1000, sky: ['#c98d4e', '#8a5a30'], sun: '#ffb347' },
  { name: 'THE KITCHEN', from: 1000, to: 1500, sky: ['#f7b267', '#e07a4f'], sun: '#fff3c4' },
];

// Turkey physics.
export const TURKEY = {
  w: 64,
  h: 78,
  slideH: 34,
  jumpV: 950,
  gravity: 1800,
  dashTime: 0.8,
  dashMult: 1.6,
  dashCooldown: 2.5,
  slideTime: 0.7,
  stumbleTime: 0.9,
};

// World speed (px/s) grows with distance.
export const SPEED = { base: 250, perMetre: 0.14, max: 520 };

// Farmer chase: gap in px behind the turkey.
export const FARMER = {
  startGap: 170,
  maxGap: 195,
  stumbleClose: 55,
  recoverPerSec: 7,
  dashPush: 14,
  hidePush: 42,
  closeWarn: 62,
};

// Scoring.
export const SCORE = {
  perMetre: 1,
  corn: 10,
  feather: 50,
  hide: 25,
  stageBonus: 250,
  escapeBonus: 500,
};

export const MAX_LIVES = 3;

export function stageAt(metres) {
  for (const s of STAGES) if (metres >= s.from && metres < s.to) return s;
  return STAGES[STAGES.length - 1];
}

export function speedAt(metres) {
  return Math.min(SPEED.max, SPEED.base + metres * SPEED.perMetre);
}
