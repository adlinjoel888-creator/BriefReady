import test from 'node:test';
import assert from 'node:assert/strict';
import { briefHtml, compareScope, createStakeholderQuestions } from '../lib/round3.mjs';

test('stakeholder wizard creates distinct role questions', () => {
  const questions = createStakeholderQuestions(['Client', 'Designer']);
  assert.equal(questions.Client.length, 3);
  assert.equal(questions.Designer.length, 3);
  assert.notDeepEqual(questions.Client, questions.Designer);
});

test('scope comparison reports additions, removals, new ambiguity and possible contradiction', () => {
  const result = compareScope('Build a website. Include a contact form.', 'Build a website. Maybe launch quickly. Exclude a contact form.');
  assert.deepEqual(result.added, ['Maybe launch quickly.', 'Exclude a contact form.']);
  assert.deepEqual(result.removed, ['Include a contact form.']);
  assert.deepEqual(result.ambiguities, ['maybe', 'quickly']);
  assert.equal(result.contradictions.length, 1);
});

test('brief export has template content, approval boxes and escaped user content', () => {
  const html = briefHtml({ title: '<Project>', mode: 'formal', source: 'private source', brief: ['<scope>'], questions: ['q'], nextSteps: ['Confirm scope'], includeInternal: false });
  assert.match(html, /&lt;Project&gt;/);
  assert.match(html, /&lt;scope&gt;/);
  assert.match(html, /Client approval/);
  assert.match(html, /Confirm scope/);
  assert.doesNotMatch(html, /private source/);
});
