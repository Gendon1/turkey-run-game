// All of the game's sound, made on the spot with the Web Audio API — no audio
// files, no network. A gobble is a few quick descending blips, a jump is a
// rising sweep, a hit is a low thud, and escaping gets a little fanfare.
// Everything is guarded so a browser with no audio, or one that blocks it
// until the first click, simply stays quiet instead of breaking.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  // Unlock audio on the first gesture the page sees; browsers require one.
  function unlock() {
    const ctx = ensure();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  window.addEventListener('pointerdown', unlock, { once: false });
  window.addEventListener('keydown', unlock, { once: false });

  function tone({ frequency, endFrequency, seconds, type, volume, when = 0 }) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    try {
      const start = ctx.currentTime + when;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = type || 'sine';
      oscillator.frequency.setValueAtTime(frequency, start);
      if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + seconds);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume || 0.12, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(start);
      oscillator.stop(start + seconds + 0.05);
    } catch {
      // A failed blip is never worth stopping the game over.
    }
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    jump() {
      tone({ frequency: 280, endFrequency: 620, seconds: 0.16, type: 'sine', volume: 0.1 });
    },
    gobble() {
      // Three short descending clucks, the turkey's signature.
      tone({ frequency: 520, endFrequency: 300, seconds: 0.07, type: 'square', volume: 0.06 });
      tone({ frequency: 460, endFrequency: 260, seconds: 0.07, type: 'square', volume: 0.06, when: 0.08 });
      tone({ frequency: 400, endFrequency: 220, seconds: 0.09, type: 'square', volume: 0.06, when: 0.16 });
    },
    corn() {
      tone({ frequency: 880, endFrequency: 1320, seconds: 0.09, type: 'triangle', volume: 0.09 });
    },
    feather() {
      tone({ frequency: 660, seconds: 0.1, type: 'triangle', volume: 0.1 });
      tone({ frequency: 990, seconds: 0.14, type: 'triangle', volume: 0.1, when: 0.09 });
    },
    thud() {
      tone({ frequency: 160, endFrequency: 55, seconds: 0.25, type: 'sawtooth', volume: 0.16 });
    },
    whistle() {
      tone({ frequency: 1400, endFrequency: 900, seconds: 0.22, type: 'sine', volume: 0.05 });
    },
    spotted() {
      tone({ frequency: 220, endFrequency: 440, seconds: 0.12, type: 'square', volume: 0.08 });
      tone({ frequency: 220, endFrequency: 440, seconds: 0.12, type: 'square', volume: 0.08, when: 0.14 });
    },
    escaped() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((frequency, index) => {
        tone({ frequency, seconds: 0.22, type: 'triangle', volume: 0.11, when: index * 0.13 });
      });
    },
    caught() {
      const notes = [392, 330, 262, 196];
      notes.forEach((frequency, index) => {
        tone({ frequency, seconds: 0.24, type: 'sawtooth', volume: 0.08, when: index * 0.16 });
      });
    },
  };
}
