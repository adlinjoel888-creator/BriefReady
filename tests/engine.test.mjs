import test from 'node:test';
import assert from 'node:assert/strict';
import {fallback,verifyItems,maskPII,cleanRequest} from '../lib/engine.mjs';
test('rejects fabricated quotes',()=>assert.deepEqual(verifyItems([{quote:'website'},{quote:'mobile app'}],'Build a website'),[{quote:'website'}]));
test('flags vague terms and preserves evidence',()=>{let s='Build a modern website quickly';let r=fallback(s);assert.equal(r.confirmed[0].quote,'website');assert.equal(r.unclear.length,2);assert.ok(r.missing.length);for(const x of [...r.confirmed,...r.unclear])assert.ok(s.includes(x.quote));});
test('masks email and phone',()=>{let r=maskPII('Email a@example.com or +91 9876543210');assert.equal(r.emails,1);assert.equal(r.phones,1);assert.ok(!r.text.includes('example.com'));});
test('cleans greeting and signature',()=>assert.equal(cleanRequest('Hi team,\nBuild a website\nBest,\nPriya (p@example.com)'),'Build a website'));
test('does not confirm tentative website',()=>assert.equal(fallback('Maybe a website').confirmed.length,0));
