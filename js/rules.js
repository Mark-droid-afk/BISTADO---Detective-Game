// Pure game rules: no DOM and no storage.
import { NAMES, MODES, RULES, INCIDENTS, PLACES, SCENES, MURDER } from './content.js';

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

// Who sits where, and who is not straight with you. `loner` is always the person whose
// "I was alone" breaks the culprit's alibi.
function seating(rule, [culprit, a, b, c, d, e], places) {
  const seat = (s, place, mate) => Object.assign(s, { place, mate });
  seat(a, places[0], b); seat(b, places[0], a);
  if (rule !== 'plain') a.part = 'muddled'; // wrong detail, honest company
  if (rule === 'secret') {
    // c is used as the culprit's alibi; e uses d the same way, for a harmless reason.
    seat(c, places[1], null); seat(culprit, places[1], c);
    seat(d, places[2], null); seat(e, places[2], d);
    e.part = 'secret';
    return c;
  }
  if (rule === 'cover') {
    // culprit and d back each other up; e was in that place and saw neither.
    seat(c, places[1], null);
    seat(culprit, places[2], d); seat(d, places[2], culprit); seat(e, places[2], null);
    d.part = 'accomplice';
    return e;
  }
  seat(c, places[1], d); seat(d, places[1], c);
  seat(e, places[2], null); seat(culprit, places[2], e);
  return e;
}

export function createCase(modeKey, random = Math.random, fixedIncident, level) {
  const mode = MODES[modeKey];
  const rule = level || mode.rule || 'plain';
  const places = shuffle(PLACES, random).slice(0, 3);
  const suspects = shuffle(NAMES, random).slice(0, 6).map((name, id) => ({ id, name, mood:'neutral', label:'' }));
  const order = shuffle(suspects, random);
  const culprit = order[0];
  const loner = seating(rule, order, places);
  // A Hell-level case with no chosen incident is always a murder.
  const murder = !fixedIncident && rule === 'cover';
  const offense = fixedIncident ? Object.keys(INCIDENTS).find(k => INCIDENTS[k].includes(fixedIncident))
    : murder ? 'crime' : mode.offense || shuffle(Object.keys(INCIDENTS), random)[0];
  const incident = fixedIncident || shuffle(murder ? [...MURDER] : INCIDENTS[offense], random)[0];
  return {
    modeKey, mode, rule, offense, places, suspects, culprit, loner,
    incident, scene: SCENES[incident],
    clue: ['detail', 'time', 'item'][Math.floor(random() * 3)],
    // Early clues never clear a suspect who is there to mislead.
    cleared: shuffle(order.slice(1).filter(s => !s.part), random).slice(0, mode.cleared).map(s => s.id),
    hearts: mode.hearts, questions: level ? RULES[rule].questions : mode.questions, notes: [], items: [], memo: '',
  };
}

// The kinds of proof this case asks for.
export const needs = game => RULES[game.rule || 'plain'].need;
// True when what this suspect says they noticed is wrong.
export const misremembers = (game, suspect) => suspect === game.culprit || suspect.part === 'muddled';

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
  const innocent = game.suspects.find(s => s !== game.culprit && !s.part && !game.cleared.includes(s.id));
  if (!innocent) return null;
  game.hinted = true;
  game.questions -= 1;
  game.cleared.push(innocent.id);
  return innocent;
}

// What one shown statement proves about the culprit: 'detail', 'company' or nothing. The
// culprit's false detail is one proof. The loner saying they were alone is the other, and once
// heard, the culprit's own "I was with..." counts too.
function proves(game, key) {
  if (key === `${game.culprit.id}-see`) return 'detail';
  if (key === `${game.loner.id}-who`) return 'company';
  if (key === `${game.culprit.id}-who` && game.notes.some(n => n.key === `${game.loner.id}-who`)) return 'company';
  return null;
}

// Judges `[{ key, reason }]` against the level's rule. Returns '' for a solved case, otherwise
// why it failed.
export function judgeProofs(game, suspect, shown) {
  if (!shown.length) return 'none';
  if (suspect !== game.culprit) return 'innocent';
  const need = needs(game);
  const good = shown.filter(p => proves(game, p.key));
  if (!good.length) return 'weak';
  const fitting = good.filter(p => proves(game, p.key) === p.reason).map(p => p.reason);
  if (!fitting.length) return 'reason';
  if (need[0] === 'either') return '';
  if (need.every(kind => fitting.includes(kind))) return '';
  return need.length > 1 ? 'both' : 'company';
}

export function accuse(game, suspect, shown) {
  const failed = judgeProofs(game, suspect, shown);
  if (!failed) suspect.mood = 'caught';
  else {
    game.hearts -= 1;
    game.wary = true; // everyone else trusts the player less
    suspect.mood = 'angry';
    suspect.pressure = 100;
  }
  return !failed;
}

// Statements that clash with a fact, or with what another suspect said. A clash is not yet
// guilt: on higher levels honest people clash too.
export function contradictions(game) {
  const marks = new Set();
  const asked = key => game.notes.some(n => n.key === key);
  for (const s of game.suspects) {
    if (misremembers(game, s) && asked(`${s.id}-see`)) marks.add(`${s.id}-see`);
    if (!s.mate || !asked(`${s.id}-who`)) continue;
    // Anyone in the same place who says they were alone, or a partner who says otherwise.
    for (const other of game.suspects) {
      if (other === s || !asked(`${other.id}-who`)) continue;
      const denies = (other === s.mate && other.mate !== s) || (!other.mate && other.place === s.place);
      if (denies) marks.add(`${s.id}-who`).add(`${other.id}-who`);
    }
  }
  return marks;
}
