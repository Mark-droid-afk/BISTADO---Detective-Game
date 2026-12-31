// Keeps the case in progress so it can be resumed after closing the page.
import { MODES, PLACES, SCENES } from './content.js';

const KEY = 'salarin-case';

export function keep(game) {
  if (!game || game.over) return;
  const suspects = game.suspects.map(s => ({ ...s, place:s.place.name, mate:s.mate?.id ?? null }));
  const state = { ...game, suspects, places:game.places.map(p => p.name), culprit:game.culprit.id, loner:game.loner.id,
    mode:undefined, scene:undefined, elapsed:Date.now() - game.startedAt };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage may be full or blocked */ }
}

export const forget = () => { try { localStorage.removeItem(KEY); } catch { /* nothing to remove */ } };

export function restore() {
  try {
    const state = JSON.parse(localStorage.getItem(KEY));
    if (!state) return null;
    const places = state.places.map(name => PLACES.find(p => p.name === name));
    const suspects = state.suspects.map(s => ({ ...s, place:places.find(p => p.name === s.place) }));
    suspects.forEach(s => { s.mate = s.mate === null ? null : suspects[s.mate]; });
    const game = { ...state, places, suspects, culprit:suspects[state.culprit], loner:suspects[state.loner],
      mode:MODES[state.modeKey], scene:SCENES[state.incident], startedAt:Date.now() - state.elapsed };
    const whole = suspects.length === 6 && suspects.every(s => s.name && s.profile && s.place) && Array.isArray(game.notes) && Array.isArray(game.items);
    return whole && game.mode && game.scene && game.culprit && game.loner && places.every(Boolean) ? game : null;
  } catch { return null; }
}
