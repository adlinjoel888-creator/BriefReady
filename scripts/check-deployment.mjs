import assert from 'node:assert/strict';
const base=(process.argv[2]||'http://localhost:3101').replace(/\/$/,'');
const cases=[
 ['TC1 vague','Build a modern website quickly'],
 ['TC2 detailed','5-page marketing site, contact form emailing team, client will provide text and photos, brand blue #1E3A8A + white, launch Jan 15, $5,000.'],
 ['TC3 WhatsApp','hey! 😊 so we need like a website thing for our bakery... maybe 5-6 pages? want it to look nice and modern lol. ASAP pls.\nwe have some photos already. budget is kinda tight'],
 ['TC4 email',"Hi team,\nwe’d like to discuss building an e-commerce site for our clothing brand.\nBest,\nPriya (priya@brand.com)"],
 ['Messy bullets','- Build a CLEAN website\n- Contact form\n- Launch within 3 weeks\n- Budget $5000'],
 ['Synthetic email','Hello team,\nCould you build a booking app for our studio? We can provide the text. The deadline is March 20.\nKind regards,\nAlex (alex@example.com)']
];
const home=await fetch(base);assert.equal(home.status,200);assert.match(await home.text(),/BriefReady/);
for(const [name,text] of cases){
 const response=await fetch(base+'/api/analyse',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text,mask:true})});
 assert.equal(response.status,200,name);const result=await response.json();
 assert.ok(Array.isArray(result.confirmed)&&Array.isArray(result.unclear)&&Array.isArray(result.missing),name);
 for(const item of [...result.confirmed,...result.unclear])assert.ok(text.includes(item.quote),name+' fabricated quote');
 console.log(JSON.stringify({case:name,mode:result.mode,confirmed:result.confirmed.length,unclear:result.unclear.length,missing:result.missing.length,quotesVerified:true}));
}
for(const text of ['', ' '.repeat(10), 'a'.repeat(10001)]){
 const response=await fetch(base+'/api/analyse',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text})});
 assert.equal(response.status,400);
}
console.log('Empty and oversized input rejected.');
