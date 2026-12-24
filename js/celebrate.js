'use strict';

/* ---------- protein goal celebration ---------- */

const CONFETTI_COLORS = ['#ec4899', '#fb7185', '#f472b6', '#facc15', '#a78bfa', '#34d399', '#60a5fa', '#ffffff'];
let confettiFrame = 0;

function proteinGoalReached(before, after) {
  const target = Number(settings.targets.protein) || 0;
  const beforeProtein = typeof before === 'number' ? before : Number(before && before.protein) || 0;
  const afterProtein = typeof after === 'number' ? after : Number(after && after.protein) || 0;
  return target > 0 && beforeProtein < target && afterProtein >= target;
}

function launchConfetti(originEl) {
  const canvas = el.confetti;
  if (!canvas || !canvas.getContext) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (confettiFrame) cancelAnimationFrame(confettiFrame);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const rect = originEl && originEl.getBoundingClientRect ? originEl.getBoundingClientRect() : null;
  const ox = rect && rect.width ? rect.left + rect.width / 2 : width / 2;
  const oy = rect && rect.height ? rect.top + rect.height / 2 : height / 2;
  const pieces = [];
  for (let i = 0; i < 90; i += 1) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.95;
    const speed = 4.5 + Math.random() * 8;
    pieces.push({
      x: ox + (Math.random() - 0.5) * 36,
      y: oy + (Math.random() - 0.5) * 10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      gravity: 0.22 + Math.random() * 0.1,
      drag: 0.992,
      size: 5 + Math.random() * 6,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rot: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
      round: Math.random() < 0.35,
      life: 0,
      maxLife: 80 + Math.random() * 40,
    });
  }

  canvas.classList.add('active');
  let last = 0;
  const finish = () => {
    confettiFrame = 0;
    canvas.classList.remove('active');
    ctx.clearRect(0, 0, width, height);
  };
  const tick = (now) => {
    const dt = last ? Math.min(32, now - last) / 16.67 : 1;
    last = now;
    ctx.clearRect(0, 0, width, height);
    let alive = false;
    pieces.forEach((p) => {
      p.life += dt;
      if (p.life > p.maxLife || p.y > height + 30) return;
      alive = true;
      const damp = Math.pow(p.drag, dt);
      p.vx *= damp;
      p.vy = p.vy * damp + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, Math.min(1, (p.maxLife - p.life) / 18));
      ctx.fillStyle = p.color;
      if (p.round) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
      }
      ctx.restore();
    });
    if (alive) confettiFrame = requestAnimationFrame(tick);
    else finish();
  };
  confettiFrame = requestAnimationFrame(tick);
}

function celebrateProtein(before, after) {
  if (!proteinGoalReached(before, after)) return false;
  launchConfetti(el.meterPro);
  return true;
}
