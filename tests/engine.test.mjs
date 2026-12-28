import test from 'node:test';
import assert from 'node:assert/strict';
import {fallback,verifyItems,maskPII,cleanRequest} from '../lib/engine.mjs';
test('rejects fabricated quotes',()=>assert.deepEqual(verifyItems([{quote:'website'},{quote:'mobile app'}],'Build a website'),[{quote:'website'}]));
test('flags vague terms and preserves evidence',()=>{let s='Build a modern website quickly';let r=fallback(s);assert.equal(r.confirmed[0].quote,'website');assert.equal(r.unclear.length,2);assert.ok(r.missing.length);for(const x of [...r.confirmed,...r.unclear])assert.ok(s.includes(x.quote));});
test('masks email and phone',()=>{let r=maskPII('Email a@example.com or +91 9876543210');assert.equal(r.emails,1);assert.equal(r.phones,1);assert.ok(!r.text.includes('example.com'));});
test('cleans greeting and signature',()=>assert.equal(cleanRequest('Hi team,\nBuild a website\nBest,\nPriya (p@example.com)'),'Build a website'));
test('does not confirm tentative website',()=>assert.equal(fallback('Maybe a website').confirmed.length,0));

test('returns no verified items for a non-array model response',()=>assert.deepEqual(verifyItems(null,'Build a website'),[]));

test('quote verification is exact and case-sensitive',()=>{
 assert.deepEqual(verifyItems([{quote:'Website'},{quote:'website'}],'Build a website'),[{quote:'website'}]);
});

test('masks multiple email addresses and phone numbers independently',()=>{
 const result=maskPII('Contact a@example.com or b@example.org; call +91 9876543210 or 9876543211.');
 assert.equal(result.emails,2);
 assert.equal(result.phones,2);
 assert.ok(!result.text.includes('a@example.com'));
 assert.ok(!result.text.includes('9876543210'));
});

test('request cleanup preserves bullet requirements and punctuation',()=>{
 const source='Hello team,\n- Build a booking website!\n- Include a contact form.\nKind regards,\nAlex (alex@example.com)';
 assert.equal(cleanRequest(source),'- Build a booking website!\n- Include a contact form.');
});

test('questions and conditional requests remain unconfirmed',()=>{
  for(const text of ['Do we need a website?','If we build a website, we can discuss it later.','We will not need a contact form.']){
    assert.equal(fallback(text).confirmed.length,0,text);
  }
});
