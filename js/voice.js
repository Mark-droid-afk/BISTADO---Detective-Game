// Suspects speak. An AI voice comes from the server; if it cannot be reached, the device's own
// voice reads the line instead. Each suspect keeps the same voice through a case.
import { playClip, stopClip, level } from './sound.js';
import { sexOf } from './profiles.js';

const CACHE = 'bistado-voice-2', KEEP = 60;
const FIRST = {
  f:{ Shy:'Achernar', Joker:'Laomedeia', Competitive:'Kore', Kind:'Sulafat', Strict:'Gacrux', Dramatic:'Pulcherrima' },
  m:{ Shy:'Enceladus', Joker:'Puck', Competitive:'Fenrir', Kind:'Achird', Strict:'Orus', Dramatic:'Sadachbia' },
};
const ALL = { f:[...Object.values(FIRST.f), 'Leda', 'Aoede'], m:[...Object.values(FIRST.m), 'Iapetus', 'Charon'] };

const hash = text => [...text].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) >>> 0, 7);
// Gives everyone in the case a different voice where possible.
export function voiceOf(suspect, suspects) {
  const used = new Set();
  for (const s of suspects) {
    const sex = sexOf(s), wanted = FIRST[sex][s.profile?.trait] || ALL[sex][0];
    const voice = used.has(wanted) ? ALL[sex].find(v => !used.has(v)) || wanted : wanted;
    used.add(voice);
    if (s.name === suspect.name) return voice;
  }
  return ALL.m[0];
}

// The device voice: pitch and pace differ from one suspect to the next.
const PACE = { Shy:.9, Joker:1.12, Competitive:1.08, Kind:.98, Strict:.88, Dramatic:.94 };
const MOOD_PACE = { nervous:1.12, angry:1.1, caught:.82, stalling:.85 };
// Installed voices do not say whether they are male or female, so this goes by their names.
const FEMALE = /female|zira|hazel|susan|heera|samantha|karen|moira|tessa|veena|fiona|victoria|allison|ava|rosa|blessica|jenny|aria|sonia|natasha|neerja|libby|clara|emma|michelle|ana\b|google us english$/i;
const MALE = /\bmale\b|david|mark|george|ravi|james|angelo|guy|daniel|alex|fred|rishi|aaron|arthur|ryan|william|liam|christopher|eric|andrew|brian|prabhat/i;
export const voiceSex = name => FEMALE.test(name) ? 'f' : MALE.test(name) ? 'm' : '';
// A voice of the right sex, Filipino if the device has one. `id` spreads suspects across voices.
export function deviceVoice(voices, sex, language, id = 0) {
  const speaks = voices.filter(v => /^(en|fil|tl)/i.test(v.lang));
  const right = speaks.filter(v => voiceSex(v.name) === sex);
  const accent = v => /^(fil|tl)/i.test(v.lang) ? (language === 'en' ? 1 : 3) : /[-_]PH/i.test(v.lang) ? 2 : 0;
  const best = Math.max(0, ...right.map(accent));
  const pool = right.filter(v => accent(v) === best);
  return pool.length ? pool[id % pool.length] : null;
}
window.speechSynthesis?.getVoices(); // the first call only starts loading the list

function deviceSpeak(line, data) {
  if (!window.speechSynthesis) return false;
  speechSynthesis.cancel();
  const words = new SpeechSynthesisUtterance(line.text);
  const id = line.index;
  words.lang = line.language === 'en' ? 'en-PH' : 'fil-PH';
  const chosen = deviceVoice(speechSynthesis.getVoices(), line.sex, line.language, id);
  if (chosen) { words.voice = chosen; words.lang = chosen.lang; }
  // With no voice of the right sex installed, pitch has to carry the difference.
  words.pitch = (chosen ? 1 : line.sex === 'f' ? 1.35 : .7) + (id % 3) * .06;
  words.rate = (PACE[line.trait] || 1) * (MOOD_PACE[line.mood] || 1);
  words.volume = level(data);
  speechSynthesis.speak(words);
  return true;
}

let turn = 0, resting = 0;
export function hush() {
  turn += 1;
  stopClip();
  window.speechSynthesis?.cancel();
}

// A line already spoken is kept on the device, so replaying it uses no quota.
async function clip(line) {
  const key = `/voice/${hash(JSON.stringify([line.voice, line.mood, line.trait, line.language, line.text]))}.wav`;
  const store = await caches.open(CACHE).catch(() => null);
  const saved = await store?.match(key);
  if (saved) return saved.arrayBuffer();
  const { text, voice, mood, trait, language } = line;
  const result = await fetch('api/voice', { method:'POST', headers:{ 'Content-Type':'application/json' },
    body:JSON.stringify({ text, voice, mood, trait, language }), signal:AbortSignal.timeout(12000) });
  if (!result.ok || !result.headers.get('content-type')?.startsWith('audio/')) throw Object.assign(new Error('No voice'), { status:result.status });
  const bytes = await result.arrayBuffer();
  if (store) {
    await store.put(key, new Response(bytes.slice(0), { headers:{ 'Content-Type':'audio/wav' } })).catch(() => {});
    const keys = await store.keys();
    await Promise.all(keys.slice(0, Math.max(0, keys.length - KEEP)).map(k => store.delete(k)));
  }
  return bytes;
}

// Says one line. Returns 'ai', 'device' or '' (silent, or overtaken by a newer line).
export async function say(text, suspect, suspects, data, mood = suspect.mood) {
  hush();
  if (!data.voice || !level(data) || !text) return '';
  const mine = turn;
  const line = { text:text.slice(0, 320), voice:voiceOf(suspect, suspects), mood, trait:suspect.profile?.trait, language:data.lang || 'en',
    sex:sexOf(suspect), index:Math.max(0, suspects.findIndex(s => s.name === suspect.name)) };
  if (data.aiVoice !== false && navigator.onLine && Date.now() >= resting) {
    try {
      const bytes = await clip(line);
      if (mine !== turn) return '';
      await playClip(bytes);
      return 'ai';
    } catch (error) {
      // Quota used up, or no server function here: rest for a while and use the device voice.
      resting = Date.now() + ([404, 405, 503].includes(error.status) ? 600000 : error.status === 429 ? 120000 : 30000);
      if (mine !== turn) return '';
    }
  }
  return deviceSpeak(line, data) ? 'device' : '';
}
// Lets the Settings test try the AI voice again straight away.
export const wake = () => { resting = 0; };
