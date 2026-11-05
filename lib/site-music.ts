/**
 * "Cordova": the site's original instrumental soundtrack, composed in code
 * with the Web Audio API (no audio files to download or license).
 *
 * Bright and uplifting like a tourism film, but still the app's: D major,
 * 104 BPM, the feel-good I–V–vi–IV progression (D – A – Bm – G), a sunny
 * marimba melody, strummed chords, a warm pad, a walking bass, a light
 * shaker, kick and finger snaps, and now and then the app's sonar "ping".
 */

const BPM = 104;
const BEAT = 60 / BPM;
const EIGHTH = BEAT / 2;
const BAR = BEAT * 4;
const BARS_PER_CHORD = 2;

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

// D – A – Bm – G. Bass roots, strum voicings (MIDI numbers).
const CHORDS = [
  { bass: [38, 45], strum: [62, 66, 69, 74] }, // D
  { bass: [33, 40], strum: [61, 64, 69, 73] }, // A
  { bass: [35, 42], strum: [62, 66, 71, 74] }, // Bm
  { bass: [31, 38], strum: [62, 67, 71, 74] }, // G
] as const;

// Marimba melody: [MIDI note, start in eighths within the chord's 2 bars, length in eighths].
const MELODY_A: readonly (readonly [number, number, number])[][] = [
  [[78, 0, 1], [81, 1, 1], [83, 2, 2], [81, 4, 1], [78, 5, 1], [76, 6, 2], [74, 8, 4], [76, 13, 1], [78, 14, 2]],
  [[76, 0, 1], [78, 1, 1], [81, 2, 2], [85, 4, 2], [83, 6, 2], [81, 8, 6]],
  [[86, 0, 2], [85, 2, 1], [83, 3, 1], [81, 4, 2], [78, 6, 2], [81, 8, 2], [83, 10, 4]],
  [[83, 0, 1], [81, 1, 1], [79, 2, 2], [78, 4, 2], [76, 6, 2], [78, 8, 2], [81, 10, 4], [76, 14, 2]],
];
// Second time round the tune lifts and resolves home.
const MELODY_B: readonly (readonly [number, number, number])[][] = [
  [[81, 0, 2], [83, 2, 1], [85, 3, 1], [86, 4, 4], [85, 8, 2], [83, 10, 2], [81, 12, 4]],
  [[85, 0, 2], [83, 2, 2], [81, 4, 2], [78, 6, 2], [81, 8, 4], [76, 12, 4]],
  [[83, 0, 1], [85, 1, 1], [86, 2, 2], [88, 4, 2], [86, 6, 2], [83, 8, 4], [81, 12, 4]],
  [[79, 0, 2], [81, 2, 2], [83, 4, 2], [81, 6, 2], [78, 8, 2], [76, 10, 2], [74, 12, 4]],
];

const SECTION = CHORDS.length * BARS_PER_CHORD * BAR;
const LOOP = SECTION * 2;

export class SiteMusic {
  private ctx: AudioContext;
  private master: GainNode;
  private bus: GainNode;
  private noise: AudioBuffer;
  private timer = 0;
  private playing = false;

  constructor() {
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    // Gentle glue so the mix never gets harsh.
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    this.master.connect(comp).connect(this.ctx.destination);

    // A bright room: dry signal plus a medium reverb.
    this.bus = this.ctx.createGain();
    const dry = this.ctx.createGain();
    dry.gain.value = 0.8;
    const wet = this.ctx.createGain();
    wet.gain.value = 0.3;
    const verb = this.ctx.createConvolver();
    verb.buffer = this.impulse(2.4);
    this.bus.connect(dry).connect(this.master);
    this.bus.connect(verb).connect(wet).connect(this.master);

    this.noise = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * 0.5), this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  get isPlaying() {
    return this.playing;
  }

  /** True once the browser actually lets sound out (not blocked by autoplay rules). */
  get isRunning() {
    return this.playing && this.ctx.state === "running";
  }

  private impulse(seconds: number): AudioBuffer {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.5);
    }
    return buf;
  }

  /** Starts (or resumes) the music with a fade in. Call from a click or key press when possible. */
  async play(): Promise<void> {
    if (this.ctx.state !== "running") await this.ctx.resume().catch(() => {});
    if (!this.playing) {
      this.playing = true;
      this.scheduleLoop(this.ctx.currentTime + 0.1);
    }
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setValueAtTime(this.master.gain.value, t);
    this.master.gain.linearRampToValueAtTime(0.2, t + 3);
  }

  /** Fades out and stops. */
  stop(): void {
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setValueAtTime(this.master.gain.value, t);
    this.master.gain.linearRampToValueAtTime(0, t + 1.2);
    this.playing = false;
    window.clearTimeout(this.timer);
    window.setTimeout(() => {
      if (!this.playing) void this.ctx.suspend().catch(() => {});
    }, 1400);
  }

  /** Pauses while the tab is hidden; resumes when it comes back. */
  setHidden(hidden: boolean): void {
    if (!this.playing) return;
    if (hidden) void this.ctx.suspend().catch(() => {});
    else void this.ctx.resume().catch(() => {});
  }

  private scheduleLoop(start: number): void {
    [MELODY_A, MELODY_B].forEach((melody, half) => {
      CHORDS.forEach((chord, c) => {
        const t0 = start + half * SECTION + c * BARS_PER_CHORD * BAR;
        const len = BARS_PER_CHORD * BAR;
        this.pad(chord.strum, t0, len);
        for (let bar = 0; bar < BARS_PER_CHORD; bar++) {
          const tb = t0 + bar * BAR;
          // Walking bass: root on 1, fifth on the "and" of 2, root again on 3.
          this.bass(chord.bass[0], tb, BEAT * 1.4);
          this.bass(chord.bass[1], tb + BEAT * 1.5, BEAT * 0.8);
          this.bass(chord.bass[0], tb + BEAT * 2, BEAT * 1.6);
          // Strummed chords on 1, the "and" of 2, and 4: down, up, down.
          this.strum(chord.strum, tb, true);
          this.strum(chord.strum, tb + BEAT * 1.5, false);
          this.strum(chord.strum, tb + BEAT * 3, true);
          // Light groove: kick on 1 and 3, finger snaps on 2 and 4, shaker in eighths.
          this.kick(tb);
          this.kick(tb + BEAT * 2);
          this.snap(tb + BEAT);
          this.snap(tb + BEAT * 3);
          for (let e = 0; e < 8; e++) this.shaker(tb + e * EIGHTH, e % 2 ? 0.018 : 0.03);
        }
        for (const [note, at, dur] of melody[c]) this.marimba(note, t0 + at * EIGHTH, dur * EIGHTH);
        // The app's sonar ping, once every four bars.
        if (c % 2 === 0) this.ping(t0 + BEAT * 3.5);
      });
    });
    // Queue the next loop shortly before this one ends.
    const ms = (start + LOOP - this.ctx.currentTime - 1.5) * 1000;
    this.timer = window.setTimeout(() => {
      if (this.playing) this.scheduleLoop(start + LOOP);
    }, Math.max(0, ms));
  }

  /** Warm, soft pad under everything. */
  private pad(notes: readonly number[], t: number, len: number): void {
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.025, t + 0.8);
    g.gain.setValueAtTime(0.025, t + len - 0.4);
    g.gain.linearRampToValueAtTime(0, t + len + 0.3);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1400;
    lp.connect(g).connect(this.bus);
    for (const n of notes) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = midi(n - 12);
      o.detune.value = (Math.random() - 0.5) * 12;
      o.connect(lp);
      o.start(t);
      o.stop(t + len + 0.4);
    }
  }

  /** A marimba-like mallet note: a sine with a quick, woody overtone. */
  private marimba(n: number, t: number, len: number): void {
    const ctx = this.ctx;
    const f = midi(n);
    const decay = Math.min(1.2, 0.35 + len);
    for (const [mult, amp, d] of [[1, 0.16, decay], [4, 0.05, 0.12], [10, 0.015, 0.05]] as const) {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = f * mult;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(amp, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(this.bus);
      o.start(t);
      o.stop(t + d + 0.05);
    }
  }

  /** A quick strum: the chord's notes a few milliseconds apart, like a guitar. */
  private strum(notes: readonly number[], t: number, down: boolean): void {
    const ctx = this.ctx;
    const order = down ? notes : [...notes].reverse();
    order.forEach((n, i) => {
      const at = t + i * 0.014;
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = midi(n);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(3200, at);
      lp.frequency.exponentialRampToValueAtTime(900, at + 0.4);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(down ? 0.045 : 0.03, at + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.7);
      o.connect(lp).connect(g).connect(this.bus);
      o.start(at);
      o.stop(at + 0.75);
    });
  }

  private bass(n: number, t: number, len: number): void {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.value = midi(n);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + len + 0.05);
  }

  private kick(t: number): void {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.18);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.32);
  }

  /** Noise through a filter: finger snaps and the shaker. */
  private hit(t: number, type: BiquadFilterType, freq: number, q: number, level: number, len: number, dest: AudioNode): void {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f).connect(g).connect(dest);
    src.start(t, Math.random() * 0.3);
    src.stop(t + len + 0.02);
  }

  private snap(t: number): void {
    this.hit(t, "bandpass", 2200, 2.5, 0.12, 0.12, this.bus);
  }

  private shaker(t: number, level: number): void {
    this.hit(t, "highpass", 7000, 0.7, level, 0.06, this.master);
  }

  /** The app's sonar ping: a pure high tone that rings into the reverb. */
  private ping(t: number): void {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = midi(93);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.03, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    o.connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + 1.7);
  }
}

let instance: SiteMusic | null = null;

/** One shared player; null on the server or in browsers without Web Audio. */
export function getSiteMusic(): SiteMusic | null {
  if (typeof window === "undefined" || typeof AudioContext === "undefined") return null;
  instance ??= new SiteMusic();
  return instance;
}

export const MUSIC_PREF_KEY = "site-music";

/** Music plays unless the visitor turned it off before. Storage failures count as "on". */
export function musicWanted(storage: Pick<Storage, "getItem"> | null): boolean {
  try {
    return storage?.getItem(MUSIC_PREF_KEY) !== "off";
  } catch {
    return true;
  }
}
