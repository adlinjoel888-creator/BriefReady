import test from 'node:test';
import assert from 'node:assert/strict';
import {requestAnalysis,validAnalysisResponse} from '../lib/request-analysis.mjs';
import {fallback,maskPII} from '../lib/engine.mjs';

test('malformed nested responses are retried before use',async()=>{
 const good=fallback('Build a modern website.');
 let calls=0;
 const result=await requestAnalysis({text:'Build a modern website.'},{fetcher:async()=>({
  ok:true,json:async()=>++calls===1?{...good,confirmed:[null]}:good
 })});
 assert.equal(calls,2);
 assert.deepEqual(result,good);
});

test('invalid responses fail after a single retry',async()=>{
 let calls=0;
 await assert.rejects(requestAnalysis({}, {fetcher:async()=>{
  calls++;return {ok:true,json:async()=>({confirmed:[],unclear:[{}],missing:[],questions:[]})};
 }}),/Invalid analysis/);
 assert.equal(calls,2);
 assert.equal(validAnalysisResponse({confirmed:[],unclear:[],missing:[],questions:[null]}),false);
});

test('a timed-out request retries once and exposes failure to the caller',async()=>{
 let calls=0;
 await assert.rejects(requestAnalysis({}, {timeout:5,fetcher:async(_url,{signal})=>{
  calls++;
  return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error('timeout')),{once:true}));
 }}),/timeout/);
 assert.equal(calls,2);
});

test('privacy counts match replaced email addresses and phone numbers',()=>{
 const result=maskPII('Contact a@example.test and b@example.test or +1 212 555 0199.');
 assert.equal(result.emails,2);
 assert.equal(result.phones,1);
 assert.doesNotMatch(result.text,/example\.test|555 0199/);
});
