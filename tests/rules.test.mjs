// Every case must have exactly one solution. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCase, seeded, useHint, judgeProofs, needs } from '../js/rules.js';
import { addProfiles } from '../js/profiles.js';
import { statement, setLanguage, truthOf, lieOf, story } from '../js/lang.js';
import { MODES, ENDLESS, MURDER, INCIDENTS, PLACES, SCENES } from '../js/content.js';
import { SAGAS } from '../js/sagas.js';

const CASES = 2000;
const make = (mode, i) => {
  const random = seeded(`${mode}-${i}`);
  const game = createCase(mode, random);
  addProfiles(game.suspects, random, game.offense);
  return game;
};
const each = check => { for (const mode of Object.keys(MODES)) for (let i = 0; i < CASES; i++) check(make(mode, i), mode); };
const heardAll = game => game.suspects.forEach(s => ['who', 'see'].forEach(type => game.notes.push({ key:`${s.id}-${type}`, suspect:s.id, type })));

const says = (game, s) => statement(game, { suspect:s.id, type:'see' });
const wrongDetail = game => game.suspects.filter(s => says(game, s).includes(lieOf(s.place.name, game.clue)));
// Someone's company is disputed by a partner, or by a person who was alone in the same place.
const disputed = game => game.suspects.filter(s => s.mate && (s.mate.mate !== s || game.suspects.some(o => o !== s && !o.mate && o.place === s.place)));
const parts = game => game.suspects.map(s => s.part).filter(Boolean).sort();

test('only the culprit has both a false detail and disputed company', () => each(game => {
  const both = wrongDetail(game).filter(s => disputed(game).includes(s));
  assert.deepEqual(both, [game.culprit]);
  assert.equal(game.loner.mate, null);
  assert.equal(game.loner.place, game.culprit.place);
}));

test('each level lies in its own way', () => each((game, mode) => {
  const expected = { easy:[[], 1, 1], medium:[['muddled'], 2, 1], hard:[['muddled', 'secret'], 2, 2], hell:[['accomplice', 'muddled'], 2, 2], endless:[[], 1, 1] }[mode];
  assert.deepEqual(parts(game), expected[0]);
  assert.equal(wrongDetail(game).length, expected[1]);
  assert.equal(disputed(game).length, expected[2]);
}));

test('a friend backs the culprit up only when someone is covering', () => each(game => {
  assert.equal(game.culprit.mate.mate === game.culprit, game.rule === 'cover');
}));

test('early clues never clear the culprit or a misleading suspect', () => each((game, mode) => {
  assert.ok(!game.cleared.includes(game.culprit.id));
  assert.equal(game.cleared.length, MODES[mode].cleared);
  assert.ok(game.cleared.every(id => !game.suspects[id].part));
  const hinted = useHint(game);
  if (hinted) assert.ok(hinted !== game.culprit && !hinted.part);
}));

// Every accusation a player could make with everything heard: any suspect, up to two statements.
function solutions(game) {
  const shown = game.notes.flatMap(n => ['detail', 'company'].map(reason => ({ key:n.key, reason })));
  const lists = [...shown.map(p => [p]), ...shown.flatMap(p => shown.map(q => [p, q]))];
  return game.suspects.flatMap(suspect => lists.filter(list => !judgeProofs(game, suspect, list)).map(list => ({ suspect, list })));
}

test('every level can be solved, and only by naming the culprit', () => {
  for (const level of [...Object.keys(MODES), ...ENDLESS]) for (let i = 0; i < 40; i++) {
    const game = MODES[level] ? make(level, i) : createCase('endless', seeded(`${level}-${i}`), undefined, level);
    if (!MODES[level]) addProfiles(game.suspects, seeded('p'), game.offense);
    heardAll(game);
    const wins = solutions(game);
    assert.ok(wins.length > 0, 'the case can be solved');
    assert.ok(wins.every(w => w.suspect === game.culprit), 'only the culprit');
    if (needs(game).length > 1) assert.ok(wins.every(w => new Set(w.list.map(p => p.reason)).size === 2), 'two proofs');
  }
});

test('a wrong detail alone does not convict above easy', () => each((game, mode) => {
  heardAll(game);
  const detail = [{ key:`${game.culprit.id}-see`, reason:'detail' }];
  assert.equal(judgeProofs(game, game.culprit, detail), { easy:'', medium:'company', hard:'both', hell:'both', endless:'' }[mode]);
}));

test('the same daily seed gives the same case', () => {
  const summary = () => { const g = createCase('medium', seeded('2026-12-31')); return [g.incident, g.culprit.name, g.clue, g.suspects.map(s => s.name)]; };
  assert.deepEqual(summary(), summary());
});

test('every clue differs from its lie, in all three languages', () => {
  for (const language of ['en', 'tl', 'taglish']) {
    setLanguage(language);
    for (const place of PLACES) for (const kind of ['detail', 'time', 'item']) assert.notEqual(truthOf(place.name, kind), lieOf(place.name, kind));
  }
});

test('every incident and story chapter has a scene and text', () => {
  const all = Object.values(INCIDENTS).flat();
  for (const language of ['en', 'tl', 'taglish']) {
    setLanguage(language);
    for (const incident of all) { assert.ok(SCENES[incident]); assert.ok(story(incident).title); assert.ok(story(incident).text); }
  }
  for (const saga of Object.values(SAGAS)) for (const chapter of saga.chapters) assert.ok(all.includes(chapter.incident), chapter.incident);
});

test('every Hell case is a murder, with its own story and text', () => each((game, mode) => {
  if (mode === 'hell') assert.ok(MURDER.has(game.incident));
}));
