// Small sound effects, generated in the browser, and the background music.
let context, prefs = {};

const audio = () => {
  context ||= new (window.AudioContext || window.webkitAudioContext)();
  if (context.state === 'suspended') context.resume();
  return context;
};
export const level = (from = prefs) => (from.volume ?? 60) / 100;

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
    duck: quiet => source && master.gain.setTargetAtTime(loudness() * (quiet ? .25 : 1), ctx.currentTime, .15),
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

export function setSound(data) { prefs = data; updateMusic(); }

document.addEventListener('click', event => {
  if (!event.target.closest('button, input, select, a')) return;
  if (prefs.sound || prefs.music) audio();
  play('click');
  updateMusic();
});

// Plays a spoken line, with the music turned down while it talks.
let talking = null, wanted = 0;
export function stopClip() {
  wanted += 1;
  talking?.stop();
  talking = null;
  music?.duck(false);
}
export async function playClip(bytes) {
  stopClip();
  const mine = wanted, ctx = audio();
  const buffer = await ctx.decodeAudioData(bytes);
  if (mine !== wanted) return;
  const source = ctx.createBufferSource(), gain = ctx.createGain();
  source.buffer = buffer;
  gain.gain.value = level();
  source.connect(gain).connect(ctx.destination);
  source.onended = () => { if (talking === source) { talking = null; music?.duck(false); } };
  talking = source;
  music?.duck(true);
  source.start();
}
