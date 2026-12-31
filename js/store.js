// Saving and loading. The only file that touches localStorage.
import { MODES, INCIDENTS } from './content.js';

const KEY = 'salarin';
const defaults = () => ({ dark:true, icon:'❤️', textSize:'medium', name:'', sound:true, music:true, volume:60, rain:false, hints:true,
  seenTutorial:false, lang:'en', voice:false, highlight:false, story:0, storyMode:'easy', bonus:0, best:0, log:[], notices:[] });
const two = n => String(n).padStart(2, '0');
export const dayOf = (date = new Date()) => `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;

// Accepts entries saved by older versions, and ignores anything unexpected in a backup file.
export function cleanEntry(e = {}) {
  const modeKey = [e.modeKey, String(e.mode).toLowerCase()].find(k => Object.hasOwn(MODES, k)) || 'easy';
  const result = ['won', 'lost', 'quit'].includes(e.result) ? e.result : e.won ? 'won' : 'lost';
  const parsed = new Date(e.date);
  const day = /^\d{4}-\d\d-\d\d$/.test(e.day) ? e.day : Number.isNaN(parsed.getTime()) ? '' : dayOf(parsed);
  return {
    modeKey, mode:MODES[modeKey].label, result, won:result === 'won', day, date:day || 'Earlier',
    offense: Object.hasOwn(INCIDENTS, e.offense) ? e.offense : MODES[modeKey].offense || '',
    seconds: Math.max(0, Number(e.seconds) || 0), daily:Boolean(e.daily), story:Boolean(e.story), hint:Boolean(e.hint), flawless:Boolean(e.flawless),
    stars: Math.min(3, Math.max(0, Math.round(Number(e.stars)) || 0)),
  };
}

export function load() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* unreadable */ }
  const data = { ...defaults(), ...saved };
  if (saved.large) { data.textSize = 'large'; delete data.large; }
  data.log = (Array.isArray(data.log) ? data.log : []).map(cleanEntry);
  // Older versions also saved in-case pop-ups to the inbox.
  const inCase = ['Item found', 'May nakitang gamit', 'May nahanap na item', 'You found a new item.', 'Result copied.'];
  data.notices = (Array.isArray(data.notices) ? data.notices : []).filter(n => n?.text && !inCase.includes(n.text));
  return data;
}
export function save(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage blocked */ }
}
