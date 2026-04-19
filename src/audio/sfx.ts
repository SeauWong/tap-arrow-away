export interface SfxPlayer {
  playRemove(): void;
  playBlocked(): void;
  playWin(): void;
  playUiClick(): void;
}

interface ToneOptions {
  readonly type?: OscillatorType;
  readonly freq: number;
  readonly freqEnd?: number;
  readonly start: number;
  readonly duration: number;
  readonly gain: number;
}

export function createSfxPlayer(): SfxPlayer {
  let ctx: AudioContext | null = null;

  function ensureContext(): AudioContext | null {
    const AudioCtx = window.AudioContext ?? (window as typeof window & {
      webkitAudioContext?: typeof AudioContext;
    }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    return ctx;
  }

  function withContext(run: (audioCtx: AudioContext, startAt: number) => void): void {
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const schedule = (): void => {
      const startAt = audioCtx.currentTime + 0.01;
      run(audioCtx, startAt);
    };

    if (audioCtx.state === 'running') {
      schedule();
      return;
    }

    void audioCtx.resume().then(schedule).catch(() => {});
  }

  function tone(audioCtx: AudioContext, opts: ToneOptions): void {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = opts.type ?? 'triangle';
    osc.frequency.setValueAtTime(opts.freq, opts.start);
    if (opts.freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, opts.freqEnd), opts.start + opts.duration);
    }

    gain.gain.setValueAtTime(0.0001, opts.start);
    gain.gain.exponentialRampToValueAtTime(opts.gain, opts.start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, opts.start + opts.duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(opts.start);
    osc.stop(opts.start + opts.duration + 0.02);
  }

  return {
    playRemove(): void {
      withContext((audioCtx, startAt) => {
        tone(audioCtx, {
          type: 'triangle',
          freq: 520,
          freqEnd: 860,
          start: startAt,
          duration: 0.16,
          gain: 0.035,
        });
        tone(audioCtx, {
          type: 'sine',
          freq: 780,
          freqEnd: 1040,
          start: startAt + 0.02,
          duration: 0.12,
          gain: 0.018,
        });
      });
    },
    playBlocked(): void {
      withContext((audioCtx, startAt) => {
        tone(audioCtx, {
          type: 'square',
          freq: 220,
          freqEnd: 160,
          start: startAt,
          duration: 0.11,
          gain: 0.03,
        });
      });
    },
    playWin(): void {
      withContext((audioCtx, startAt) => {
        const notes = [660, 880, 1180];
        notes.forEach((freq, index) => {
          tone(audioCtx, {
            type: 'triangle',
            freq,
            start: startAt + index * 0.1,
            duration: 0.18,
            gain: 0.032,
          });
        });
      });
    },
    playUiClick(): void {
      withContext((audioCtx, startAt) => {
        tone(audioCtx, {
          type: 'triangle',
          freq: 540,
          freqEnd: 680,
          start: startAt,
          duration: 0.06,
          gain: 0.02,
        });
      });
    },
  };
}
