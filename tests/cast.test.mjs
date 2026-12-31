// AI suspects may change names and backgrounds, never who is lying.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readCast, applyCast } from '../js/cast.js';
import { createCase, seeded } from '../js/rules.js';
import { addProfiles } from '../js/profiles.js';

const NAMES = ['Dodong', 'Inday', 'Jepoy', 'Mimi', 'Kaloy', 'Sisa'];
export const sample = () => NAMES.map((name, i) => ({ id:`s${i + 1}`, name, role:['Vendor', 'Tindera', 'Vendor'], appearance:'Short hair, blue shirt, a watch',
  personality:['Calm and nosy', 'Kalmado at usisera', 'Chill pero nosy'], history:['Lost a raffle once.', 'Natalo sa ripa dati.', 'Natalo sa raffle before.'],
  nervous_habit:'Taps the table', friend_id:`s${(i + 1) % 6 + 1}`, rival_id:`s${(i + 2) % 6 + 1}`, voice:'Shy',
  look:{ skin:'tan', hairStyle:'bun', hairColor:'#221100', shirt:'#336699', glasses:false } }));

test('a good answer is applied without changing the solution', () => {
  const random = seeded('cast');
  const game = createCase('hard', random);
  addProfiles(game.suspects, random, game.offense);
  const before = [game.culprit.id, game.loner.id, game.suspects.map(s => s.mate?.id ?? null)];
  applyCast(game.suspects, readCast(sample()));
  assert.deepEqual([game.culprit.id, game.loner.id, game.suspects.map(s => s.mate?.id ?? null)], before);
  assert.deepEqual(game.suspects.map(s => s.name), NAMES);
  for (const s of game.suspects) assert.ok(s.profile.motive && s.profile.friend !== s.name && s.profile.rival !== s.profile.friend);
});

test('bad answers are rejected so built-in profiles are used', () => {
  const broken = change => { const list = sample(); change(list); return readCast(list); };
  assert.equal(readCast(null), null);
  assert.equal(readCast({ error:'Profiles unavailable' }), null);
  assert.equal(broken(l => l.pop()), null);
  assert.equal(broken(l => { l[1].name = l[0].name; }), null);
  assert.equal(broken(l => { l[0].name = '<img src=x>'; }), null);
  assert.equal(broken(l => { l[0].friend_id = l[0].id; }), null);
  assert.equal(broken(l => { delete l[3].history; }), null);
});

test('markup is stripped from text', () => {
  const list = sample();
  list[0].history = '<b onclick="x">Hello</b>';
  assert.ok(!/[<>"]/.test(readCast(list)[0].history[0]));
});
