import test from 'node:test';
import assert from 'node:assert/strict';
import {fallback} from '../lib/engine.mjs';
import {prepareRealityCheck, verifyAnalysis, demoAnnotations} from '../lib/demo-workflow.mjs';

const messy = [
  'hey! 😊 so we need a website for our bakery.\nASAP pls. It should look MODERN.',
  'Hi team,\nPlease build a clean website.\nBest,\nPriya (priya@brand.com)',
  '- Build a CLEAN website\n- Contact form\n- Launch within 3 weeks'
];

for (const [index, original] of messy.entries()) {
  test('Reality Check preserves verifiable evidence for messy input '+(index+1), () => {
    const prepared = prepareRealityCheck(original);
    const result = verifyAnalysis(fallback(prepared.text), original);
    assert.ok(result.confirmed.length);
    assert.ok([...result.confirmed, ...result.unclear].every(item => original.includes(item.quote)));
    assert.ok(result.unclear.length);
  });
}

test('Reality Check retains the original and removes email greetings and signatures', () => {
  const prepared = prepareRealityCheck(messy[1]);
  assert.equal(prepared.original, messy[1]);
  assert.equal(prepared.text, 'Please build a clean website.');
  assert.equal(prepared.removed, true);
  assert.equal(prepareRealityCheck(messy[2]).removed, false);
});

test('unverified quotes are removed before display', () => {
  const result = verifyAnalysis({confirmed:[{quote:'website'},{quote:'invented'}],unclear:[{quote:'modern'}]}, 'A website');
  assert.deepEqual(result.confirmed, [{quote:'website'}]);
  assert.deepEqual(result.unclear, []);
});

test('Demo Mode explains each category and missing decisions', () => {
  const result = fallback('Build a modern website quickly.');
  const annotations = demoAnnotations(result);
  assert.equal(annotations.length, result.confirmed.length + result.unclear.length + result.missing.length);
  assert.ok(annotations.every(item => item.reason));
  assert.ok(annotations.some(item => item.kind === 'Missing' && item.quote === 'Deadline' && /date|duration/i.test(item.reason)));
});
