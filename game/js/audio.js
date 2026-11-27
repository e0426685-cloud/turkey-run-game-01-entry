// audio.js — every sound in Gobble Dash is synthesized live with WebAudio.
// No audio files are shipped; each effect is a few oscillators shaped by hand.

export const SoundBank = {
  ctx: null,
  muted: false,
  musicOn: true,
  musicStep: 0,

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  },

  setMuted(m) { this.muted = m; },

  tone(freq, dur, type, vol, slideTo, delay) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  },

  // The turkey's signature: two quick low gobbles.
  gobble() {
    this.tone(320, 0.09, "square", 0.10, 180);
    this.tone(280, 0.09, "square", 0.10, 160, 0.11);
    this.tone(360, 0.07, "square", 0.08, 220, 0.22);
  },

  jump() { this.tone(300, 0.18, "sine", 0.14, 620); },

  corn() {
    this.tone(880, 0.08, "triangle", 0.14);
    this.tone(1318, 0.12, "triangle", 0.12, null, 0.07);
  },

  alarm() {
    this.tone(520, 0.12, "sawtooth", 0.12, 780);
    this.tone(520, 0.12, "sawtooth", 0.12, 780, 0.16);
  },

  thud() { this.tone(140, 0.22, "sine", 0.22, 55); },

  hide() { this.tone(420, 0.16, "triangle", 0.10, 240); },

  click() { this.tone(700, 0.05, "square", 0.07); },

  caught() {
    this.tone(392, 0.22, "sawtooth", 0.14, 370);
    this.tone(311, 0.22, "sawtooth", 0.14, 290, 0.22);
    this.tone(233, 0.5, "sawtooth", 0.15, 110, 0.44);
  },

  fanfare() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => this.tone(n, 0.22, "triangle", 0.14, null, i * 0.13));
    this.tone(1319, 0.5, "triangle", 0.12, null, 0.55);
  },

  // A cheerful plucked loop: one short note per beat, called from the main loop.
  // The phrase alternates every pass so the tune does not wear out its welcome.
  musicTick() {
    if (!this.musicOn || this.muted) return;
    const phraseA = [262, 330, 392, 523, 392, 330, 294, 392];
    const phraseB = [330, 392, 523, 659, 523, 392, 440, 392];
    const phrase = Math.floor(this.musicStep / phraseA.length) % 2 === 0 ? phraseA : phraseB;
    const note = phrase[this.musicStep % phrase.length];
    this.tone(note, 0.16, "triangle", 0.045);
    this.musicStep += 1;
  },
};
