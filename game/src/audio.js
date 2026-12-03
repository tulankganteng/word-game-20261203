// VOWEL HEIST — tiny sound effects, synthesized with WebAudio.
// No audio files, no network: every bleep is an oscillator, made on the
// spot. Sound is a garnish; the game plays exactly the same muted.

let audioCtx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ctx() {
  if (audioCtx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

// Play one short tone: frequency in Hz, length in seconds, kind of wave.
function tone(freq, seconds, type, when, volume) {
  if (muted) return;
  const ac = ctx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume || 0.08, ac.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + seconds);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + seconds + 0.02);
  } catch (e) {
    // Sound must never break the game.
  }
}

// A key pressed while typing a vowel.
export function blip() {
  tone(620, 0.06, 'triangle', 0, 0.05);
}

// A word solved: two rising notes.
export function correct() {
  tone(523, 0.12, 'sine', 0, 0.09);
  tone(784, 0.18, 'sine', 0.1, 0.09);
}

// A wrong guess or a lost heart: one low buzz.
export function wrong() {
  tone(160, 0.25, 'sawtooth', 0, 0.06);
}

// A vault word solved: a little three-note fanfare.
export function fanfare() {
  tone(523, 0.12, 'triangle', 0, 0.09);
  tone(659, 0.12, 'triangle', 0.1, 0.09);
  tone(880, 0.24, 'triangle', 0.2, 0.1);
}

// The heist is over: four notes, win or lose.
export function gameOver(win) {
  const notes = win ? [523, 659, 784, 1047] : [392, 330, 262, 196];
  notes.forEach((freq, i) => tone(freq, 0.16, 'triangle', i * 0.13, 0.08));
}

// A short tick when the timer is almost out.
export function tick() {
  tone(880, 0.04, 'square', 0, 0.03);
}
