/**
 * Zero-asset Web Audio API synthesizer for tactile gamification feedback.
 * Works 100% offline with 0 KB external audio assets and is strictly gated
 * behind user gestures and the mute toggle.
 */
class UISoundEngine {
  private ctx: AudioContext | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    delaySec = 0,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const start = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, start);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + durationSec);
      }
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + durationSec + 0.02);
    } catch {
      // Fail silently on restricted browsers / test environments
    }
  }

  playComplete(comboMultiplier = 1): void {
    const boost = Math.min(1.5, 1 + (comboMultiplier - 1) * 0.16);
    this.playTone(440 * boost, 660 * boost, 0.11, 'sine', 0.09);
    this.playTone(660 * boost, 880 * boost, 0.12, 'triangle', 0.06, 0.05);
  }

  playLevelUp(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, freq * 1.01, 0.22, 'triangle', 0.09, i * 0.075);
    });
  }

  playBadge(): void {
    this.playTone(587.33, 880, 0.16, 'sine', 0.08, 0);
    this.playTone(880, 1174.66, 0.24, 'sine', 0.08, 0.09);
  }

  playBossClear(): void {
    const chord = [392, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      this.playTone(freq, freq, 0.28, 'triangle', 0.075, idx * 0.06);
    });
  }

  playModeMorph(toMode: 'zen' | 'arcade'): void {
    if (toMode === 'arcade') {
      this.playTone(260, 560, 0.18, 'sine', 0.06);
    } else {
      this.playTone(520, 280, 0.16, 'sine', 0.045);
    }
  }
}

export const soundEngine = new UISoundEngine();
