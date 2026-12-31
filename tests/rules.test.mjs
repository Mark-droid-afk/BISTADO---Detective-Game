// Every case must have exactly one solution. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCase, seeded, useHint, accuse } from '../js/rules.js';
import { addProfiles } from '../js/profiles.js';
import { statement, setLanguage, truthOf, lieOf, story } from '../js/lang.js';
import { MODES, INCIDENTS, PLACES, SCENES } from '../js/content.js';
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

test('exactly one suspect states a false detail, and it is the culprit', () => each(game => {
  const liars = game.suspects.filter(s => {
    const said = statement(game, { suspect:s.id, type:'see' });
    return said.includes(lieOf(s.place.name, game.clue));
  });
  assert.deepEqual(liars, [game.culprit]);
}));

test('honest suspects back each other up; only the culprit claims company that denies it', () => each(game => {
  const unmatched = game.suspects.filter(s => s.mate && s.mate.mate !== s);
  assert.deepEqual(unmatched, [game.culprit]);
  assert.equal(game.culprit.mate, game.loner);
  assert.equal(game.loner.mate, null);
}));

test('early clues never clear the culprit', () => each((game, mode) => {
  assert.ok(!game.cleared.includes(game.culprit.id));
  assert.equal(game.cleared.length, MODES[mode].cleared);
  const hinted = useHint(game);
  if (hinted) assert.notEqual(hinted, game.culprit);
}));

test('no innocent suspect can be proven guilty', () => {
  for (const mode of Object.keys(MODES)) for (let i = 0; i < 200; i++) {
    const game = make(mode, i);
    heardAll(game);
    const wins = [];
    for (const suspect of game.suspects) for (const note of [...game.notes]) for (const reason of ['detail', 'company']) {
      if (accuse(game, suspect, note.key, reason)) wins.push(suspect);
    }
    assert.ok(wins.length > 0, 'the case can be solved');
    assert.ok(wins.every(s => s === game.culprit), 'only the culprit');
  }
});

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
