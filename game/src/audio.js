// ECLIPSE — audio. All sounds are synthesised with WebAudio: no audio files.
// Rain is filtered noise, footsteps change with the floor, doors creak slowly.
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.rainGain = null;
    this.droneGain = null;
    this.humGain = null;
    this.humOsc = null;
    this.ambient = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.startAmbient();
  }

  setMuted(m) {
    this.muted = m;
    if (this.ctx) this.ctx.suspend();
    if (!m && this.ctx) this.ctx.resume();
  }

  setAmbient(kind) {
    if (!this.ctx || this.ambient === kind) return;
    this.ambient = kind;
    const t = this.ctx.currentTime;
    // Rain only outside; the drone is the house itself, quieter in the library.
    // The forest gets a thinner rain, and the church is silent but for the wind.
    if (this.rainGain) this.rainGain.gain.linearRampToValueAtTime(kind === 'rain' ? 0.05 : kind === 'forest' ? 0.03 : 0.0, t + 1.2);
    const droneLevel = { rain: 0.02, house: 0.035, library: 0.018, hospital: 0.02, lab: 0.025, forest: 0.02, church: 0.015 }[kind] ?? 0.02;
    if (this.droneGain) this.droneGain.gain.linearRampToValueAtTime(droneLevel, t + 1.2);
    // The hospital hums with fluorescent lamps (120 Hz); the laboratory hums
    // with a machine (42 Hz). Everywhere else the hum is silent.
    if (this.humGain && this.humOsc) {
      const humLevel = kind === 'hospital' ? 0.028 : kind === 'lab' ? 0.045 : 0.0;
      this.humOsc.frequency.linearRampToValueAtTime(kind === 'hospital' ? 120 : 42, t + 1.2);
      this.humGain.gain.linearRampToValueAtTime(humLevel, t + 1.2);
    }
  }

  startAmbient() {
    const ctx = this.ctx;
    // Rain: brown-ish noise through a low-pass, with a slow swell.
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = buf;
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'lowpass';
    rainFilter.frequency.value = 900;
    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0.05;
    rainSrc.connect(rainFilter);
    rainFilter.connect(this.rainGain);
    this.rainGain.connect(ctx.destination);
    rainSrc.start();
    // Low drone: two detuned sines an octave apart, very quiet.
    this.droneGain = ctx.createGain();
    this.droneGain.gain.value = 0.02;
    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.value = 55;
    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = 55.7;
    o1.connect(this.droneGain);
    o2.connect(this.droneGain);
    this.droneGain.connect(ctx.destination);
    o1.start();
    o2.start();
    // Hum: one sawtooth through a low-pass, silent until a room needs it —
    // fluorescent lamps in the hospital, the machine in the laboratory.
    this.humGain = ctx.createGain();
    this.humGain.gain.value = 0.0;
    this.humOsc = ctx.createOscillator();
    this.humOsc.type = 'sawtooth';
    this.humOsc.frequency.value = 120;
    const humFilter = ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.value = 320;
    this.humOsc.connect(humFilter);
    humFilter.connect(this.humGain);
    this.humGain.connect(ctx.destination);
    this.humOsc.start();
    this.ambient = 'rain';
  }

  blip(freq, dur, type, vol, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol || 0.12, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(this.ctx.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  noiseBurst(dur, filterFreq, vol, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = filterFreq;
    f.Q.value = 0.8;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(f);
    f.connect(g);
    g.connect(this.ctx.destination);
    src.start(t0);
  }

  footstep(surface) {
    if (!this.ctx || this.muted) return;
    // Gravel crunches high, wood thuds low, stone clicks mid.
    if (surface === 'gravel') this.noiseBurst(0.09, 2400, 0.10);
    else if (surface === 'wood') { this.noiseBurst(0.08, 320, 0.16); this.blip(95, 0.07, 'sine', 0.10); }
    else this.noiseBurst(0.06, 900, 0.12);
  }

  doorCreak() {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(140, t0);
    o.frequency.linearRampToValueAtTime(90, t0 + 0.5);
    o.frequency.linearRampToValueAtTime(170, t0 + 0.9);
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 500;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.05, t0 + 0.15);
    g.gain.linearRampToValueAtTime(0.0, t0 + 0.95);
    o.connect(f);
    f.connect(g);
    g.connect(this.ctx.destination);
    o.start(t0);
    o.stop(t0 + 1.0);
  }

  pageTurn() { this.noiseBurst(0.16, 1800, 0.10); this.noiseBurst(0.12, 2600, 0.06, 0.08); }
  take() { this.blip(660, 0.09, 'sine', 0.10); this.blip(880, 0.12, 'sine', 0.08, 0.07); }
  safeClick() { this.blip(1400, 0.03, 'square', 0.06); }
  safeClunk() { this.blip(120, 0.25, 'sine', 0.22); this.noiseBurst(0.12, 300, 0.14, 0.02); }
  wrong() { this.blip(220, 0.18, 'sine', 0.12); this.blip(185, 0.22, 'sine', 0.12, 0.14); }
  chime() { this.blip(523, 0.5, 'sine', 0.10); this.blip(784, 0.7, 'sine', 0.08, 0.12); this.blip(1046, 0.9, 'sine', 0.06, 0.24); }
  unlock() { this.safeClunk(); this.chime(); }
  thunder() {
    if (!this.ctx || this.muted) return;
    this.noiseBurst(1.4, 120, 0.20);
    this.noiseBurst(0.9, 90, 0.14, 0.25);
  }
}
