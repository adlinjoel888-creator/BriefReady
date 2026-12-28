import test from 'node:test';
import assert from 'node:assert/strict';
import {validateRequestText} from '../lib/request-validation.mjs';

test('rejects missing, non-text and whitespace-only requests',()=>{
 for(const value of [undefined,null,{},'', ' \n\t '])assert.ok(validateRequestText(value));
});

test('accepts 10,000 characters and rejects 10,001',()=>{
 assert.equal(validateRequestText('x'.repeat(10000)),null);
 assert.match(validateRequestText('x'.repeat(10001)),/10,000/);
});

test('keeps emoji, markdown and special punctuation within the accepted input',()=>{
 const value='- Build a “modern” café website ☕\n- Add ₹50,000 budget';
 assert.equal(validateRequestText(value),null);
});
