class FlowerEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.width = canvas.width;
    this.height = canvas.height;
    this.flowers = [];
    this.gathering = false;
    this.active = true;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
  }

  syncSize(width, height) {
    this.width = width;
    this.height = height;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  spawn(count = 1) {
    for (let i = 0; i < count; i++) {
      this.flowers.push({
        x: Math.random() * this.width,
        y: -20 - Math.random() * this.height * .25,
        vx: (Math.random() - .5) * .45,
        vy: .25 + Math.random() * .65,
        size: 3 + Math.random() * 8,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - .5) * .06,
        phase: Math.random() * Math.PI * 2,
        depth: .55 + Math.random() * .75,
        life: 1,
        kind: Math.random() > .82 ? "rose" : (Math.random() > .68 ? "flower" : "petal"),
        spinX: (Math.random() - .5) * .05,
        spinY: (Math.random() - .5) * .05
      });
    }
  }

  beginGather() {
    this.gathering = true;
  }

  stop() {
    this.active = false;
  }

  spray(side = "both", count = 12) {
    for (let i = 0; i < count; i++) {
      const left = side === "left" || (side === "both" && i % 2 === 0);
      this.flowers.push({
        x: left ? -20 : this.width + 20,
        y: this.height * (.18 + Math.random() * .72),
        vx: (left ? 1 : -1) * (.5 + Math.random() * 1.2),
        vy: -.55 + Math.random() * 1.1,
        size: 4 + Math.random() * 9,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - .5) * .08,
        spinX: (Math.random() - .5) * .05,
        spinY: (Math.random() - .5) * .05,
        phase: Math.random() * Math.PI * 2,
        depth: .7 + Math.random() * .8,
        life: 1,
        kind: Math.random() > .72 ? "flower" : (Math.random() > .55 ? "rose" : "petal")
      });
    }
  }

  reset() {
    this.flowers.length = 0;
    this.gathering = false;
    this.active = true;
  }

  update() {
    if (!this.active) return;
    const limit = this.width < 700 ? 55 : 90;
    if (this.flowers.length < limit && Math.random() < (this.gathering ? .08 : .18)) this.spawn(this.gathering ? 1 : 2);
    this.ctx.save();
    this.ctx.globalCompositeOperation = "lighter";
    for (let i = this.flowers.length - 1; i >= 0; i--) {
      const f = this.flowers[i];
      if (this.gathering) {
        const cx = this.width / 2;
        const cy = this.height / 2;
        f.vx += (cx - f.x) * .0018;
        f.vy += (cy - f.y) * .0018;
        f.vx *= .985;
        f.vy *= .985;
        f.life *= .991;
        if (Math.abs(f.x - cx) < 28 && Math.abs(f.y - cy) < 28) f.life = 0;
      } else {
        f.phase += .018;
        f.vx += Math.sin(f.phase) * .008;
        f.vy += .002;
        f.life = 1;
        if (f.y > this.height + 30) f.life = 0;
      }
      f.x += f.vx * f.depth;
      f.y += f.vy * f.depth;
      f.angle += f.spin;

      if (f.life <= 0) {
        this.flowers.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.translate(f.x, f.y);
      this.ctx.rotate(f.angle);
      this.ctx.globalAlpha = Math.min(.9, f.life);
      if (f.kind === "petal") {
        this.ctx.fillStyle = "#ef9dab";
        this.ctx.beginPath();
        this.ctx.moveTo(0, -f.size);
        this.ctx.bezierCurveTo(f.size * .9, -f.size * .7, f.size, f.size * .7, 0, f.size);
        this.ctx.bezierCurveTo(-f.size * .7, f.size * .35, -f.size * .6, -f.size * .7, 0, -f.size);
        this.ctx.fill();
      } else if (f.kind === "rose") {
        this.ctx.fillStyle = "#ef8fa4";
        for (let j = 0; j < 6; j++) {
          this.ctx.save();
          this.ctx.rotate(j * Math.PI / 3);
          this.ctx.beginPath();
          this.ctx.ellipse(f.size * .55, 0, f.size * .48, f.size * .28, 0, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.restore();
        }
        this.ctx.fillStyle = "#ffd0d8";
        this.ctx.beginPath();
        this.ctx.arc(0, 0, f.size * .22, 0, Math.PI * 2);
        this.ctx.fill();
      } else {
        this.ctx.strokeStyle = "#ffe6a4";
        this.ctx.fillStyle = "#ffd99a";
        for (let j = 0; j < 5; j++) {
          this.ctx.rotate(Math.PI * 2 / 5);
          this.ctx.beginPath();
          this.ctx.ellipse(f.size * .8, 0, f.size * .7, f.size * .28, 0, 0, Math.PI * 2);
          this.ctx.fill();
        }
        this.ctx.fillStyle = "#fff2bd";
        this.ctx.beginPath();
        this.ctx.arc(0, 0, f.size * .25, 0, Math.PI * 2);
        this.ctx.fill();
      }
      this.ctx.restore();
    }
    this.ctx.restore();
  }
}
