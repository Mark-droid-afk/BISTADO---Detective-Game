// Tutorial steps and items found during a case.
import { openModal, closeModal } from './ui.js';
import { t, truthOf } from './lang.js';

const STEPS = [
  'Only the culprit lies. Everyone else tells the truth.',
  'Interrogate suspects, then compare their answers with the Facts.',
  'Accuse when you have proof, and say why. A wrong accusation costs trust.',
];

export function showTutorial(step = 0) {
  const last = step === STEPS.length - 1;
  openModal(`<h2>Step ${step + 1} of ${STEPS.length}</h2><p>${STEPS[step]}</p>
    <button data-action="next">${last ? 'Got it' : 'Next'}</button>`,
  { next: () => (last ? closeModal() : showTutorial(step + 1)) });
}

// Items appear after your 2nd, 4th and 6th answers. None in Hell. On Hard they only hint.
export function itemText(game, item) {
  if (item.kind === 'photo' || item.kind === 'blurry') return t(item.kind, { place:item.place, detail:truthOf(item.place, game.clue) });
  const { name } = game.suspects[item.suspect];
  return t(item.kind, { name, letter:name[0] });
}

export function findItem(game) {
  const hard = game.modeKey === 'hard';
  const kind = (hard ? ['stub', 'blurry', 'lace'] : ['receipt', 'photo', 'lace'])[game.items.length];
  if (game.modeKey === 'hell' || !kind || game.notes.length < (game.items.length + 1) * 2) return null;
  const innocents = game.suspects.filter(s => s !== game.culprit && !game.cleared.includes(s.id));
  const item = { kind };
  if (kind === 'photo' || kind === 'blurry') item.place = game.places[0].name;
  else {
    const owner = innocents[0];
    if (!owner) return null;
    item.suspect = owner.id;
    if (kind === 'receipt') game.cleared.push(owner.id);
  }
  game.items.push(item);
  return item;
}
