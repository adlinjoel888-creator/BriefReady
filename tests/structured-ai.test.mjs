import test from 'node:test';
import assert from 'node:assert/strict';
import {analyseGemini,validateExtraction,providerConfigured} from '../lib/structured-ai.mjs';
import {requestAnalysis} from '../lib/request-analysis.mjs';

const empty={confirmed:[],unclear:[],missing:[],questions:[]};
const env={BRIEFREADY_AI_PROVIDER:'gemini',GEMINI_API_KEY:'test'};

test('structured extraction rejects invented and uncertain quotes',()=>{
  const result=validateExtraction({...empty,confirmed:[{quote:'invented'},{quote:'modern'},{quote:'website'}]},'Build a modern website quickly.');
  assert.deepEqual(result.confirmed.map(x=>x.quote),['website']);
  assert.ok(result.unclear.some(x=>x.quote==='modern'));
  assert.throws(()=>validateExtraction({},'website'));
});

test('structured extraction accepts explicit verbatim clauses',()=>{
  const quote='The report must include a weekly summary';
  const result=validateExtraction({...empty,confirmed:[{quote}]},quote+'.');
  assert.ok(result.confirmed.some(x=>x.quote===quote));
});

test('Gemini request masks contacts and requests structured JSON',async()=>{
  let body;
  const result=await analyseGemini('Build a website. Contact a@example.com.',{env,fetcher:async(url,options)=>{
    body=JSON.parse(options.body);
    assert.ok(url.includes('generateContent'));
    return {ok:true,json:async()=>({candidates:[{content:{parts:[{text:JSON.stringify(empty)}]}}]})};
  }});
  assert.equal(result.mode,'gemini');
  assert.equal(body.generationConfig.responseMimeType,'application/json');
  assert.ok(!JSON.stringify(body).includes('a@example.com'));
  assert.equal(providerConfigured({GEMINI_API_KEY:'test'}),false);
});

test('malformed provider output retries once and returns a usable fallback',async()=>{
  let calls=0;
  const result=await analyseGemini('Build a website quickly.',{env,fetcher:async()=>{calls++;return {ok:true,json:async()=>({})}}});
  assert.equal(calls,2);
  assert.equal(result.mode,'rules');
  assert.ok(result.warning);
  assert.ok(result.confirmed.length);
});

test('client retries one failed request and rejects repeated failures',async()=>{
  let calls=0;
  const result=await requestAnalysis({}, {fetcher:async()=>++calls===1?{ok:false}:{ok:true,json:async()=>empty}});
  assert.deepEqual(result,empty);
  assert.equal(calls,2);
  await assert.rejects(requestAnalysis({}, {fetcher:async()=>({ok:false})}));
});
