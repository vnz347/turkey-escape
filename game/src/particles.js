// Lightweight particles: feathers, dust, sparkles and escape confetti.
export function createParticles() {
  return [];
}

export function puff(list, x, y, n, color) {
  for (let i = 0; i < n; i++) {
    list.push({
      x, y,
      vx: (Math.random() - 0.5) * 260,
      vy: -Math.random() * 220 - 40,
      life: 0.5 + Math.random() * 0.5,
      max: 1,
      size: 3 + Math.random() * 5,
      color: color || '#fff',
      shape: 'dot',
    });
  }
}

export function featherBurst(list, x, y, n) {
  for (let i = 0; i < n; i++) {
    list.push({
      x, y,
      vx: (Math.random() - 0.5) * 320,
      vy: -Math.random() * 260 - 60,
      life: 0.8 + Math.random() * 0.7,
      max: 1.5,
      size: 7 + Math.random() * 6,
      color: i % 3 === 0 ? '#8b5a2b' : (i % 3 === 1 ? '#d9a05b' : '#f5e6c8'),
      shape: 'feather',
      rot: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 8,
    });
  }
}

export function confetti(list, x, y, n) {
  const colors = ['#ff5a5a', '#ffd23f', '#3fa7ff', '#7dff5a', '#ff8fd1', '#fff'];
  for (let i = 0; i < n; i++) {
    list.push({
      x: x + (Math.random() - 0.5) * 500,
      y: y - Math.random() * 200,
      vx: (Math.random() - 0.5) * 90,
      vy: 60 + Math.random() * 120,
      life: 1.6 + Math.random(),
      max: 2.6,
      size: 5 + Math.random() * 6,
      color: colors[i % colors.length],
      shape: 'rect',
      rot: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 10,
    });
  }
}

export function updateParticles(list, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.life -= dt;
    if (p.life <= 0) { list.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 500 * dt;
    if (p.rot !== undefined) p.rot += p.vr * dt;
  }
}
