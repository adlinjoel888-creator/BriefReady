import test from 'node:test';
import assert from 'node:assert/strict';
import {analyseRequest} from '../lib/analyse.mjs';

const reply=payload=>({ok:true,json:async()=>({choices:[{message:{content:JSON.stringify(payload)}}]})});
test('no key uses rules without calling a provider',async()=>{
 const r=await analyseRequest('Build a website',{fetchImpl:()=>{throw Error('unexpected call')}});
 assert.equal(r.mode,'rules');
});
test('masks private contact data before provider and verifies quotes',async()=>{
 let sent;
 const r=await analyseRequest('Build a website. Email a@example.com.',{apiKey:'test',fetchImpl:async(url,opts)=>{
  sent=JSON.parse(opts.body).messages[1].content;
  return reply({confirmed:[{quote:'website'},{quote:'invented app'}],unclear:[],missing:[],questions:[]});
 }});
 assert.ok(!sent.includes('a@example.com'));assert.ok(sent.includes('[EMAIL_1]'));
 assert.deepEqual(r.confirmed,[{quote:'website'}]);assert.equal(r.mode,'ai');
});
test('retries malformed responses then uses a visible fallback',async()=>{
 let calls=0;
 const r=await analyseRequest('Build a modern website',{apiKey:'test',fetchImpl:async()=>{calls++;return {ok:true,json:async()=>({choices:[{message:{content:'invalid'}}]})}}});
 assert.equal(calls,2);assert.equal(r.mode,'rules');assert.match(r.warning,/retry/);
});
test('recovers after a timeout and successful retry',async()=>{
 let calls=0;
 const r=await analyseRequest('Build a website',{apiKey:'test',fetchImpl:async()=>{
  if(++calls===1)throw Error('timeout');
  return reply({confirmed:[{quote:'website'}],unclear:[],missing:[],questions:[]});
 }});
 assert.equal(calls,2);assert.equal(r.mode,'ai');
});
test('rate limits fall back after one retry',async()=>{
 let calls=0;const r=await analyseRequest('Build a site',{apiKey:'test',fetchImpl:async()=>{calls++;return {ok:false,status:429}}});
 assert.equal(calls,2);assert.equal(r.mode,'rules');assert.ok(r.warning);
});
test('unverified model output cannot become a confirmed quote',async()=>{
 const r=await analyseRequest('Build a website',{apiKey:'test',fetchImpl:async()=>reply({confirmed:[{quote:'mobile app'}],unclear:[],missing:[],questions:[]})});
 assert.equal(r.mode,'rules');assert.ok(r.confirmed.every(x=>'Build a website'.includes(x.quote)));
});
