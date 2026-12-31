class AudioManager {
  constructor() {
    this.context = null;
    this.master = null;
    this.enabled = false;
  }

  async ensure() {
    if (!this.context) {
      this.context = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.context.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.context.destination);
    }
    if (this.context.state === "suspended") await this.context.resume();
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }

  setVolume(value) {
    if (this.master) this.master.gain.setTargetAtTime(value, this.context.currentTime, .08);
  }

  async tone(frequency, duration = .12, volume = .08, type = "sine", delay = 0) {
    if (!this.enabled) return;
    await this.ensure();
    const now = this.context.currentTime + delay;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + .03);
  }

  countdown() {
    this.tone(330, .16, .12, "triangle");
  }

  burst() {
    this.tone(60, .32, .16, "sawtooth");
    this.tone(120, .22, .06, "triangle", .06);
  }

  magic() {
    [523, 659, 784, 1047].forEach((n, i) => this.tone(n, .7, .055, "sine", i * .12));
  }
}
