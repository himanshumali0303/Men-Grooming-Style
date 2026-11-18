import test from 'node:test';
import assert from 'node:assert/strict';

import { recommend } from '../src/rules.mjs';

function style(overrides) {
  return {
    id: 1,
    name: 'Style',
    description: 'A style.',
    faceShapes: [],
    hairTypes: [],
    length: 'short',
    maintenance: 'medium',
    tags: [],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

test('faceShape match scores +3 and hairType match scores +2', () => {
  const hairstyles = [
    style({ name: 'Alpha', faceShapes: ['oval'], hairTypes: ['straight'] }),
    style({ id: 2, name: 'Beta', faceShapes: ['round'], hairTypes: ['wavy'] }),
  ];
  const result = recommend({ hairstyles, faceShape: 'oval', hairType: 'straight' });

  assert.equal(result.matches.length, 1);
  const match = result.matches[0];
  assert.equal(match.name, 'Alpha');
  assert.equal(match.score, 5);
  assert.deepEqual(match.matchedRules, ['faceShape match: Alpha', 'hairType match: Alpha']);
});

test('length bonus adds +1 only when length is provided and matches', () => {
  const hairstyles = [
    style({ name: 'Short One', faceShapes: ['oval'], hairTypes: ['straight'], length: 'short' }),
    style({ id: 2, name: 'Long One', faceShapes: ['oval'], hairTypes: ['straight'], length: 'long' }),
  ];

  const withLength = recommend({ hairstyles, faceShape: 'oval', hairType: 'straight', length: 'short' });
  const shortMatch = withLength.matches.find((match) => match.name === 'Short One');
  const longMatch = withLength.matches.find((match) => match.name === 'Long One');
  assert.equal(shortMatch.score, 6);
  assert.ok(shortMatch.matchedRules.includes('length match: Short One'));
  assert.equal(longMatch.score, 5);
  assert.ok(!longMatch.matchedRules.includes('length match: Long One'));

  const withoutLength = recommend({ hairstyles, faceShape: 'oval', hairType: 'straight' });
  const plainShort = withoutLength.matches.find((match) => match.name === 'Short One');
  assert.equal(plainShort.score, 5);
  assert.ok(!plainShort.matchedRules.includes('length match: Short One'));
});

test('low maintenance bonus applies for fine and straight hair types only', () => {
  const lowMaintenance = style({ name: 'Easy', faceShapes: ['round'], hairTypes: ['fine'], length: 'short', maintenance: 'low' });
  const highMaintenance = style({ id: 2, name: 'Hard', faceShapes: ['round'], hairTypes: ['thick'], length: 'short', maintenance: 'high' });
  const curlyLow = style({ id: 3, name: 'Curly Easy', faceShapes: ['round'], hairTypes: ['curly'], length: 'short', maintenance: 'low' });

  const fineResult = recommend({ hairstyles: [lowMaintenance, highMaintenance, curlyLow], faceShape: 'heart', hairType: 'fine' });
  const easyMatch = fineResult.matches.find((match) => match.name === 'Easy');
  assert.equal(easyMatch.score, 3);
  assert.ok(easyMatch.matchedRules.includes('low maintenance suits fine'));
  const curlyMatch = fineResult.matches.find((match) => match.name === 'Curly Easy');
  assert.equal(curlyMatch.score, 1);
  assert.deepEqual(curlyMatch.matchedRules, ['low maintenance suits fine']);
  assert.ok(!fineResult.matches.some((match) => match.name === 'Hard'));

  const straightResult = recommend({
    hairstyles: [style({ name: 'Straight Easy', hairTypes: ['straight'], maintenance: 'low' })],
    faceShape: 'heart',
    hairType: 'straight',
  });
  const straightMatch = straightResult.matches[0];
  assert.ok(straightMatch.matchedRules.includes('low maintenance suits straight'));
  assert.equal(straightMatch.score, 3);
});

test('no matches returns empty matches and empty rulesApplied', () => {
  const hairstyles = [
    style({ name: 'Alpha', faceShapes: ['square'], hairTypes: ['coily'], maintenance: 'high' }),
    style({ id: 2, name: 'Beta', faceShapes: ['heart'], hairTypes: ['thick'], maintenance: 'medium' }),
  ];
  const result = recommend({ hairstyles, faceShape: 'oval', hairType: 'curly' });
  assert.deepEqual(result, { matches: [], rulesApplied: [] });
});

test('matches sort by score desc then name asc, and ordering is deterministic', () => {
  const hairstyles = [
    style({ name: 'Zulu', faceShapes: ['oval'] }),
    style({ id: 2, name: 'Alpha', faceShapes: ['oval'] }),
    style({ id: 3, name: 'Mike', faceShapes: ['oval'], hairTypes: ['wavy'], length: 'medium', maintenance: 'low' }),
  ];
  const input = { hairstyles, faceShape: 'oval', hairType: 'fine', length: 'medium' };

  const first = recommend(input);
  const second = recommend(input);
  assert.deepEqual(first, second);

  const scores = first.matches.map((match) => match.score);
  for (let i = 1; i < scores.length; i += 1) {
    assert.ok(scores[i] <= scores[i - 1], 'scores must be non-increasing');
  }

  const tied = first.matches.filter((match) => match.score === 3);
  assert.deepEqual(tied.map((match) => match.name), ['Alpha', 'Zulu']);

  const top = first.matches[0];
  assert.equal(top.name, 'Mike');
  assert.equal(top.score, 5);
});

test('rulesApplied is the deduped, sorted union of matched rules', () => {
  const hairstyles = [
    style({ name: 'Alpha', faceShapes: ['oval'], hairTypes: ['fine'], maintenance: 'low' }),
    style({ id: 2, name: 'Beta', faceShapes: ['oval'], hairTypes: ['fine'], maintenance: 'low' }),
  ];
  const result = recommend({ hairstyles, faceShape: 'oval', hairType: 'fine' });

  const expected = [
    'faceShape match: Alpha',
    'faceShape match: Beta',
    'hairType match: Alpha',
    'hairType match: Beta',
    'low maintenance suits fine',
  ];
  assert.deepEqual(result.rulesApplied, expected);
  assert.equal(new Set(result.rulesApplied).size, result.rulesApplied.length);

  const union = new Set();
  for (const match of result.matches) {
    for (const rule of match.matchedRules) union.add(rule);
  }
  assert.deepEqual([...union].sort(), result.rulesApplied);
});

test('empty hairstyle list returns empty results', () => {
  assert.deepEqual(recommend({ hairstyles: [], faceShape: 'oval', hairType: 'fine' }), {
    matches: [],
    rulesApplied: [],
  });
});
