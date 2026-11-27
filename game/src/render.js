// All drawing: code-drawn turkey, farmer, farm/barn/kitchen, HUD and screens.
import { VIEW_W, VIEW_H, GROUND_Y, TURKEY, stageAt, ESCAPE_M, PX_PER_M } from './config.js';
import { turkeyBox } from './turkey.js';

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, stage, scroll) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, stage.sky[0]);
  g.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Sun / moon.
  ctx.fillStyle = stage.sun;
  ctx.beginPath();
  ctx.arc(1080, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 317 + 180 - scroll * 0.08) % 1500 + 1500) % 1500 - 120;
    const cy = 70 + hash(i * 3) * 120;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 64, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40, cy + 8, 46, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFarmyard(ctx, scroll) {
  // Distant hills.
  ctx.fillStyle = '#9dbb6a';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  for (let x = 0; x <= VIEW_W; x += 40) {
    ctx.lineTo(x, 560 - Math.sin((x + scroll * 0.25) * 0.006) * 46 - 20);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // Red barn + silo in the distance.
  const bx = 900 - ((scroll * 0.25) % 1600);
  ctx.fillStyle = '#b3402e';
  ctx.fillRect(bx, 470, 150, 120);
  ctx.fillStyle = '#7e2a1e';
  ctx.beginPath();
  ctx.moveTo(bx - 8, 472);
  ctx.lineTo(bx + 75, 420);
  ctx.lineTo(bx + 158, 472);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9c9c9';
  ctx.fillRect(bx + 170, 440, 44, 150);
  ctx.fillStyle = '#a8a8a8';
  ctx.beginPath();
  ctx.arc(bx + 192, 440, 22, Math.PI, 0);
  ctx.fill();
  // Fence posts scrolling past.
  ctx.fillStyle = '#8a6b3f';
  const start = Math.floor(scroll / 140);
  for (let i = start; i < start + 11; i++) {
    const fx = i * 140 - scroll + 60;
    ctx.fillRect(fx, GROUND_Y - 62, 10, 62);
    ctx.fillRect(fx - 60, GROUND_Y - 48, 130, 8);
    ctx.fillRect(fx - 60, GROUND_Y - 28, 130, 8);
  }
  // Trees.
  for (let i = start; i < start + 6; i++) {
    const tx = i * 260 - scroll * 0.5 + 200;
    const th = 90 + hash(i) * 50;
    ctx.fillStyle = '#6b4a26';
    ctx.fillRect(tx - 7, GROUND_Y - th * 0.45, 14, th * 0.45);
    ctx.fillStyle = '#5d8a3c';
    ctx.beginPath();
    ctx.arc(tx, GROUND_Y - th * 0.45 - 26, 52, 0, Math.PI * 2);
    ctx.arc(tx - 34, GROUND_Y - th * 0.45, 34, 0, Math.PI * 2);
    ctx.arc(tx + 34, GROUND_Y - th * 0.45, 34, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBarn(ctx, scroll) {
  ctx.fillStyle = '#5a3a20';
  ctx.fillRect(0, 0, VIEW_W, 150);
  ctx.fillStyle = '#4a2e18';
  for (let x = 0; x < VIEW_W; x += 180) {
    ctx.fillRect(x - (scroll * 0.3 % 180), 0, 26, 150);
  }
  // Hanging lanterns.
  for (let i = 0; i < 4; i++) {
    const lx = 200 + i * 300 - (scroll * 0.2 % 300);
    ctx.strokeStyle = '#3a2412';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 150);
    ctx.lineTo(lx, 196);
    ctx.stroke();
    ctx.fillStyle = '#ffcf5e';
    ctx.beginPath();
    ctx.arc(lx, 208, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,207,94,0.25)';
    ctx.beginPath();
    ctx.arc(lx, 208, 44, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hay bales stacked at the back.
  ctx.fillStyle = '#c9a227';
  for (let i = 0; i < 5; i++) {
    const hx = 60 + i * 260 - (scroll * 0.5 % 260);
    ctx.beginPath();
    ctx.arc(hx, GROUND_Y - 26, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a8861d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(hx, GROUND_Y - 26, 30, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawKitchen(ctx, scroll) {
  // Wall tiles.
  ctx.fillStyle = '#f2e3c9';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.strokeStyle = 'rgba(180,140,90,0.35)';
  ctx.lineWidth = 2;
  for (let y = 0; y < GROUND_Y; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  for (let x = -((scroll * 0.2) % 64); x < VIEW_W; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  // Hanging pots and pans.
  for (let i = 0; i < 5; i++) {
    const px = 150 + i * 250 - (scroll * 0.3 % 250);
    ctx.fillStyle = '#5c5c66';
    ctx.beginPath();
    ctx.arc(px, 120, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3c3c44';
    ctx.beginPath();
    ctx.arc(px, 120, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  // The open window at the end of the run: moonlight and freedom.
  const wx = 1120 - (scroll * 0.4 % 2000);
  if (wx > -100 && wx < VIEW_W + 100) {
    ctx.fillStyle = '#2b3a5e';
    rr(ctx, wx, 180, 150, 190, 10);
    ctx.fill();
    ctx.fillStyle = '#fff8d0';
    ctx.beginPath();
    ctx.arc(wx + 75, 250, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b3a5e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx + 75, 180);
    ctx.lineTo(wx + 75, 370);
    ctx.moveTo(wx, 275);
    ctx.lineTo(wx + 150, 275);
    ctx.stroke();
  }
}

function drawGround(ctx, stage, scroll, metres) {
  const colors = {
    FARMYARD: ['#7a9e4b', '#5d7d36'],
    'THE BARN': ['#8a6b3f', '#6b4f2c'],
    'THE KITCHEN': ['#d8c49a', '#b89a6a'],
  };
  const c = colors[stage.name] || colors.FARMYARD;
  ctx.fillStyle = c[0];
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = c[1];
  const start = Math.floor(scroll / 90);
  for (let i = start; i < start + 16; i++) {
    const gx = i * 90 - scroll;
    ctx.fillRect(gx, GROUND_Y + 46, 34, 5);
    ctx.fillRect(gx + 44, GROUND_Y + 96, 26, 5);
  }
  if (stage.name === 'THE KITCHEN') {
    ctx.strokeStyle = 'rgba(90,60,20,0.4)';
    ctx.lineWidth = 2;
    for (let x = -((scroll) % 80); x < VIEW_W; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x - 30, VIEW_H);
      ctx.stroke();
    }
  }
  // Escape window marker when close.
  const remain = ESCAPE_M - metres;
  if (remain > 0 && remain < 120) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE WINDOW — ' + Math.ceil(remain) + ' m!', VIEW_W / 2, GROUND_Y - 260);
  }
}

function drawHay(ctx, x) {
  ctx.fillStyle = '#d9b23a';
  ctx.beginPath();
  ctx.arc(x + 35, GROUND_Y - 32, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a8861d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 35, GROUND_Y - 32, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#c9a227';
  ctx.beginPath();
  ctx.moveTo(x + 8, GROUND_Y - 20);
  ctx.lineTo(x + 62, GROUND_Y - 44);
  ctx.moveTo(x + 12, GROUND_Y - 46);
  ctx.lineTo(x + 58, GROUND_Y - 18);
  ctx.stroke();
}

function drawFence(ctx, x) {
  ctx.fillStyle = '#8a6b3f';
  ctx.fillRect(x, GROUND_Y - 84, 10, 84);
  ctx.fillRect(x + 36, GROUND_Y - 84, 10, 84);
  ctx.fillRect(x - 6, GROUND_Y - 70, 58, 10);
  ctx.fillRect(x - 6, GROUND_Y - 40, 58, 10);
}

function drawBeam(ctx, x) {
  ctx.fillStyle = '#6b4a26';
  ctx.fillRect(x, GROUND_Y - 92, 90, 26);
  ctx.fillStyle = '#8a6b3f';
  ctx.fillRect(x, GROUND_Y - 92, 90, 8);
  ctx.fillStyle = '#c0392b';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DUCK!', x + 45, GROUND_Y - 102);
}

function drawOven(ctx, x) {
  ctx.fillStyle = '#3a3a44';
  rr(ctx, x, GROUND_Y - 26, 120, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#ff7a2f';
  for (let i = 0; i < 5; i++) {
    const fx = x + 14 + i * 22;
    ctx.beginPath();
    ctx.moveTo(fx, GROUND_Y - 4);
    ctx.lineTo(fx + 8, GROUND_Y - 26 - (i % 2) * 8);
    ctx.lineTo(fx + 16, GROUND_Y - 4);
    ctx.closePath();
    ctx.fill();
  }
}

function drawPin(ctx, x) {
  ctx.save();
  ctx.translate(x + 28, GROUND_Y - 15);
  ctx.rotate(-0.4);
  ctx.fillStyle = '#c9a06a';
  rr(ctx, -28, -9, 56, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#8a6b3f';
  ctx.fillRect(-36, -5, 9, 10);
  ctx.fillRect(27, -5, 9, 10);
  ctx.restore();
}

function drawHaystack(ctx, x) {
  ctx.fillStyle = '#e0b93c';
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y);
  ctx.quadraticCurveTo(x + 10, GROUND_Y - 112, x + 48, GROUND_Y - 112);
  ctx.quadraticCurveTo(x + 86, GROUND_Y - 112, x + 96, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b8941f';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 48 + i * 16, GROUND_Y - 108);
    ctx.lineTo(x + 48 + i * 20, GROUND_Y - 20);
    ctx.stroke();
  }
  ctx.fillStyle = '#2e7d32';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE!', x + 48, GROUND_Y - 122);
}

function drawKnife(ctx, e, time) {
  if (e.state === 'wait') return; // still high in the sky, not yet dropped
  if (e.state === 'tele') {
    const pulse = 0.5 + 0.5 * Math.sin(time * 14);
    ctx.fillStyle = 'rgba(0,0,0,' + (0.25 + pulse * 0.3) + ')';
    ctx.beginPath();
    ctx.ellipse(e.x + 15, GROUND_Y - 4, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', e.x + 15, GROUND_Y - 90 + Math.sin(time * 10) * 4);
    return;
  }
  ctx.save();
  ctx.translate(e.x + 15, e.y + 35);
  ctx.fillStyle = '#d7dde3';
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(6, -34);
  ctx.lineTo(2, 18);
  ctx.lineTo(-2, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5c4a26';
  ctx.fillRect(-5, -46, 10, 14);
  ctx.restore();
  if (e.state === 'stuck') {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(e.x + 15, GROUND_Y - 4, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCorn(ctx, x, y, bob) {
  const yy = y + Math.sin(bob) * 5;
  ctx.fillStyle = '#ffd23f';
  ctx.save();
  ctx.translate(x + 15, yy + 20);
  ctx.rotate(0.5);
  rr(ctx, -9, -18, 18, 36, 9);
  ctx.fill();
  ctx.fillStyle = '#e0a800';
  for (let i = -1; i <= 1; i++) {
    ctx.fillRect(i * 6 - 1, -14, 2, 28);
  }
  ctx.restore();
  ctx.fillStyle = '#4e9b47';
  ctx.beginPath();
  ctx.moveTo(x + 6, yy + 30);
  ctx.lineTo(x + 24, yy + 30);
  ctx.lineTo(x + 15, yy + 44);
  ctx.closePath();
  ctx.fill();
}

function drawFeather(ctx, x, y, bob) {
  const yy = y + Math.sin(bob) * 6;
  ctx.save();
  ctx.translate(x + 15, yy + 20);
  ctx.rotate(Math.sin(bob * 0.5) * 0.3);
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e0a800';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(0, 20);
  ctx.stroke();
  ctx.restore();
}

function drawHeart(ctx, x, y, bob) {
  const yy = y + Math.sin(bob) * 5;
  ctx.fillStyle = '#ff5a6e';
  ctx.beginPath();
  ctx.moveTo(x + 15, yy + 34);
  ctx.bezierCurveTo(x - 6, yy + 18, x + 2, yy + 2, x + 15, yy + 12);
  ctx.bezierCurveTo(x + 28, yy + 2, x + 36, yy + 18, x + 15, yy + 34);
  ctx.fill();
}

export function drawTurkey(ctx, t, time) {
  const sliding = t.sliding > 0;
  const air = !t.grounded;
  const legSwing = Math.sin(t.runPhase) * 14;
  const flash = t.invuln > 0 && Math.floor(time * 12) % 2 === 0;
  ctx.save();
  ctx.translate(t.x, t.y);
  if (t.dashing > 0) ctx.rotate(-0.08);
  if (flash) ctx.globalAlpha = 0.45;
  // Legs.
  ctx.strokeStyle = '#e07b39';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  if (air) {
    ctx.beginPath();
    ctx.moveTo(-6, -26);
    ctx.lineTo(-12, -6);
    ctx.moveTo(6, -26);
    ctx.lineTo(12, -10);
    ctx.stroke();
  } else if (sliding) {
    ctx.beginPath();
    ctx.moveTo(-8, -20);
    ctx.lineTo(14, -4);
    ctx.moveTo(8, -20);
    ctx.lineTo(26, -4);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-6, -28);
    ctx.lineTo(-6 + legSwing, -2);
    ctx.moveTo(6, -28);
    ctx.lineTo(6 - legSwing, -2);
    ctx.stroke();
  }
  // Tail fan.
  ctx.fillStyle = '#6b3f1d';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-26, -52);
    ctx.rotate(-0.5 + i * 0.32);
    ctx.beginPath();
    ctx.ellipse(0, -22, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.ellipse(0, sliding ? -22 : -44, sliding ? 40 : 34, sliding ? 20 : 30, sliding ? -0.15 : 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  const flap = air ? Math.sin(time * 16) * 0.5 : Math.sin(t.runPhase) * 0.18;
  ctx.fillStyle = '#6b3f1d';
  ctx.save();
  ctx.translate(-4, sliding ? -24 : -46);
  ctx.rotate(flap);
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 11, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Neck + head.
  ctx.fillStyle = '#a06a33';
  ctx.fillRect(16, sliding ? -46 : -72, 12, 30);
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.arc(24, sliding ? -50 : -76, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beak + wattle.
  ctx.fillStyle = '#ff9f1c';
  ctx.beginPath();
  ctx.moveTo(34, -80);
  ctx.lineTo(48, -74);
  ctx.lineTo(34, -70);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d43d2a';
  ctx.beginPath();
  ctx.ellipse(30, -64, 4, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(28, -80, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(30, -80, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFarmer(ctx, f, turkeyX, time) {
  const x = turkeyX - f.gap;
  if (x < -140) return;
  const swing = Math.sin(f.runPhase) * 16;
  ctx.save();
  ctx.translate(x, GROUND_Y);
  if (f.lunge > 0) ctx.rotate(0.06);
  // Legs (overalls).
  ctx.strokeStyle = '#2b4c7e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + swing, -2);
  ctx.moveTo(4, -52);
  ctx.lineTo(4 - swing, -2);
  ctx.stroke();
  // Torso: red plaid shirt.
  ctx.fillStyle = '#c0392b';
  rr(ctx, -16, -104, 34, 56, 8);
  ctx.fill();
  ctx.strokeStyle = '#7e2a1e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -84);
  ctx.lineTo(18, -84);
  ctx.moveTo(-16, -66);
  ctx.lineTo(18, -66);
  ctx.stroke();
  // Overalls straps.
  ctx.fillStyle = '#2b4c7e';
  ctx.fillRect(-12, -104, 6, 26);
  ctx.fillRect(6, -104, 6, 26);
  // Arm + pitchfork.
  ctx.strokeStyle = '#e8b88a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(10, -92);
  ctx.lineTo(34, -76 + Math.sin(f.runPhase) * 4);
  ctx.stroke();
  ctx.strokeStyle = '#8a6b3f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(30, -110);
  ctx.lineTo(44, -52);
  ctx.stroke();
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(44 + i * 6, -52);
    ctx.lineTo(48 + i * 6, -34);
    ctx.stroke();
  }
  // Head + straw hat.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(4, -118, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(4, -128, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(4, -130, 11, Math.PI, 0);
  ctx.fill();
  // Angry eye + moustache.
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(12, -120, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a20';
  ctx.fillRect(6, -110, 12, 3);
  ctx.restore();
}

function drawParticles(ctx, list) {
  for (const p of list) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    if (p.shape === 'feather') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot || 0);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 0.5, p.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (p.shape === 'rect') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot || 0);
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, g) {
  ctx.fillStyle = 'rgba(20,16,8,0.55)';
  rr(ctx, 16, 14, 560, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('SCORE ' + Math.floor(g.score), 32, 44);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(g.distanceM.toFixed(0) + ' m', 32, 68);
  // Lives as feathers.
  for (let i = 0; i < 3; i++) {
    const lx = 330 + i * 34;
    ctx.fillStyle = i < g.lives ? '#ffd23f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(lx, 40, 8, 15, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stage + speed on the right.
  ctx.fillStyle = 'rgba(20,16,8,0.55)';
  rr(ctx, VIEW_W - 340, 14, 324, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.textAlign = 'right';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(g.stage.name, VIEW_W - 32, 42);
  ctx.fillStyle = '#fff';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(Math.round(g.speed * 0.06) + ' km/h   BEST ' + g.best, VIEW_W - 32, 66);
  // Farmer proximity bar.
  ctx.fillStyle = 'rgba(20,16,8,0.55)';
  rr(ctx, 16, 88, 220, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#ff5a5a';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 26, 108);
  const frac = 1 - g.farmerGap / 195;
  ctx.fillStyle = frac > 0.75 ? '#ff2e2e' : '#ffb347';
  rr(ctx, 104, 94, 100 * frac, 18, 5);
  ctx.fill();
  if (g.farmerClose) {
    ctx.fillStyle = '#ff2e2e';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FARMER CLOSE!', VIEW_W / 2, 140);
  }
  if (g.banner) {
    ctx.fillStyle = 'rgba(20,16,8,0.6)';
    rr(ctx, VIEW_W / 2 - 210, 180, 420, 56, 12);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(g.banner, VIEW_W / 2, 218);
  }
}

function drawTitle(ctx, g, time) {
  ctx.fillStyle = 'rgba(30,20,8,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 92px system-ui, sans-serif';
  ctx.fillText('GOBBLE RUN', VIEW_W / 2, 240);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText('The Great Turkey Escape', VIEW_W / 2, 296);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillStyle = '#ffeecf';
  ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', VIEW_W / 2, 340);
  ctx.fillText('Outrun him from the farmyard, through the barn, out the kitchen window.', VIEW_W / 2, 372);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('SPACE / W jump      S / ↓ slide      SHIFT dash', VIEW_W / 2, 440);
  ctx.fillText('Corn +10   Golden feather +50   Haystacks hide you', VIEW_W / 2, 474);
  const blink = 0.6 + 0.4 * Math.sin(time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('CLICK OR PRESS SPACE TO START', VIEW_W / 2, 560);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffeecf';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('P pause    M mute    R restart', VIEW_W / 2, 610);
}

function drawEnd(ctx, g, time) {
  ctx.fillStyle = g.state === 'escaped' ? 'rgba(20,50,20,0.55)' : 'rgba(50,10,10,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  if (g.state === 'escaped') {
    ctx.fillStyle = '#7dff5a';
    ctx.font = 'bold 84px system-ui, sans-serif';
    ctx.fillText('ESCAPED!', VIEW_W / 2, 260);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('Out the kitchen window and into the wild. Free at last!', VIEW_W / 2, 320);
  } else {
    ctx.fillStyle = '#ff5a5a';
    ctx.font = 'bold 84px system-ui, sans-serif';
    ctx.fillText('CAUGHT!', VIEW_W / 2, 260);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('The farmer got you. Dinner is served... almost.', VIEW_W / 2, 320);
  }
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText('SCORE ' + Math.floor(g.score), VIEW_W / 2, 400);
  ctx.fillStyle = '#fff';
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText(g.distanceM.toFixed(0) + ' m   •   ' + g.corn + ' corn   •   ' + g.feathers + ' feathers', VIEW_W / 2, 448);
  if (g.state === 'escaped') {
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText('★'.repeat(g.stars) + '☆'.repeat(3 - g.stars), VIEW_W / 2, 500);
  }
  const blink = 0.6 + 0.4 * Math.sin(time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW_W / 2, 580);
  ctx.globalAlpha = 1;
}

export function render(ctx, g, time) {
  const stage = stageAt(g.distanceM);
  const scroll = g.distanceM * PX_PER_M;
  drawSky(ctx, stage, scroll);
  if (stage.name === 'FARMYARD') drawFarmyard(ctx, scroll);
  else if (stage.name === 'THE BARN') drawBarn(ctx, scroll);
  else drawKitchen(ctx, scroll);
  drawGround(ctx, stage, scroll, g.distanceM);

  // Entities.
  for (const e of g.world.entities) {
    if (e.kind === 'hay') drawHay(ctx, e.x);
    else if (e.kind === 'fence') drawFence(ctx, e.x);
    else if (e.kind === 'beam') drawBeam(ctx, e.x);
    else if (e.kind === 'oven') drawOven(ctx, e.x);
    else if (e.kind === 'pin') drawPin(ctx, e.x);
    else if (e.kind === 'haystack') drawHaystack(ctx, e.x);
    else if (e.kind === 'knife') drawKnife(ctx, e, time);
    else if (e.kind === 'corn') drawCorn(ctx, e.x, e.y, e.bob);
    else if (e.kind === 'feather') drawFeather(ctx, e.x, e.y, e.bob);
    else if (e.kind === 'heart') drawHeart(ctx, e.x, e.y, e.bob);
  }

  drawParticles(ctx, g.particles);
  if (g.state === 'playing' || g.state === 'paused' || g.state === 'caught') {
    drawFarmer(ctx, g.farmer, g.turkey.x, time);
  }
  drawTurkey(ctx, g.turkey, time); // the player is always on top of the farmer
  if (g.state === 'playing' || g.state === 'paused') drawHud(ctx, g);

  if (g.state === 'title') drawTitle(ctx, g, time);
  else if (g.state === 'paused') {
    ctx.fillStyle = 'rgba(20,16,8,0.5)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW_W / 2, 380);
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText('P to resume', VIEW_W / 2, 430);
  } else if (g.state === 'caught' || g.state === 'escaped') {
    drawEnd(ctx, g, time);
  }
}
