// Màn hình Intro Animation: chạy tự động rồi chuyển mượt sang màn hình Home.

import { openHome } from './home.js';
import { $ } from './dom.js';

const INTRO_DURATION = 2600; // ms trước khi tự động chuyển sang Home
const EXIT_DURATION = 420;   // ms hiệu ứng chuyển cảnh

const SHOT_STYLES = [
  { color: '#fde047', rgb: '253,224,71',  speed: 520, splash: 26, len: 26 },
  { color: '#fb923c', rgb: '251,146,60',  speed: 340, splash: 48, len: 14 },
  { color: '#38bdf8', rgb: '56,189,248',  speed: 410, splash: 36, len: 18 },
  { color: '#c084fc', rgb: '192,132,252', speed: 760, splash: 30, len: 42 },
];

export function initIntro() {
  const screen = $('start-screen');
  const canvas = $('intro-canvas');
  if (!screen || !canvas) return;

  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  let w = 0, h = 0, dpr = 1;
  let rafId = 0;
  let running = true;
  let dismissed = false;
  let lastT = performance.now();
  let elapsed = 0;
  let shotTimer = 0.45;

  const embers = [];
  const shots = [];
  const bursts = [];
  const sparks = [];

  function spawnEmber(randomY = false) {
    const warm = Math.random() < 0.72;
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h + 10 + Math.random() * 40,
      vx: (Math.random() - 0.5) * 18,
      vy: -(18 + Math.random() * 42),
      r: 1.1 + Math.random() * 2.4,
      a: 0.25 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      rgb: warm ? '251,191,36' : '56,189,248',
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const targetCount = Math.min(68, Math.max(28, Math.floor((w * h) / 22000)));
    while (embers.length < targetCount) embers.push(spawnEmber(true));
    if (embers.length > targetCount) embers.length = targetCount;
  }

  function spawnShot() {
    const st = SHOT_STYLES[Math.floor(Math.random() * SHOT_STYLES.length)];
    const fromLeft = Math.random() < 0.5;
    const sx = fromLeft ? -20 : w + 20;
    const sy = h * (0.14 + Math.random() * 0.72);
    const side = Math.random() < 0.5 ? -1 : 1;
    const tx = w * 0.5 + side * (w * (0.24 + Math.random() * 0.2));
    const ty = h * (0.18 + Math.random() * 0.64);
    const dist = Math.hypot(tx - sx, ty - sy) || 1;
    shots.push({
      x: sx, y: sy,
      vx: ((tx - sx) / dist) * st.speed,
      vy: ((ty - sy) / dist) * st.speed,
      rem: dist,
      st,
    });
  }

  function spawnBurst(x, y, st) {
    bursts.push({ x, y, r: 4, maxR: st.splash, life: 0.55, maxLife: 0.55, rgb: st.rgb });
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.5;
      const spd = 35 + Math.random() * 85;
      sparks.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 1.5 + Math.random() * 1.8,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        color: st.color,
      });
    }
  }

  function drawGridAndRadar(t) {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.46, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.68);
    g.addColorStop(0, 'rgba(30, 58, 118, 0.36)');
    g.addColorStop(0.45, 'rgba(14, 24, 48, 0.22)');
    g.addColorStop(1, 'rgba(7, 11, 22, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const step = 56;
    const ox = ((t * 8) % step + step) % step;
    const oy = ((t * 5) % step + step) % step;
    ctx.strokeStyle = 'rgba(100, 145, 220, 0.065)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = ox - step; x < w + step; x += step) {
      ctx.moveTo(x, 0); ctx.lineTo(x, h);
    }
    for (let y = oy - step; y < h + step; y += step) {
      ctx.moveTo(0, y); ctx.lineTo(w, y);
    }
    ctx.stroke();

    const cx = w * 0.5;
    const cy = h * 0.47;
    const maxR = Math.min(w, h) * 0.56;
    for (let i = 0; i < 3; i++) {
      const prog = (t * 0.22 + i / 3) % 1;
      const rad = 40 + prog * maxR;
      const alpha = (1 - prog) * 0.16;
      ctx.strokeStyle = `rgba(251, 191, 36, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function step(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    elapsed += dt;

    ctx.clearRect(0, 0, w, h);
    drawGridAndRadar(elapsed);

    for (const p of embers) {
      p.x += (p.vx + Math.sin(elapsed * 1.4 + p.phase) * 10) * dt;
      p.y += p.vy * dt;
      if (p.y < -12 || p.x < -20 || p.x > w + 20) Object.assign(p, spawnEmber(false));
      const twinkle = 0.65 + 0.35 * Math.sin(elapsed * 3.2 + p.phase);
      ctx.fillStyle = `rgba(${p.rgb}, ${(p.a * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reducedMotion) {
      shotTimer -= dt;
      if (shotTimer <= 0) {
        spawnShot();
        shotTimer = 0.5 + Math.random() * 0.7;
      }
    }

    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i];
      const move = Math.hypot(s.vx, s.vy) * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rem -= move;

      const sp = s.st.speed;
      const tx = s.x - (s.vx / sp) * s.st.len;
      const ty = s.y - (s.vy / sp) * s.st.len;
      const grad = ctx.createLinearGradient(tx, ty, s.x, s.y);
      grad.addColorStop(0, `rgba(${s.st.rgb}, 0)`);
      grad.addColorStop(1, s.st.color);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2);
      ctx.fill();

      if (s.rem <= 0) {
        spawnBurst(s.x, s.y, s.st);
        shots.splice(i, 1);
      }
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.life -= dt;
      if (b.life <= 0) { bursts.splice(i, 1); continue; }
      const p = 1 - b.life / b.maxLife;
      const rad = b.r + (b.maxR - b.r) * (1 - (1 - p) * (1 - p));
      ctx.strokeStyle = `rgba(${b.rgb}, ${((1 - p) * 0.55).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.life -= dt;
      if (sp.life <= 0) { sparks.splice(i, 1); continue; }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.94;
      sp.vy *= 0.94;
      ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    rafId = requestAnimationFrame(step);
  }

  function cleanup() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  }

  function transitionToHome() {
    if (dismissed) return;
    dismissed = true;
    // Hiện Home sẵn ở lớp dưới (z-index: 98) trước khi Intro (z-index: 100) mờ đi
    // để không bao giờ bị lọt màn hình game phía dưới trong lúc chuyển cảnh.
    openHome();
    if (reducedMotion) {
      cleanup();
      screen.classList.add('hide');
      return;
    }
    requestAnimationFrame(() => {
      screen.classList.add('exiting');
      setTimeout(() => {
        cleanup();
        screen.classList.add('hide');
      }, EXIT_DURATION);
    });
  }

  resize();
  window.addEventListener('resize', resize);

  if (reducedMotion) {
    drawGridAndRadar(0);
    setTimeout(transitionToHome, 600);
  } else {
    rafId = requestAnimationFrame(step);
    setTimeout(transitionToHome, INTRO_DURATION);
  }
}
