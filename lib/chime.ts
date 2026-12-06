let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  return audioCtx;
}

/** Call from a user gesture to satisfy autoplay policies. */
export function unlockAudio(): void {
  const ctx = getContext();
  if (ctx && ctx.state === "suspended") {
    void ctx.resume();
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startAt: number,
  duration: number,
  volume: number,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, startAt);

  const peak = Math.max(0.0001, volume);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(peak, startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.02);
}

/**
 * Play a soft, layered chime. A gentle ascending triad with a longer tail tone,
 * generated entirely with oscillators so there are no audio asset dependencies.
 */
export function playChime(volume = 0.6): void {
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === "suspended") void ctx.resume();

  const now = ctx.currentTime + 0.02;
  const v = Math.min(1, Math.max(0, volume)) * 0.3;
  // A-major-ish triad, warm and calm.
  playTone(ctx, 440.0, now, 0.9, v);
  playTone(ctx, 554.37, now + 0.12, 1.0, v * 0.9);
  playTone(ctx, 659.25, now + 0.24, 1.4, v * 0.8);
  playTone(ctx, 880.0, now + 0.36, 1.6, v * 0.5);
}
