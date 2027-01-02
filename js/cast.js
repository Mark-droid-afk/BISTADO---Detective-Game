// AI-written suspects. They change names, looks and background only: the rules in rules.js
// still decide who lies. Anything missing or odd means the built-in profiles are used.
import { STYLES, FACES, EYES, NOSES, OUTFITS, EXTRAS, BEARDS, MARKS } from './portraits.js';
const VOICES = ['Shy', 'Joker', 'Competitive', 'Kind', 'Strict', 'Dramatic'];
const SKIN = { light:'#f3d0b1', fair:'#e8b58f', tan:'#d9a27a', brown:'#c68a62', deep:'#b97d55' };
// A drawing option the art does not have is left out, and the face is filled in from the name.
const FEATURES = { face:FACES, eyes:EYES, nose:NOSES, outfit:OUTFITS, extra:EXTRAS, beard:BEARDS, mark:MARKS };
const featuresOf = look => Object.fromEntries(Object.entries({ ...FEATURES, sex:['f', 'm'] })
  .map(([key, list]) => [key, list.includes(look[key]) ? look[key] : null]).filter(([, value]) => value));
const TAKEN = ['canteen', 'library', 'gym', 'garage', 'garden', 'lobby'];

const clean = (text, limit) => typeof text === 'string' ? text.replace(/[<>&"`{}\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, limit) : '';
const colour = (value, fallback) => /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
// [English, Tagalog, Taglish]; a plain string is used for all three.
function three(value) {
  const list = (Array.isArray(value) ? value : [value, value, value]).map(v => clean(v, 140));
  return list[0] ? [list[0], list[1] || list[0], list[2] || list[0]] : null;
}

// Returns six safe profiles, or null if the answer cannot be trusted as a whole.
export function readCast(list) {
  if (!Array.isArray(list) || list.length !== 6) return null;
  const ids = list.map(p => clean(p?.id, 8));
  if (ids.some(id => !id) || new Set(ids).size !== 6) return null;
  const cast = list.map((p, i) => {
    const name = clean(p.name, 20);
    const friend = ids.indexOf(p.friend_id), rival = ids.indexOf(p.rival_id);
    const text = ['role', 'appearance', 'personality', 'history', 'nervous_habit'].map(key => three(p[key]));
    if (!/^\p{L}[\p{L} .’'-]{1,11}$/u.test(name) || TAKEN.includes(name.toLowerCase()) || text.includes(null)) return null;
    if (friend < 0 || rival < 0 || friend === i || rival === i || friend === rival) return null;
    const [role, appearance, personality, history, habit] = text;
    const look = p.look || {};
    return { name, friend, rival, role, appearance, personality, history, habit,
      voice:VOICES.includes(p.voice) ? p.voice : null,
      look:[SKIN[look.skin] || SKIN.tan, colour(look.hairColor, '#1d1412'), STYLES.includes(look.hairStyle) ? look.hairStyle : 'short', colour(look.shirt, '#40535f'), look.glasses === true, featuresOf(look)] };
  });
  if (cast.includes(null) || new Set(cast.map(c => c.name.toLowerCase())).size !== 6) return null;
  return cast;
}

export function applyCast(suspects, cast) {
  suspects.forEach((suspect, i) => {
    const { name, friend, rival, voice, look, ...text } = cast[i];
    Object.assign(suspect, { name, look });
    Object.assign(suspect.profile, text, { friend:cast[friend].name, rival:cast[rival].name });
    if (voice) suspect.profile.trait = voice; // the six voices the dialogue is written for
  });
}

const ready = new Map(), waiting = new Map();
let pausedUntil = 0;
export const aiPossible = () => navigator.onLine !== false && Date.now() >= pausedUntil;

export function takeCast(level) {
  const cast = ready.get(level) || null;
  ready.delete(level);
  return cast;
}

// Asks the server for the next set. A failure pauses further tries for five minutes.
export function fetchCast(level) {
  if (ready.has(level)) return Promise.resolve(ready.get(level));
  if (!aiPossible()) return Promise.resolve(null);
  if (!waiting.has(level)) {
    waiting.set(level, fetch(`/api/profiles?difficulty=${encodeURIComponent(level)}`, { signal:AbortSignal.timeout(10000) })
      .then(response => response.ok ? response.json() : null)
      .then(readCast)
      .catch(() => null)
      .then(cast => {
        if (cast) ready.set(level, cast); else pausedUntil = Date.now() + 5 * 60000;
        waiting.delete(level);
        return cast;
      }));
  }
  return waiting.get(level);
}
