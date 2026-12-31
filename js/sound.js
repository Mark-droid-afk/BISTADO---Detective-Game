// Small sound effects and rain ambience, generated in the browser (no audio files).
let context, rainNode, prefs = {};

const audio = () => {
  context ||= new (window.AudioContext || window.webkitAudioContext)();
  if (context.state === 'suspended') context.resume();
  return context;
};
const level = () => (prefs.volume ?? 60) / 100;

const TUNES = {
  click:[[520, .04]], ask:[[392, .07], [523, .1]], note:[[660, .08], [880, .1]], tick:[[1000, .03]],
  start:[[196, .16], [233, .16], [294, .16], [277, .45]], accuse:[[147, .16], [147, .16], [110, .45]],
  win:[[523, .12], [659, .12], [784, .12], [1047, .4]], lose:[[300, .18], [277, .18], [220, .5]],
};

// Background music: "Night File", an original loop made for this game. The file carries half a
// second of spare sound at each end so the loop joins cleanly. To use your own track, replace it.
const TRACK = 'assets/music.mp3', PAD = .5, LOOP = 101.0526;
let music = null, track = null;
const loadTrack = ctx => (track ||= fetch(TRACK).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
  .then(bytes => ctx.decodeAudioData(bytes)).catch(() => { track = null; return null; }));

function startMusic() {
  const ctx = context, master = ctx.createGain();
  const loudness = () => Math.max(.0001, level() * .55);
  master.gain.value = .0001;
  master.connect(ctx.destination);
  let source = null, stopped = false;
  loadTrack(ctx).then(buffer => {
    if (stopped || !buffer) return;
    source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const ours = Math.abs(buffer.duration - (LOOP + PAD * 2)) < .3;
    if (ours) { source.loopStart = PAD; source.loopEnd = PAD + LOOP; }
    source.connect(master);
    source.start(0, ours ? PAD : 0);
    master.gain.setTargetAtTime(loudness(), ctx.currentTime, .8);
  });
  return {
    volume: () => source && master.gain.setTargetAtTime(loudness(), ctx.currentTime, .2),
    stop() {
      stopped = true;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(.0001, ctx.currentTime, .15);
      source?.stop(ctx.currentTime + 1);
      setTimeout(() => master.disconnect(), 1100);
    },
  };
}

function updateMusic() {
  if (!prefs.music || !level()) { music?.stop(); music = null; return; }
  if (music) return music.volume();
  if (context) music = startMusic(); // browsers only allow sound after the first tap
}

export function setScene() { updateMusic(); }

export function play(name) {
  if (!prefs.sound || !level()) return;
  const ctx = audio();
  let at = ctx.currentTime;
  for (const [pitch, length] of TUNES[name]) {
    const tone = ctx.createOscillator(), gain = ctx.createGain();
    tone.type = 'triangle';
    tone.frequency.value = pitch;
    gain.gain.setValueAtTime(level() * .15, at);
    gain.gain.exponentialRampToValueAtTime(.001, at + length);
    tone.connect(gain).connect(ctx.destination);
    tone.start(at);
    tone.stop(at + length);
    at += length * .8;
  }
}

function updateRain() {
  if (!context) return; // browsers only allow sound after the first tap
  if (!prefs.rain) { rainNode?.source.stop(); rainNode = null; return; }
  if (!rainNode) {
    const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
    source.buffer = buffer;
    source.loop = true;
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    source.connect(filter).connect(gain).connect(context.destination);
    source.start();
    rainNode = { source, gain };
  }
  rainNode.gain.gain.value = level() * .12;
}

export function setSound(data) { prefs = data; updateRain(); updateMusic(); }

document.addEventListener('click', event => {
  if (!event.target.closest('button, input, select, a')) return;
  if (prefs.sound || prefs.rain || prefs.music) audio();
  play('click');
  updateRain();
  updateMusic();
});

// Reads a suspect's answer with the browser's own voice.
export function speak(text, language) {
  if (!prefs.voice || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const words = new SpeechSynthesisUtterance(text);
  words.lang = language;
  words.volume = level();
  speechSynthesis.speak(words);
}
export const hush = () => window.speechSynthesis?.cancel();
