import type { MusicMood } from "@/models/WeddingEvent";

const MOOD_CHORDS: Record<Exclude<MusicMood, "NONE">, number[][]> = {
  ROMANTIC_PIANO: [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [220.0, 261.63, 329.63, 392.0], // Am7
    [174.61, 220.0, 261.63, 349.23], // Fmaj7
    [196.0, 246.94, 293.66, 392.0], // G6
  ],
  KANDYAN_INSTRUMENTAL: [
    [293.66, 369.99, 440.0, 587.33], // D major pentatonic Drone
    [293.66, 329.63, 440.0, 523.25],
    [246.94, 329.63, 392.0, 493.88],
    [293.66, 369.99, 440.0, 587.33],
  ],
  LOUNGE_CELEBRATION: [
    [220.0, 277.18, 329.63, 415.3], // Amaj7
    [196.0, 246.94, 293.66, 369.99], // Gmaj7
    [164.81, 196.0, 246.94, 293.66], // Em7
    [196.0, 246.94, 293.66, 369.99],
  ],
};

export class AmbientAudioPlayer {
  private ctx: AudioContext | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;

  async start(mood: MusicMood): Promise<boolean> {
    this.stop();
    if (mood === "NONE" || typeof window === "undefined") return false;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return false;

    this.ctx = new AudioCtx();
    if (this.ctx.state === "suspended") {
      try {
        await this.ctx.resume();
      } catch {
        this.stop();
        return false;
      }
    }

    if (!this.ctx || this.ctx.state !== "running") {
      this.stop();
      return false;
    }

    const chords = MOOD_CHORDS[mood];
    this.step = 0;

    const playChord = () => {
      if (!this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const chord = chords[this.step % chords.length];
      this.step++;

      chord.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = mood === "LOUNGE_CELEBRATION" ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.025, now + idx * 0.08 + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + 3.3);
      });
    };

    playChord();
    this.timer = setInterval(playChord, 3200);
    return true;
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
