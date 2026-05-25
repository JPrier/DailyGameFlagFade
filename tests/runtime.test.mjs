import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { createRuntime } from '../dist/runtime/index.js';

const root = path.resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'content/manifest.json'), 'utf8'));
const fixture = JSON.parse(fs.readFileSync(path.join(root, 'content/puzzles/v1/puzzle-0748.json'), 'utf8'));

test('validateContent accepts the manifest and rejects the wrong spec version', async () => {
  const runtime = await createRuntime();
  assert.equal((await runtime.validateContent({ contentManifest: manifest })).ok, true);

  const invalid = clone(manifest);
  invalid.extension.specVersion = 'flag-fade.spec.v0';
  const result = await runtime.validateContent({ contentManifest: invalid });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((item) => item.path === 'extension.specVersion'));
});

test('validatePuzzle accepts the fixture and rejects required missing fields', async () => {
  const runtime = await createRuntime();
  assert.equal((await runtime.validatePuzzle({ puzzle: fixture })).ok, true);

  const removals = [
    ['schemaVersion'],
    ['gameId'],
    ['puzzleId'],
    ['seed'],
    ['display', 'title'],
    ['display', 'initialPrompt'],
    ['extension'],
    ['extension', 'answer'],
    ['extension', 'answer', 'canonicalName'],
    ['extension', 'answer', 'aliases'],
    ['extension', 'answer', 'iso2'],
    ['extension', 'answer', 'iso3'],
    ['extension', 'assetStages'],
    ['extension', 'clues', 'dominantColors'],
    ['extension', 'similarFlags'],
  ];

  for (const pathParts of removals) {
    const invalid = clone(fixture);
    removePath(invalid, pathParts);
    const result = await runtime.validatePuzzle({ puzzle: invalid });
    assert.equal(result.ok, false, `expected missing ${pathParts.join('.')} to fail`);
  }
});

test('createInitialState does not leak answer fields into publicState', async () => {
  const runtime = await createRuntime();
  const state = await runtime.createInitialState({ contentManifest: manifest, puzzle: fixture, date: '2026-05-22' });
  const publicJson = JSON.stringify(state.publicState);
  assert.equal(state.status, 'in_progress');
  assert.equal(state.currentStage, 0);
  assert.doesNotMatch(publicJson, /Japan|Nippon|Nihon|JPN|country:japan/i);
});

test('submitGuess rejects invalid input without consuming guesses', async () => {
  const runtime = await createRuntime();
  const state = await runtime.createInitialState({ contentManifest: manifest, puzzle: fixture, date: '2026-05-22' });
  const result = await runtime.submitGuess({ puzzle: fixture, state, input: { kind: 'text', value: 'Atlantis' } });
  assert.equal(result.evaluation.outcome, 'invalid');
  assert.equal(result.evaluation.consumedGuess, false);
  assert.equal(result.state.guessCount, 0);
  assert.equal(result.state.currentStage, 0);
});

test('submitGuess returns stable feedback keys for wrong valid guesses', async () => {
  const runtime = await createRuntime();
  const state = await runtime.createInitialState({ contentManifest: manifest, puzzle: fixture, date: '2026-05-22' });
  const result = await runtime.submitGuess({ puzzle: fixture, state, input: { kind: 'text', value: 'Canada' } });
  assert.equal(result.evaluation.outcome, 'incorrect');
  assert.equal(result.evaluation.consumedGuess, true);
  assert.deepEqual(result.evaluation.feedback.map((item) => item.key), [
    'continent',
    'dominantColors',
    'emblem',
    'stripeOrientation',
    'aspectRatio',
    'similar',
  ]);
  assert.equal(result.evaluation.feedback.find((item) => item.key === 'dominantColors')?.value, true);

  const partial = await runtime.submitGuess({ puzzle: fixture, state, input: { kind: 'text', value: 'United States' } });
  assert.equal(partial.evaluation.feedback.find((item) => item.key === 'dominantColors')?.value, false);
});

test('aliases win and share text excludes the answer', async () => {
  const runtime = await createRuntime();
  const state = await runtime.createInitialState({ contentManifest: manifest, puzzle: fixture, date: '2026-05-22' });
  const result = await runtime.submitGuess({ puzzle: fixture, state, input: { kind: 'text', value: 'JP' } });
  assert.equal(result.state.status, 'won');
  assert.equal(result.evaluation.outcome, 'correct');
  const share = await runtime.buildShareText({ puzzle: fixture, state: result.state });
  assert.match(share, /Flag Fade 2026-05-22/);
  assert.match(share, /Result: 1\/6/);
  assert.doesNotMatch(share, /Japan|Nippon|Nihon|JPN/i);
});

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function removePath(object, pathParts) {
  let target = object;
  for (const part of pathParts.slice(0, -1)) target = target?.[part];
  if (target) delete target[pathParts.at(-1)];
}
