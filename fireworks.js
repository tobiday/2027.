class FireworksEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.particles = [];
    this.trails = [];
    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.intensity = "normal";
    this.enabled = true;
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setIntensity(value) { this.intensity = value; }

  secondaryExplosion(x, y, color) {
    for (let i = 0; i < 18; i++) {
      const angle = Math.PI * 2 * i / 18;
      const speed = 1.2 + Math.random() * 1.8;
      this.particles.push({
        x, y, px: x, py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: .7, decay: .018 + Math.random() * .012,
        gravity: .025, color, size: .8 + Math.random(),
        trail: true, secondary: true
      });
    }
  }

  launch(x = this.width * (.2 + Math.random() * .6), y = this.height * (.25 + Math.random() * .35), giant = false) {
    if (!this.enabled) return;
    const colors = giant
      ? ["#ffd98a", "#fff4c2", "#ff8d96", "#b8e0ff", "#ffbd4a"]
      : ["#ffd98a", "#ff9cac", "#a8d8ff", "#fff1aa", "#c79cff", "#ef7f91"];
    const countBase = giant ? 260 : (this.width < 700 ? 55 : 90);
    const count = Math.round(countBase * (this.intensity === "low" ? .65 : 1));
    const shape = Math.floor(Math.random() * 7);
    for (let i = 0; i < count; i++) {
      let angle = (Math.PI * 2 * i) / count + (Math.random() - .5) * .05;
      let speed = (giant ? 4.2 : 2.4) + Math.random() * (giant ? 5.2 : 3.4);
      if (shape === 1) speed *= .65 + Math.sin(i * .8) * .12;
      if (shape === 2) angle = i % 2 ? angle : angle + .035;
      if (shape === 3) speed *= i % 2 ? .72 : 1.18;
      if (shape === 4) {
        const t = i / count * Math.PI * 2;
        speed = (giant ? 5.2 : 3.2) * (1 - Math.sin(t) * .18);
        angle = t;
      }
      if (shape === 5) speed *= .7 + .15 * Math.sin(i * .45);
      if (shape === 6) angle += Math.sin(i * .32) * .09;
      const color = colors[i % colors.length];
      this.particles.push({
        x, y,
        px: x, py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: (giant ? .008 : .012) + Math.random() * .008,
        gravity: .035 + Math.random() * .025,
        color,
        size: .8 + Math.random() * (giant ? 2.3 : 1.7),
        trail: Math.random() > .45
      });
    }
  }

  burst(x, y) {
    this.launch(x, y, false);
  }

  update() {
    if (!this.enabled) return;
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.ctx.globalCompositeOperation = "lighter";

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.px = p.x;
      p.py = p.y;
      p.vx *= .985;
      p.vy = p.vy * .985 + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.globalAlpha = Math.max(0, p.life);
      this.ctx.strokeStyle = p.color;
      this.ctx.fillStyle = p.color;
      this.ctx.lineWidth = p.size;
      if (p.trail) {
        this.ctx.beginPath();
        this.ctx.moveTo(p.px, p.py);
        this.ctx.lineTo(p.x, p.y);
        this.ctx.stroke();
      }
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size * (.6 + p.life * .5), 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.globalAlpha = 1;
    this.ctx.globalCompositeOperation = "source-over";
  }
}
