import test from 'node:test';
import assert from 'node:assert/strict';
import {fallback,cleanRequest,maskPII,deliverables,verifyItems} from '../lib/engine.mjs';
const cases=[
 ['vague','Build a modern website quickly'],
 ['detailed','5-page marketing site, contact form emailing team, client will provide text and photos, brand blue #1E3A8A + white, launch Jan 15, $5,000.'],
 ['WhatsApp','hey! 😊 so we need like a website thing for our bakery... maybe 5-6 pages? want it to look nice and modern lol. ASAP pls.\nwe have some photos already. budget is kinda tight'],
 ['email',"Hi team,\nwe'd like to discuss building an e-commerce site for our clothing brand.\nBest,\nPriya (priya@brand.com)"],
 ['bullets','- Build a CLEAN website\n- Contact form\n- Launch within 3 weeks\n- Budget $5000']
];
for(const [name,text] of cases)test(name,()=>{const r=fallback(text);assert.ok(r.confirmed.length);for(const x of [...r.confirmed,...r.unclear])assert.ok(text.includes(x.quote));assert.ok(Array.isArray(r.questions));});
test('email cleanup and masking',()=>{const t=cases[3][1];assert.ok(!cleanRequest(t).includes('priya@'));assert.equal(maskPII(t).emails,1)});
test('case insensitive vague terms',()=>assert.ok(fallback(cases[4][1]).unclear.some(x=>x.quote==='CLEAN')));
test('checklist excludes budget',()=>assert.ok(deliverables(fallback(cases[1][1]).confirmed).every(x=>!x.quote.includes('$'))));
test('rejects invented evidence',()=>assert.equal(verifyItems([{quote:'checkout'}],'website').length,0));

test('detailed request captures exact constraints and asks operational questions',()=>{
 const t=cases[1][1],r=fallback(t);
 assert.ok(r.confirmed.some(x=>x.quote.includes('5-page marketing site')));
 assert.ok(r.confirmed.some(x=>x.quote.includes('launch Jan 15')));
 for(const label of ['Hosting','Email service','Spam protection'])assert.ok(r.missing.some(x=>x.label===label));
});
test('tentative budget and page count remain unresolved',()=>{
 const r=fallback('Build a website. Maybe 5-6 pages. Budget around $5000.');
 assert.ok(r.unclear.some(x=>x.quote.includes('5-6 pages')));
 assert.ok(r.missing.some(x=>x.label==='Budget'));
 assert.ok(!r.confirmed.some(x=>x.quote.includes('$5000')));
});
test('inline email greeting and signature can be cleaned',()=>{
 const t="Hi team, we'd like an e-commerce site. Best, Priya (priya@brand.com)";
 assert.equal(cleanRequest(t),"we'd like an e-commerce site.");
});
test('negative requirements are not confirmed',()=>{
 assert.equal(fallback('We do not need a website.').confirmed.length,0);
});
