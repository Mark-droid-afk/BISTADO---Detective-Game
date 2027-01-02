// Challenge codes, the weekly case, case packs and cases the player writes.
import { MODES, INCIDENTS, SCENES, BACKDROPS, PLACES, TOWN } from './content.js';

const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const LEVEL_LETTER = { easy:'E', medium:'M', hard:'H', hell:'X' };

// A code such as M-7K3QF. The first letter is the difficulty; the rest seeds the case.
export function newCode(mode, random = Math.random) {
  return `${LEVEL_LETTER[mode]}-${Array.from({ length:5 }, () => LETTERS[Math.floor(random() * LETTERS.length)]).join('')}`;
}
export function readCode(text) {
  const match = String(text).trim().toUpperCase().match(/^([EMHX])-?([A-HJKMNP-Z2-9]{5})$/);
  if (!match) return null;
  const mode = Object.keys(LEVEL_LETTER).find(k => LEVEL_LETTER[k] === match[1]);
  return { mode, code:`${match[1]}-${match[2]}`, seed:`code:${match[1]}-${match[2]}` };
}

// ISO week, such as 2027-W01. Everyone gets the same weekly case.
export function weekOf(date = new Date()) {
  const day = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  day.setUTCDate(day.getUTCDate() + 4 - (day.getUTCDay() || 7));
  const first = Date.UTC(day.getUTCFullYear(), 0, 1);
  return `${day.getUTCFullYear()}-W${String(Math.ceil(((day - first) / 86400000 + 1) / 7)).padStart(2, '0')}`;
}

const packCase = (id, mode, offense, n, i) => ({ mode, incident:INCIDENTS[offense][n % INCIDENTS[offense].length], seed:`pack:${id}:${i}`, pack:`${id}:${i}` });
export const PACKS = [
  ['first', 'First Week Files', 'Four easy cases to find your feet.', [['easy', 'mischief', 0], ['easy', 'mischief', 2], ['easy', 'mischief', 3], ['easy', 'mischief', 4]]],
  ['pressure', 'Pressure Cooker', 'Two medium and two hard. Fewer questions, less room.', [['medium', 'trouble', 0], ['medium', 'trouble', 2], ['hard', 'serious', 1], ['hard', 'serious', 2]]],
  ['lights', 'Lights Out', 'One hard case, then three against the clock.', [['hard', 'serious', 3], ['hell', 'crime', 0], ['hell', 'crime', 1], ['hell', 'crime', 2]]],
].map(([id, name, about, list]) => ({ id, name, about, cases:list.map(([mode, offense, n], i) => packCase(id, mode, offense, n, i)) }));
// One case from each level, all away from school.
const town = offense => INCIDENTS[offense].find(title => TOWN.has(title));
PACKS.push({ id:'town', name:'Around Town', about:'Four cases away from school, one on each level.',
  cases:[['easy', 'mischief'], ['medium', 'trouble'], ['hard', 'serious'], ['hell', 'crime']].map(([mode, offense], i) => ({ mode, incident:town(offense), seed:`pack:town:${i}`, pack:`town:${i}` })) });

// ---- Cases the player writes ----
// Everything typed or pasted is shown inside HTML, so markup characters are dropped.
const clean = (text, max) => String(text ?? '').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
const taken = new Set(PLACES.map(p => p.name));

export function cleanCase(c = {}) {
  const names = (Array.isArray(c.names) ? c.names : []).map(n => clean(n, 12))
    .filter((n, i, all) => /^\p{L}[\p{L} ]+$/u.test(n) && !taken.has(n.toLowerCase()) && all.indexOf(n) === i).slice(0, 6);
  const out = { title:clean(c.title, 60), story:clean(c.story, 300), place:clean(c.place, 40), time:clean(c.time, 24),
    level: Object.hasOwn(LEVEL_LETTER, c.level) ? c.level : 'easy', names };
  return out.title && out.story && out.place && out.time ? out : null;
}

const keyOf = c => `custom:${[...JSON.stringify(c)].reduce((h, ch) => Math.imul(h ^ ch.codePointAt(0), 16777619), 2166136261) >>> 0}`;
// Makes a written case known to the game. It is not added to the random pool.
export function register(c) {
  const key = keyOf(c);
  SCENES[key] = { time:c.time, place:c.place, title:c.title, story:c.story };
  BACKDROPS[key] = 'assets/window.jpg';
  return key;
}

const PREFIX = 'BC1.';
export const isCaseText = text => String(text).trim().startsWith(PREFIX);
export const toText = c => PREFIX + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(c)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function fromText(text) {
  try {
    const raw = atob(String(text).trim().slice(PREFIX.length).replace(/-/g, '+').replace(/_/g, '/'));
    return cleanCase(JSON.parse(new TextDecoder().decode(Uint8Array.from(raw, ch => ch.charCodeAt(0)))));
  } catch { return null; }
}

export const allLevels = () => Object.keys(LEVEL_LETTER).map(key => [key, MODES[key].label]);
