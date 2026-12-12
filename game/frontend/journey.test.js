import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { STORAGE_KEY, validateSavedProgress } = require('../static/journey.js');

const SAMPLE_ROAD = {
  version: 1,
  heroes: [
    'guy', 'elion', 'curogana', 'chruna', 'mara', 'ilyra', 'vesper',
    'sera', 'kahiko', 'cassian', 'rowan', 'rogue', 'druid'
  ].map(id => ({ id, name: id, class_label: 'Hero', figure: id, levels: [] })),
  regions: [
    { id: 0, roman: 'I', name: 'Sunlit Shires', level: 1, start_node: 'n1_1', boss_node: 'n1_4' },
    { id: 1, roman: 'II', name: 'The Mistfens', level: 2, start_node: 'n2_1', boss_node: 'n2_4' },
    { id: 2, roman: 'III', name: 'Ember Crags', level: 3, start_node: 'n3_1', boss_node: 'n3_4' },
    { id: 3, roman: 'IV', name: 'The Sunken Barrows', level: 4, start_node: 'n4_1', boss_node: 'n4_4' },
    { id: 4, roman: 'V', name: 'The Thornspire', level: 5, start_node: 'n5_1', boss_node: 'n5_4' }
  ],
  shrines: [
    { id: 's1', region: 0, choices: [{ id: 'beacon' }, { id: 'embers' }] },
    { id: 's2', region: 2, choices: [{ id: 'vent' }, { id: 'seal' }] },
    { id: 's3', region: 3, choices: [{ id: 'kindle' }, { id: 'silence' }] }
  ],
  places: [
    { id: 'n1_1', region: 0, level: 1, kind: 'fight' },
    { id: 'n1_4', region: 0, level: 1, kind: 'boss' },
    { id: 'n2_1', region: 1, level: 2, kind: 'fight' },
    { id: 'n2_2b', region: 1, level: 2, kind: 'fight', opens_gate: 'gate_fens' },
    { id: 'n2_3s', region: 1, level: 2, kind: 'secret', gated_by: 'gate_fens' },
    { id: 'n2_4', region: 1, level: 2, kind: 'boss' },
    { id: 'n3_1', region: 2, level: 3, kind: 'fight' },
    { id: 'n3_4', region: 2, level: 3, kind: 'boss' },
    { id: 'n4_1', region: 3, level: 4, kind: 'fight' },
    { id: 'n4_2a', region: 3, level: 4, kind: 'fight', opens_gate: 'gate_barrows' },
    { id: 'n4_3s', region: 3, level: 4, kind: 'secret', gated_by: 'gate_barrows' },
    { id: 'n4_4', region: 3, level: 4, kind: 'boss' },
    { id: 'n5_1', region: 4, level: 5, kind: 'fight' },
    { id: 'n5_4', region: 4, level: 5, kind: 'boss' }
  ]
};

test('STORAGE_KEY is stable and valid saves round-trip cleanly', () => {
  assert.equal(STORAGE_KEY, 'ff_green_road_v1');
  const out = validateSavedProgress({
    party: ['guy', 'elion', 'rogue', 'druid'],
    level: 2,
    unlockedRegion: 1,
    activeLand: 1,
    currentNode: 'n2_3s',
    lastCampNode: 'n2_2b',
    cleared: { n1_1: true, n1_4: true, n2_1: true, n2_2b: true },
    choices: { s1: 'beacon' },
    victories: 5,
    lastVictory: 'battle_id-1:42',
    retreats: 1,
    monsterAi: 'tactical_preview',
    updatedAt: 1700000000000
  }, SAMPLE_ROAD);
  assert.ok(out);
  assert.deepEqual(out.party, ['guy', 'elion', 'rogue', 'druid']);
  assert.equal(out.level, 2);
  assert.equal(out.unlockedRegion, 1);
  assert.equal(out.activeLand, 1);
  assert.equal(out.currentNode, 'n2_3s');
  assert.equal(out.gatesOpen.gate_fens, true);
  assert.equal(out.choices.s1, 'beacon');
  assert.equal(out.victories, 5);
  assert.equal(out.lastVictory, 'battle_id-1:42');
  assert.equal(validateSavedProgress({ ...out, lastVictory: {} }, SAMPLE_ROAD).lastVictory, null);
  assert.equal(validateSavedProgress({ ...out, lastVictory: undefined }, SAMPLE_ROAD).lastVictory, null);
  assert.equal(out.retreats, 1);
  assert.equal(out.finished, false);
  assert.equal(out.monsterAi, 'tactical_preview');
});

test('rejects broken, wrong-count, duplicate, or unknown party data safely', () => {
  for (const bad of [
    null,
    undefined,
    'not-an-object',
    [],
    {},
    { party: ['guy', 'elion', 'rogue'] },
    { party: ['guy', 'elion', 'rogue', 'druid', 'mara'] },
    { party: ['guy', 'guy', 'rogue', 'druid'] },
    { party: ['guy', 'ogre', 'rogue', 'druid'] },
    { party: ['guy', 42, 'rogue', 'druid'] }
  ]) {
    assert.equal(validateSavedProgress(bad, SAMPLE_ROAD), null);
  }
});

test('reconciles forged unlocks, forged gates, forged finished, bad shrines, and prototype keys', () => {
  const hostile = JSON.parse(`{
    "party": ["guy", "elion", "curogana", "mara"],
    "level": 99,
    "unlockedRegion": 4,
    "activeLand": 4,
    "currentNode": "n2_3s",
    "lastCampNode": "n5_4",
    "cleared": { "n1_1": true, "bogus": true, "n1_4": "yes", "__proto__": true },
    "gatesOpen": { "gate_fens": true, "gate_barrows": true },
    "choices": { "s1": "vent", "s99": "beacon", "constructor": "x" },
    "victories": -50,
    "retreats": "infinite",
    "finished": true,
    "monsterAi": "cheat"
  }`);
  const out = validateSavedProgress(hostile, SAMPLE_ROAD);
  assert.ok(out);
  // Boss n1_4 was string "yes" (not boolean true), so unlockedRegion stays 0 and level stays 1
  assert.equal(out.unlockedRegion, 0);
  assert.equal(out.level, 1);
  assert.equal(out.activeLand, 0);
  assert.equal(out.currentNode, 'n1_1');
  assert.equal(out.lastCampNode, 'n1_1');
  assert.deepEqual(out.cleared, { n1_1: true });
  assert.deepEqual(out.gatesOpen, {});
  assert.deepEqual(out.choices, {});
  assert.equal(out.victories, 1);
  assert.equal(out.retreats, 0);
  assert.equal(out.finished, false);
  assert.equal(out.monsterAi, undefined);
});

test('forged n5_4 cleared without prior bosses cannot mark journey finished', () => {
  const forgedEnd = validateSavedProgress({
    party: ['guy', 'chruna', 'rogue', 'ilyra'],
    cleared: { n5_4: true },
    finished: true,
    unlockedRegion: 4,
    level: 5
  }, SAMPLE_ROAD);
  assert.ok(forgedEnd);
  assert.equal(forgedEnd.unlockedRegion, 0);
  assert.equal(forgedEnd.level, 1);
  assert.equal(forgedEnd.finished, false);
});

test('shrine land numbers from the road API survive a save and reload', () => {
  const road = { ...SAMPLE_ROAD, shrines: SAMPLE_ROAD.shrines.map(({ region, ...s }) => ({ ...s, land: region })) };
  const walk = { party: ['guy', 'elion', 'rogue', 'druid'], currentNode: 's1', lastCampNode: 's1' };
  const start = validateSavedProgress(walk, road);
  assert.equal(start.activeLand, 0);
  assert.equal(start.currentNode, 's1');
  const later = { ...walk, currentNode: 's2', lastCampNode: 's2' };
  const early = validateSavedProgress(later, road);
  assert.equal(early.currentNode, 'n1_1');
  assert.equal(early.lastCampNode, 'n1_1');
  const open = validateSavedProgress({ ...later, cleared: { n1_4: true, n2_4: true } }, road);
  assert.equal(open.activeLand, 2);
  assert.equal(open.currentNode, 's2');
});
