const vague = /\b(modern|simple|quickly|asap|professional|clean|user-friendly|fast|soon|nice|good|appropriate|elegant|scalable|robust|tight|maybe)\b/gi;
const fields = [
 ['Deliverables', /\b(website|site|app|application|dashboard|design|logo|landing page|store|platform|portal)\b/i, 'What deliverables are needed?'],
 ['Features', /\b(form|login|search|checkout|payment|booking|feature|authentication)\b/i, 'Which features must be included?'],
 ['Deadline', /\b(deadline|launch\s+(?:on|by)\s+\w+|by\s+\w+|due\s+\w+|within\s+\d+)\b/i, 'What is the exact deadline?'],
 ['Budget', /(?:[$₹£€]\s*\d|\bbudget\b|\b\d+\s*(?:usd|inr|rupees)) /i, 'What budget range should we plan for?'],
 ['Content ownership', /\b(content|text|photos|images|copy)\b/i, 'Who will provide the content and images?']
];
export function maskPII(s) {
 let emails=0, phones=0;
 const text=s.replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,()=>`[EMAIL_${++emails}]`).replace(/(?<!\w)\+?\d[\d ()-]{7,}\d(?!\w)/g,()=>`[PHONE_${++phones}]`);
 return {text, emails, phones};
}
export function cleanRequest(s) {
 return s.split(/\r?\n/).filter(line=>!/^\s*(?:hi|hello|hey|dear)\b[^.!?\n]{0,35}[!,]?\s*$/i.test(line) && !/^\s*(?:best regards|kind regards|regards|thanks|thank you|best|cheers)[,!\s]*$/i.test(line) && !/^\s*[\w .'-]+\s*\([\w.+-]+@[\w.-]+\)\s*$/.test(line)).join('\n').trim();
}
export function verifyItems(items, original) {
 return (Array.isArray(items)?items:[]).filter(x=>x && typeof x.quote==='string' && x.quote.length>0 && original.includes(x.quote));
}
export function fallback(original) {
 const unclear=[...original.matchAll(vague)].map(m=>({quote:m[0], reason:`“${m[0]}” needs a measurable definition.`}));
 const confirmed=[];
 const patterns=[/\b(?:\d+[-– ]page\s+)?(?:marketing\s+|e-commerce\s+)?(?:website|site|app|dashboard|landing page|logo|platform|portal)\b/gi,/\b(?:contact form|checkout|payment integration|search feature)\b/gi,/(?:[$₹£€]\s*[\d,]+|\b\d+[-– ]page\b|\b(?:launch|due|deadline) (?:on |by |is )?[A-Za-z]+ \d{1,2}\b)/gi,/\b(?:client|we) (?:will |can )?(?:provide|supply|have) (?:the |some )?(?:text|content|photos|images)(?:\/images)?\b/gi];
 for(const p of patterns) for(const m of original.matchAll(p)) if(!confirmed.some(x=>x.quote===m[0]) && !/\b(maybe|perhaps|might|not|no)\b/i.test(original.slice(Math.max(0,m.index-22),m.index))) confirmed.push({quote:m[0]});
 const missing=fields.filter(([,p])=>!p.test(original)).map(([label,,question])=>({label,question}));
 const questions=[...missing.map(x=>x.question),...unclear.map(x=>`What does “${x.quote}” mean for this project?`)];
 return {confirmed:verifyItems(confirmed,original),unclear:verifyItems(unclear,original),missing,questions,mode:'rules'};
}
