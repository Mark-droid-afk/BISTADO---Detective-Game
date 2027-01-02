// Saving and loading. The only file that touches localStorage.
import { MODES, INCIDENTS } from './content.js';
import { cleanCase } from './challenges.js';

const KEY = 'salarin';
const BACKUP = 'salarin-backup';
const read = key => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch { return null; }
};
const defaults = () => ({ dark:true, icon:'❤️', textSize:'medium', name:'', sound:true, music:true, volume:60, hints:true,
  toured:[], ai:true, typing:'normal', vibrate:true, lefty:false, coach:true, packs:{}, myCases:[], lang:'en', voice:true, aiVoice:true, highlight:false, progress:{}, storyMode:'easy', bonus:0, best:0, log:[], notices:[] });
const two = n => String(n).padStart(2, '0');
// "3:05 PM" and "Dec 31, 3:05 PM", in the chosen language.
const locale = lang => lang === 'tl' ? 'fil-PH' : 'en-US';
export const clockTime = (ms, lang) => new Date(ms).toLocaleTimeString(locale(lang), { hour:'numeric', minute:'2-digit' });
export const dateTime = (ms, lang) => new Date(ms).toLocaleString(locale(lang), { month:'short', day:'numeric', hour:'numeric', minute:'2-digit' });
export const dayOf = (date = new Date()) => `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;

// Accepts entries saved by older versions, and ignores anything unexpected in a backup file.
const RENAMED = { 'The night watchman was found murdered.':'The night watchman’s logbook went missing.', 'A teacher was attacked in the parking area.':'A sealed envelope vanished from a teacher’s car.', 'The records room was set on fire.':'The old records were taken from the archive.' };
export function cleanEntry(e = {}) {
  if (Object.hasOwn(RENAMED, e.title)) e = { ...e, title:RENAMED[e.title] };
  const modeKey = [e.modeKey, String(e.mode).toLowerCase()].find(k => Object.hasOwn(MODES, k)) || 'easy';
  const result = ['won', 'lost', 'quit'].includes(e.result) ? e.result : e.won ? 'won' : 'lost';
  const parsed = new Date(e.date);
  const day = /^\d{4}-\d\d-\d\d$/.test(e.day) ? e.day : Number.isNaN(parsed.getTime()) ? '' : dayOf(parsed);
  return {
    modeKey, mode:MODES[modeKey].label, result, won:result === 'won', day, date:day || 'Earlier',
    offense: Object.hasOwn(INCIDENTS, e.offense) ? e.offense : MODES[modeKey].offense || '',
    seconds: Math.max(0, Number(e.seconds) || 0), daily:Boolean(e.daily), story:Boolean(e.story), hint:Boolean(e.hint), flawless:Boolean(e.flawless),
    stars: Math.min(3, Math.max(0, Math.round(Number(e.stars)) || 0)),
    at: Number(e.at) || 0,
    title: typeof e.title === 'string' && !/[<>&]/.test(e.title) && !e.title.startsWith('custom:') ? e.title.slice(0, 90) : '',
    weekly: /^\d{4}-W\d\d$/.test(e.weekly) ? e.weekly : '', noNotes:Boolean(e.noNotes),
  };
}

export const cleanPacks = packs => Object.fromEntries(Object.entries(packs || {})
  .filter(([key]) => /^[a-z]+:\d$/.test(key)).map(([key, stars]) => [key, Math.min(3, Math.max(0, Math.round(Number(stars)) || 0))]));

export function load() {
  // If the last save is unreadable, fall back to the copy made before it.
  const saved = read(KEY) || read(BACKUP) || {};
  const data = { ...defaults(), ...saved };
  if (saved.large) { data.textSize = 'large'; delete data.large; }
  // Voices arrived after many players had already saved "off": turn them on once.
  if (!saved.voiceSet) { data.voice = true; data.voiceSet = true; }
  // Progress used to be one number shared by every difficulty.
  data.progress = { ...data.progress };
  if (saved.story) { data.progress.easy = Math.max(data.progress.easy || 0, Number(saved.story) || 0); delete data.story; }
  data.packs = cleanPacks(data.packs);
  data.myCases = (Array.isArray(data.myCases) ? data.myCases : []).map(cleanCase).filter(Boolean).slice(0, 20);
  data.log = (Array.isArray(data.log) ? data.log : []).map(cleanEntry);
  // Older versions also saved in-case pop-ups to the inbox.
  const inCase = ['Item found', 'May nakitang gamit', 'May nahanap na item', 'You found a new item.', 'Result copied.'];
  data.notices = (Array.isArray(data.notices) ? data.notices : []).filter(n => n?.text && !inCase.includes(n.text));
  return data;
}
export function save(data) {
  try { if (read(KEY)) localStorage.setItem(BACKUP, localStorage.getItem(KEY)); } catch { /* no room for a copy */ }
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage blocked */ }
}
