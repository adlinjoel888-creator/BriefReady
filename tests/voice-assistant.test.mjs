import test from 'node:test';
import assert from 'node:assert/strict';
import {speechTranscript, appendTranscript, assistantContent, coachingSteps, validAssistantFlag} from '../lib/voice-assistant.mjs';
import {suggestWithLocalModel} from '../lib/local-model.mjs';

test('speech results use the latest complete list including interim text', () => {
  assert.equal(speechTranscript([[{transcript:'Build a site'}],[{transcript:'with a form'}]]), 'Build a site with a form');
  assert.equal(speechTranscript([]), '');
});

test('inserting a reviewed transcript preserves the typed request', () => {
  assert.equal(appendTranscript('Build a site.  ', ' Add a form. '), 'Build a site. Add a form.');
  assert.equal(appendTranscript('', 'Hello'), 'Hello');
});

test('flag actions give specific questions and unconfirmed wording', () => {
  const content = assistantContent({kind:'unclear',quote:'modern'});
  assert.match(content.question, /examples|references/i);
  assert.match(content.wording, /confirmed/i);
  const missing = assistantContent({kind:'missing',quote:'Deadline',question:'When is delivery due?'});
  assert.match(missing.reason, /date|duration/i);
  assert.equal(missing.question, 'When is delivery due?');
});

test('coaching follows the selected flag through three actionable steps', () => {
  const steps = coachingSteps({kind:'unclear',quote:'quickly'});
  assert.equal(steps.length, 3);
  assert.match(steps[1].text, /date|window/i);
  assert.match(steps[2].text, /client/i);
});

test('assistant selects a reviewed question using local model scores', async () => {
  const result = await suggestWithLocalModel({kind:'unclear',quote:'modern'}, {
    rank:async () => [-3,-1]
  });
  assert.equal(result.mode, 'local-llm');
  assert.match(result.question, /visual style/);
  assert.match(result.wording, /confirmed/i);
  assert.match(result.reason, /reference/i);
});

test('malformed or unavailable model suggestions use the guided fallback', async () => {
  const flag = {kind:'missing',quote:'Deadline',question:'When is it due?'};
  for (const rank of [async () => [NaN], async () => { throw Error('offline'); }]) {
    const result = await suggestWithLocalModel(flag, {rank});
    assert.equal(result.mode, 'rules');
    assert.equal(result.question, flag.question);
  }
});

test('assistant flags must have a supported category and bounded text', () => {
  assert.equal(validAssistantFlag({kind:'unclear',quote:'modern'}), true);
  assert.equal(validAssistantFlag({kind:'confirmed',quote:'website'}), false);
  assert.equal(validAssistantFlag({kind:'missing',quote:'x'.repeat(241)}), false);
});
