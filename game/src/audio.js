// Synthesised match audio: whistle, kicks, crowd swell and the goal horn. No files.
export function createMatchAudio() {
  return { ctx: null, muted: false, crowdGain: null };
}
export function unlockAudio(audio) {
  if (audio.ctx) { if (audio.ctx.state === 'suspended') audio.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  audio.ctx = new AC();
  const buffer = audio.ctx.createBuffer(1, audio.ctx.sampleRate * 2, audio.ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.35;
  const source = audio.ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = audio.ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 700;
  audio.crowdGain = audio.ctx.createGain();
  audio.crowdGain.gain.value = 0.015;
  source.connect(filter).connect(audio.crowdGain).connect(audio.ctx.destination);
  source.start();
}
export function setCrowdVolume(audio, energy) {
  if (!audio.ctx || !audio.crowdGain) return;
  const target = audio.muted ? 0 : 0.012 + energy * 0.035;
  audio.crowdGain.gain.setTargetAtTime(target, audio.ctx.currentTime, 0.25);
}
function tone(audio, freq, seconds, type, volume, slideTo) {
  if (!audio.ctx || audio.muted) return;
  const t = audio.ctx.currentTime;
  const osc = audio.ctx.createOscillator();
  const gain = audio.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + seconds);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain).connect(audio.ctx.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.02);
}
export function playKick(audio, power) { tone(audio, 110 + power * 60, 0.12, 'sine', 0.18, 55); }
export function playWhistle(audio, longBlast) {
  tone(audio, 2350, longBlast ? 0.85 : 0.28, 'square', 0.045, 2250);
}
export function playGoalHorn(audio) {
  tone(audio, 392, 0.9, 'sawtooth', 0.09);
  tone(audio, 523, 0.9, 'sawtooth', 0.08);
  tone(audio, 659, 1.1, 'sawtooth', 0.08);
}
export function playPostClang(audio) { tone(audio, 880, 0.35, 'triangle', 0.12, 660); }
export function toggleMute(audio) {
  audio.muted = !audio.muted;
  return audio.muted;
}
