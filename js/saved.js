// Keeps the case in progress so it can be resumed after closing the page.
import { MODES, PLACES, SCENES } from './content.js';
import { register, cleanCase } from './challenges.js';

const KEY = 'salarin-case';

const pack = game => {
  const suspects = game.suspects.map(s => ({ ...s, place:s.place.name, mate:s.mate?.id ?? null }));
  const state = { ...game, suspects, places:game.places.map(p => p.name), culprit:game.culprit.id, loner:game.loner.id,
    mode:undefined, scene:undefined, elapsed:Date.now() - game.startedAt };
  return JSON.stringify(state);
};
const write = (key, game) => { try { localStorage.setItem(key, pack(game)); } catch { /* storage may be full or blocked */ } };
export function keep(game) {
  if (game && !game.over) write(KEY, game);
}
// The last finished case, so it can be played again.
const LAST = 'salarin-last';
export const keepLast = game => write(LAST, game);
export const lastCase = () => read(LAST);

export const forget = () => { try { localStorage.removeItem(KEY); } catch { /* nothing to remove */ } };

export const restore = () => read(KEY);

function read(key) {
  try {
    const state = JSON.parse(localStorage.getItem(key));
    if (!state) return null;
    if (state.custom) {
      const custom = cleanCase(state.custom);
      if (!custom || register(custom) !== state.incident) return null;
    }
    const places = state.places.map(name => PLACES.find(p => p.name === name));
    const suspects = state.suspects.map(s => ({ ...s, place:places.find(p => p.name === s.place) }));
    suspects.forEach(s => { s.mate = s.mate === null ? null : suspects[s.mate]; });
    const game = { ...state, places, suspects, culprit:suspects[state.culprit], loner:suspects[state.loner],
      mode:MODES[state.modeKey], scene:SCENES[state.incident], startedAt:Date.now() - state.elapsed };
    const whole = suspects.length === 6 && suspects.every(s => s.name && s.profile && s.place) && Array.isArray(game.notes) && Array.isArray(game.items);
    return whole && game.mode && game.scene && game.culprit && game.loner && places.every(Boolean) ? game : null;
  } catch { return null; }
}
