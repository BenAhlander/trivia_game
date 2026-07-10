/**
 * §4.4 — tiny synthesized SFX over a single AudioContext. No samples, no
 * network. The context is created lazily and unlocked on the first user
 * gesture (autoplay policy).
 */

interface ToneOpts {
  type?: OscillatorType;
  duration?: number;
  delay?: number;
  gain?: number;
  glideTo?: number;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private enabled = true;

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  /** Call from any user gesture; resumes a suspended context. */
  unlock(): void {
    const ctx = this.ensure();
    if (ctx && ctx.state === 'suspended') void ctx.resume();
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
  }

  private tone(freq: number, opts: ToneOpts = {}): void {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx || !this.master || ctx.state !== 'running') return;
    const { type = 'sine', duration = 0.15, delay = 0, gain = 1, glideTo } = opts;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + duration);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(gain, 0.0002), t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  /** Bright ding — pitch rises a semitone per streak level, capped at +12. */
  correct(streak: number): void {
    const f = 523.25 * Math.pow(2, Math.min(Math.max(streak - 1, 0), 12) / 12);
    this.tone(f, { type: 'triangle', duration: 0.12, gain: 0.9 });
    this.tone(f * 1.5, { type: 'triangle', duration: 0.16, delay: 0.055, gain: 0.55 });
  }

  /** Soft low thud — never harsh. */
  wrong(): void {
    this.tone(150, { type: 'sine', duration: 0.28, gain: 0.7, glideTo: 85 });
  }

  /** Ascending arpeggio for streak milestones; bigger stage = extra note. */
  milestone(stage: number): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const count = Math.min(2 + stage, notes.length);
    for (let i = 0; i < count; i++) {
      this.tone(notes[i], { type: 'triangle', duration: 0.14, delay: i * 0.07, gain: 0.7 });
    }
  }

  /** Filter-sweep style riser for Frenzy. */
  frenzy(): void {
    this.tone(220, { type: 'sawtooth', duration: 0.7, gain: 0.35, glideTo: 1320 });
    this.tone(220 * 1.5, { type: 'sawtooth', duration: 0.7, delay: 0.05, gain: 0.2, glideTo: 1980 });
  }

  /** Sparkle when a Golden Question lands. */
  golden(): void {
    this.tone(1567.98, { type: 'triangle', duration: 0.1, gain: 0.5 });
    this.tone(2093, { type: 'triangle', duration: 0.14, delay: 0.08, gain: 0.4 });
  }

  /** Chirp for +time drops. */
  timeBonus(): void {
    this.tone(880, { type: 'square', duration: 0.09, gain: 0.35, glideTo: 1318.5 });
  }

  /** Countdown tick… */
  tick(): void {
    this.tone(940, { type: 'square', duration: 0.05, gain: 0.25 });
  }

  /** …and GO! */
  go(): void {
    this.tone(783.99, { type: 'triangle', duration: 0.3, gain: 0.9 });
    this.tone(1046.5, { type: 'triangle', duration: 0.35, delay: 0.02, gain: 0.7 });
  }

  /** Final-10-seconds heartbeat. */
  heartbeat(): void {
    this.tone(70, { type: 'sine', duration: 0.09, gain: 0.85 });
    this.tone(60, { type: 'sine', duration: 0.11, delay: 0.16, gain: 0.6 });
  }

  /** Results fanfare. */
  tada(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) =>
      this.tone(f, { type: 'triangle', duration: 0.22, delay: i * 0.09, gain: 0.7 })
    );
  }

  /** Coin-count click during the score roll-up. */
  coin(): void {
    this.tone(1720, { type: 'square', duration: 0.035, gain: 0.12 });
  }
}

export const sound = new SoundEngine();
