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
test('relative deadlines and full dates are retained verbatim',()=>{
  const relative=fallback('We need a website in 3 weeks.');
  assert.ok(relative.confirmed.some(x=>x.quote==='in 3 weeks'));
  assert.ok(!relative.missing.some(x=>x.label==='Deadline'));
  const dated=fallback('Launch on 15 January 2027.');
  assert.ok(dated.confirmed.some(x=>x.quote==='Launch on 15 January 2027'));
});
test('a page count does not establish page names',()=>{
  const r=fallback('Build a 5-page website.');
  assert.match(r.missing.find(x=>x.label==='Page count and pages').question,/names/);
});
test('explicit responsibilities appear in the draft and questions stay unresolved',()=>{
  const r=fallback('The client will approve the site against written acceptance criteria.');
  assert.ok(r.confirmed.some(x=>x.quote.includes('client will approve')));
  assert.ok(fallback('Who will approve the site?').missing.some(x=>x.label==='Responsibilities'));
});
test('approximate budgets are shown as unclear',()=>{
  const r=fallback('Our budget is around 5000 dollars.');
  assert.ok(r.unclear.some(x=>x.quote==='around 5000 dollars'));
  assert.ok(r.missing.some(x=>x.label==='Budget'));
});

test('Indian lakh shorthand is preserved as one approximate budget quote and is not marked wholly missing',()=>{
  const r=fallback('Budget is roughly ₹1.2L. We need the store before Diwali.');
  assert.ok(r.unclear.some(x=>x.quote==='roughly ₹1.2L'));
  assert.ok(!r.missing.some(x=>x.label==='Budget'));
  assert.ok(r.questions.some(q=>/deadline/i.test(q)));
});
test('e-commerce product count and integrations satisfy the feature decision',()=>{
  const r=fallback('Build a custom e-commerce store with around 25 products, Razorpay checkout and Shiprocket integration.');
  assert.ok(!r.missing.some(x=>x.label==='Features'));
});
test('designer-owned content assets are recognized as assigned',()=>{
  const r=fallback('Our freelance designer Sneha is finalizing the brand colors and packaging photos.');
  assert.ok(!r.missing.some(x=>x.label==='Content ownership'));
});
test('vague-word explanations do not become duplicate client questions',()=>{
  const r=fallback('Build a website fast and launch it soon.');
  assert.ok(r.unclear.some(x=>x.quote.toLowerCase()==='fast'));
  assert.ok(r.unclear.some(x=>x.quote.toLowerCase()==='soon'));
  assert.ok(r.questions.every(q=>!/what does “(?:fast|soon)” mean/i.test(q)));
});

test('Indian lakh shorthand is preserved as one approximate budget quote and not marked wholly missing',()=>{
  const r=fallback('Budget is roughly ₹1.2L. We need the store before Diwali.');
  assert.ok(r.unclear.some(x=>x.quote==='roughly ₹1.2L'));
  assert.ok(!r.missing.some(x=>x.label==='Budget'));
  assert.ok(r.questions.some(q=>/deadline/i.test(q)));
});
test('e-commerce product count and integrations satisfy the feature decision',()=>{
  const r=fallback('Build a custom e-commerce store with around 25 products, Razorpay checkout and Shiprocket integration.');
  assert.ok(!r.missing.some(x=>x.label==='Features'));
});
test('designer-owned content assets are recognized as assigned',()=>{
  const r=fallback('Our freelance designer Sneha is finalizing the brand colors and packaging photos.');
  assert.ok(!r.missing.some(x=>x.label==='Content ownership'));
});
test('vague-word explanations do not become duplicate client questions',()=>{
  const r=fallback('Build a website fast and launch it soon.');
  assert.ok(r.unclear.some(x=>x.quote.toLowerCase()==='fast'));
  assert.ok(r.unclear.some(x=>x.quote.toLowerCase()==='soon'));
  assert.ok(r.questions.every(q=>!/what does “(?:fast|soon)” mean/i.test(q)));
});
