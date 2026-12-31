// Pure game rules: no DOM and no storage.
import { NAMES, MODES, INCIDENTS, PLACES, SCENES } from './content.js';

const shuffle = (list, random) => list.map(v => [random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);

// The same seed always gives the same numbers, so everyone shares one daily case.
export function seeded(text) {
  let a = [...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createCase(modeKey, random = Math.random, fixedIncident) {
  const mode = MODES[modeKey];
  const places = shuffle(PLACES, random).slice(0, 3);
  const suspects = shuffle(NAMES, random).slice(0, 6).map((name, id) => ({ id, name, mood:'neutral', label:'' }));
  // Two honest pairs, one honest loner, and a culprit who claims to be with the loner.
  const [culprit, a, b, c, d, loner] = shuffle(suspects, random);
  const seat = (s, place, mate) => Object.assign(s, { place, mate });
  seat(a, places[0], b); seat(b, places[0], a);
  seat(c, places[1], d); seat(d, places[1], c);
  seat(loner, places[2], null); seat(culprit, places[2], loner);
  const offense = fixedIncident ? Object.keys(INCIDENTS).find(k => INCIDENTS[k].includes(fixedIncident))
    : mode.offense || shuffle(Object.keys(INCIDENTS), random)[0];
  const incident = fixedIncident || shuffle(INCIDENTS[offense], random)[0];
  return {
    modeKey, mode, offense, places, suspects, culprit, loner,
    incident, scene: SCENES[incident],
    clue: ['detail', 'time', 'item'][Math.floor(random() * 3)],
    cleared: shuffle([a, b, c, d, loner], random).slice(0, mode.cleared).map(s => s.id),
    hearts: mode.hearts, questions: mode.questions, notes: [], items: [], memo: '',
  };
}

export function ask(game, suspect, type) {
  const key = `${suspect.id}-${type}`;
  if (game.notes.some(n => n.key === key)) { suspect.mood = 'annoyed'; return; }
  if (game.questions === 0) return;
  game.questions -= 1;
  suspect.mood = Math.random() < 0.3 ? 'nervous' : 'neutral';
  game.notes.push({ key, suspect:suspect.id, type }); // lang.js turns this into words
}

// One hint per case: spend a question to clear one innocent suspect.
export function useHint(game) {
  if (game.hinted || game.questions === 0 || game.modeKey === 'hell') return null;
  const innocent = game.suspects.find(s => s !== game.culprit && !game.cleared.includes(s.id));
  if (!innocent) return null;
  game.hinted = true;
  game.questions -= 1;
  game.cleared.push(innocent.id);
  return innocent;
}

// Valid proof: the culprit's false detail, or the loner saying they were alone. The culprit's own
// "I was with..." also counts once the loner's answer contradicts it. The player must also say
// why: 'detail' for a false detail, 'company' for a false alibi.
export function accuse(game, suspect, proofKey, reason) {
  const asked = key => game.notes.some(n => n.key === key);
  const proofs = { [`${game.culprit.id}-see`]:'detail', [`${game.loner.id}-who`]:'company' };
  if (asked(`${game.loner.id}-who`)) proofs[`${game.culprit.id}-who`] = 'company';
  const correct = suspect === game.culprit && Object.hasOwn(proofs, proofKey) && proofs[proofKey] === reason;
  if (correct) suspect.mood = 'caught';
  else {
    game.hearts -= 1;
    game.wary = true; // everyone else trusts the player less
    suspect.mood = 'angry';
    suspect.pressure = 100;
  }
  return correct;
}

// Statements that clash with a fact, or with what another suspect said.
export function contradictions(game) {
  const marks = new Set();
  const asked = key => game.notes.some(n => n.key === key);
  if (asked(`${game.culprit.id}-see`)) marks.add(`${game.culprit.id}-see`);
  if (asked(`${game.loner.id}-who`) && asked(`${game.culprit.id}-who`)) {
    marks.add(`${game.loner.id}-who`);
    marks.add(`${game.culprit.id}-who`);
  }
  return marks;
}
