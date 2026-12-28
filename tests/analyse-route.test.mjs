import test from 'node:test';
import assert from 'node:assert/strict';
import {POST} from '../app/api/analyse/route.js';

const request=body=>new Request('https://briefready.test/api/analyse',{method:'POST',headers:{'content-type':'application/json'},body});

test('analysis route rejects malformed JSON without caching the response',async()=>{
 const response=await POST(request('{'));
 assert.equal(response.status,400);
 assert.match(response.headers.get('cache-control'),/no-store/);
});

test('analysis route rejects empty and oversized requests before model work',async()=>{
 for(const text of ['', ' \n ', 'x'.repeat(10001)]){
  const response=await POST(request(JSON.stringify({text})));
  assert.equal(response.status,400);
  assert.match(response.headers.get('cache-control'),/no-store/);
 }
});

test('analysis route rejects non-text request values',async()=>{
 for(const text of [null,42,{},[]]){
  const response=await POST(request(JSON.stringify({text})));
  assert.equal(response.status,400);
 }
});
