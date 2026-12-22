import test from 'node:test';
import assert from 'node:assert/strict';
import {analyseLocal,candidateQuotes} from '../lib/local-model.mjs';
import {fallback,maskPII} from '../lib/engine.mjs';

test('local model can add only exact explicit source clauses',async()=>{
 const input='The system must support offline editing. The layout must be modern.';
 const result=await analyseLocal(input,{generate:async()=>[{generated_text:' requirement'}]});
 assert.equal(result.mode,'local-llm');
 assert.ok(result.confirmed.some(x=>x.quote==='The system must support offline editing.'));
 assert.ok(result.confirmed.every(x=>input.includes(x.quote)));
 assert.ok(result.unclear.every(x=>input.includes(x.quote)));
});
test('private contact details are excluded from model prompts',async()=>{
 const input='The system must email alice@example.com.';
 let called=false;
 const result=await analyseLocal(input,{generate:async prompt=>{called=true;assert.ok(!prompt.includes('alice@example.com'));return [{generated_text:' C'}]}});
 assert.equal(called,false);
 assert.equal(result.mode,'local-llm');
 assert.deepEqual(candidateQuotes(input,fallback(input),maskPII(input).text),[]);
});
test('model errors retry once and return a visible fallback',async()=>{
 let calls=0;
 const result=await analyseLocal('The system must support offline editing.',{generate:async()=>{calls++;throw Error('unavailable')}});
 assert.equal(calls,2);assert.equal(result.mode,'rules');assert.match(result.warning,/Rule-based/);
});
test('uncertain model candidates cannot be promoted',async()=>{
 const result=await analyseLocal('The system might support offline editing.',{generate:async()=>[{generated_text:' C'}]});
 assert.deepEqual(result.confirmed,[]);
});
test('model classification preserves individual confirmed evidence',async()=>{
 const input='Please include a 5-page marketing website and a contact form. The budget is $5000.';
 const result=await analyseLocal(input,{generate:async()=>[{generated_text:' requirement'}]});
 for(const item of fallback(input).confirmed)assert.ok(result.confirmed.some(x=>x.quote===item.quote));
});
