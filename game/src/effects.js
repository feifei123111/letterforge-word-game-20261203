// Effects: the ember burst when a word is forged, and the floating score text that rises
// off the board. Both live on one canvas laid over the stage. Particles are plain data, so a
// screenshot scene can stage a burst at fixed positions and a fixed age, deterministically.
const EMBER_COLORS = ['#ffc93c', '#ff9a3c', '#ff6b35', '#ffe9a8', '#fff6dd'];
const EMBER_GRAVITY = 340;
const EMBER_DRAG = 0.92;

export class Effects {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.floaters = [];
    this.resize();
  }

  /** Match the canvas to its displayed size (CSS pixels; screenshots render at 1x). */
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.max(1, Math.round(rect.width));
    this.canvas.height = Math.max(1, Math.round(rect.height));
  }

  /** A burst of embers at (x, y): `count` sparks with speeds and angles from `rng`. */
  burst(x, y, count = 26, rng = Math.random) {
    for (let i = 0; i < count; i += 1) {
      const angle = rng() * Math.PI * 2;
      const speed = 60 + rng() * 260;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 90,
        life: 0,
        ttl: 0.55 + rng() * 0.75,
        size: 2 + rng() * 3.5,
        color: EMBER_COLORS[Math.floor(rng() * EMBER_COLORS.length)],
      });
    }
  }

  /** A line of text that rises and fades above (x, y): the "+144" over a forged word. */
  floatText(x, y, text, color = '#ffc93c', size = 30) {
    this.floaters.push({ x, y, text, color, size, life: 0, ttl: 1.15 });
  }

  /** Advance every particle and floater by dt seconds, dropping the spent ones. */
  update(dt) {
    const drag = Math.pow(EMBER_DRAG, dt * 60);
    for (const p of this.particles) {
      p.life += dt;
      p.vx *= drag;
      p.vy = p.vy * drag + EMBER_GRAVITY * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.particles = this.particles.filter((p) => p.life < p.ttl);
    for (const f of this.floaters) {
      f.life += dt;
      f.y -= 44 * dt;
    }
    this.floaters = this.floaters.filter((f) => f.life < f.ttl);
  }

  /** Paint the current frame: embers as glowing dots, floaters as bold outlined text. */
  draw() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of this.particles) {
      const fade = 1 - p.life / p.ttl;
      ctx.globalAlpha = Math.max(0, fade);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.5 + fade * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    for (const f of this.floaters) {
      const fade = 1 - f.life / f.ttl;
      ctx.globalAlpha = Math.max(0, Math.min(1, fade * 1.6));
      ctx.font = `800 ${f.size}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(20, 10, 0, 0.85)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  /** Run the simulation forward in fixed steps and draw once: how a scene freezes a burst. */
  settle(steps, dt) {
    for (let i = 0; i < steps; i += 1) this.update(dt);
    this.draw();
  }
}
