import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStakeholderQuestions, compareScope, buildBriefExportHtml, decodeSharePayload } from '../lib/round3.mjs';

test('stakeholder wizard creates distinct role-specific questions from project context', () => {
  const roles = buildStakeholderQuestions({ source: '5-page website with photos and hosting', missing: [{ label: 'Budget', question: 'What is the budget?' }] });
  assert.deepEqual(roles.map(role => role.id), ['client', 'designer', 'developer', 'content']);
  assert.ok(roles.find(role => role.id === 'developer').questions.some(question => /hosting|account/i.test(question)));
  assert.ok(roles.find(role => role.id === 'content').questions.some(question => /content asset/i.test(question)));
});

test('scope comparison detects additions, removals, ambiguity, expansion and conflicts', () => {
  const result = compareScope('Build a 5-page website. Budget is ₹50,000. Deadline is 30 June.', 'Build a 8-page website. Budget is ₹80,000. Deadline is 15 July. Add payment integration quickly.');
  assert.ok(result.added.some(line => /8-page/i.test(line)));
  assert.ok(result.removed.some(line => /5-page/i.test(line)));
  assert.ok(result.ambiguities.some(item => /quickly/i.test(item.term)));
  assert.ok(result.expansions.some(line => /payment integration/i.test(line)));
  assert.ok(result.contradictions.some(item => item.label === 'Page count'));
  assert.ok(result.contradictions.some(item => item.label === 'Budget amount'));
});

test('export contains selected template, client approval and only opted-in internal notes', () => {
  const hidden = buildBriefExportHtml({ template: 'formal', data: { brief: ['5-page website'], internalNotes: 'Private estimate' } });
  assert.match(hidden, /Project Proposal/);
  assert.match(hidden, /Client review and approval/);
  assert.doesNotMatch(hidden, /Private estimate/);
  const shown = buildBriefExportHtml({ template: 'detailed', data: { internalNotes: 'Private estimate' }, includeInternalNotes: true });
  assert.match(shown, /Private estimate/);
});

test('share payloads decode from a questionnaire or response URL hash', () => {
  const payload = { role: 'designer', questions: ['Brand guidelines?'] };
  const url = 'https://example.test/#brq=' + encodeURIComponent(JSON.stringify(payload));
  assert.deepEqual(decodeSharePayload(url, 'brq'), payload);
  assert.equal(decodeSharePayload(url, 'missing'), null);
});
