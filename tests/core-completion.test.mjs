import test from 'node:test';
import assert from 'node:assert/strict';
import {fallback,cleanRequest,confirmedQuotePosition} from '../lib/engine.mjs';
import {verifyAnalysis,prepareRealityCheck} from '../lib/demo-workflow.mjs';
import {extractedOrigins,restoreOrigins,markEdited} from '../lib/brief-evidence.mjs';

test('excluded and unconfirmed requirements never become confirmed',()=>{
  for(const text of ["We don't need a website.","A website is not required.","The website isn't planned.","Budget TBD $5000."]) {
    assert.equal(fallback(text).confirmed.length,0,text);
  }
  const result=verifyAnalysis({confirmed:[{quote:'website'}],unclear:[]},'We do not need a website.');
  assert.equal(result.confirmed.length,0);
});

test('explicit page names, technology and weekday deadlines retain exact evidence',()=>{
  const text='Build a website. Pages: Home, About, Contact. Must use React. Launch by Friday.';
  const result=fallback(text);
  for(const quote of ['Pages: Home, About, Contact','Must use React','by Friday'])
    assert.ok(result.confirmed.some(x=>x.quote===quote),quote);
  assert.ok(!result.missing.some(x=>x.label==='Deadline'));
  assert.ok(!result.missing.some(x=>x.label==='Page count and pages')===false);
  assert.ok(result.confirmed.every(x=>text.includes(x.quote)));
});

test('greetings do not remove the start of a request',()=>{
  assert.equal(cleanRequest('Hi we need a website'),'Hi we need a website');
  assert.equal(cleanRequest('Hey! 😊 Build a CLEAN website.\nHope you are well.\nBest,\nAlex (alex@example.test)'),'Build a CLEAN website.');
  const prepared=prepareRealityCheck('Hey! 😊 Build a modern website.\nThanks in advance.');
  assert.equal(prepared.text,'Build a modern website.');
  assert.ok(verifyAnalysis(fallback(prepared.text),prepared.original).confirmed.length);
});

test('available photos do not establish content ownership',()=>{
  assert.ok(fallback('We have some photos already. Build a website.').missing.some(x=>x.label==='Content ownership'));
});

test('edited and newly added duplicate lines remain user-authored',()=>{
  const confirmed=[{quote:'website'}], source='Build a website.';
  const origins=extractedOrigins(confirmed);
  const edited=markEdited(origins,0);
  assert.deepEqual(edited,[null]);
  assert.deepEqual(restoreOrigins(['website','website'],[null,'website'],confirmed,source),[null,'website']);
  assert.deepEqual(restoreOrigins(['website'],undefined,confirmed,source),[null]);
  assert.deepEqual(restoreOrigins(['website'],origins,confirmed,'Build an app.'),[null]);
});

test('source highlighting skips excluded occurrences of the same quote',()=>{
  const source="We don't need a website. Build a website.";
  assert.equal(confirmedQuotePosition(source,'website'),source.lastIndexOf('website'));
  assert.equal(confirmedQuotePosition('A website is not required.','website'),-1);
});
