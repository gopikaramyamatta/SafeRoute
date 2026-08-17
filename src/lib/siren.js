// -----------------------------------------------------------------------------
// A real, audible two-tone siren generated with the Web Audio API — no sound
// file to load, works offline, and is loud enough to draw attention nearby.
// Browsers require a user gesture before audio can play, which the SOS
// confirm button already provides.
// -----------------------------------------------------------------------------

let audioCtx = null;
let oscillators = [];
let sweepInterval = null;

export function playSiren() {
  stopSiren(); // never stack multiple sirens

  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audioCtx = new Ctx();

  const gain = audioCtx.createGain();
  gain.gain.value = 0.18; // loud but not distorting/clipping
  gain.connect(audioCtx.destination);

  const osc = audioCtx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 700;
  osc.connect(gain);
  osc.start();
  oscillators = [{ osc, gain }];

  // Classic wailing siren: sweep frequency up and down continuously.
  let rising = true;
  let freq = 700;
  sweepInterval = setInterval(() => {
    if (!audioCtx) return;
    freq += rising ? 40 : -40;
    if (freq >= 1100) rising = false;
    if (freq <= 700) rising = true;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  }, 40);
}

export function stopSiren() {
  if (sweepInterval) {
    clearInterval(sweepInterval);
    sweepInterval = null;
  }
  oscillators.forEach(({ osc, gain }) => {
    try {
      gain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.05);
      osc.stop(audioCtx.currentTime + 0.15);
    } catch {
      /* already stopped */
    }
  });
  oscillators = [];
  if (audioCtx) {
    const ctx = audioCtx;
    audioCtx = null;
    setTimeout(() => ctx.close(), 200);
  }
}
