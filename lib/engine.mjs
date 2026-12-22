const vaguePattern=/\b(modern|simple|quickly|asap|professional|clean|user-friendly|fast|soon|nice|good|appropriate|elegant|scalable|robust|tight|maybe|kinda)\b/gi;
const explanations={modern:'A visual reference or style guide is needed.',quickly:'A specific date or duration is needed.',asap:'An exact deadline and priority are needed.',simple:'The minimum feature set needs defining.',clean:'Visual expectations need examples.',professional:'The expected audience and style need defining.',scalable:'Expected usage and growth need measurable targets.',robust:'Reliability expectations need measurable targets.'};
const fields=[
 ['Deliverables',/\b(website|site|app|application|dashboard|design|logo|landing page|store|platform|portal)\b/i,'What deliverables are needed?'],
 ['Features',/\b(form|login|search|checkout|payment|booking|feature|authentication)\b/i,'Which features must be included?'],
 ['Deadline',/\b(?:by|due|launch(?: on| by)?|deadline(?: is|:)?|within)\s+(?:\d+|[A-Z][a-z]+\s+\d+|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i,'What is the exact deadline?'],
 ['Budget',/(?:[$₹£€]\s*\d|\b\d+\s*(?:usd|inr|rupees))\b/i,'What budget range should we plan for?'],
 ['Content ownership',/\b(?:client|we|team|designer)\s+(?:will |can )?(?:provide|supply|have|own|write)\s+(?:the |some )?(?:text|content|photos|images|copy)\b/i,'Who will provide the content and images?'],
 ['Hosting',/\b(hosting|hosted on|deploy to|vercel|netlify|aws)\b/i,'Who will manage hosting?']
];
export function maskPII(s){let emails=0,phones=0;const text=s.replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,()=>`[EMAIL_${++emails}]`).replace(/(?<!\w)\+?\d[\d ()-]{7,}\d(?!\w)/g,()=>`[PHONE_${++phones}]`);return {text,emails,phones}}
export function cleanRequest(s){return s.split(/\r?\n/).filter(line=>!/^\s*(?:hi|hello|hey|dear)\b[^.!?\n]{0,35}[!,]?\s*$/i.test(line)&&!/^\s*(?:best regards|kind regards|regards|thanks|thank you|best|cheers)[,!\s]*$/i.test(line)&&!/^\s*[\w .'-]+\s*\([\w.+-]+@[\w.-]+\)\s*$/.test(line)).join('\n').trim()}
export function verifyItems(items,original){return (Array.isArray(items)?items:[]).filter(x=>x&&typeof x.quote==='string'&&x.quote.length>0&&original.includes(x.quote))}
export function explainFlag(quote,reason){return {reason:reason||explanations[quote.toLowerCase()]||'The wording needs a clearer definition.',question:`What does “${quote}” mean for this project?`,wording:`To be confirmed: define the expected outcome for “${quote}”.`}}
export function fallback(original){
 const unclear=[...original.matchAll(vaguePattern)].map(m=>({quote:m[0],reason:explainFlag(m[0]).reason}));
 const confirmed=[];
 const patterns=[
 /\b(?:\d+[-– ]page\s+)?(?:marketing\s+|e-commerce\s+)?(?:website|site|app|dashboard|landing page|logo|platform|portal)\b/gi,
 /\b(?:contact form|checkout|payment integration|search feature)\b/gi,
 /(?:[$₹£€]\s*[\d,]+|\b(?:launch|due|deadline) (?:on |by |is )?[A-Za-z]+ \d{1,2}\b|\bwithin \d+ (?:days|weeks|months)\b)/gi,
 /\b(?:client|we|team) (?:will |can )?(?:provide|supply|have) (?:the |some )?(?:text|content|photos|images)(?:\/images| and photos)?\b/gi,
 /\b(?:hosted on|deploy to|built with|using) (?:Vercel|Netlify|AWS|React|Next\.js|WordPress)\b/gi
 ];
 for(const p of patterns)for(const m of original.matchAll(p)){
  const before=original.slice(Math.max(0,m.index-32),m.index);
  if(/\b(maybe|perhaps|might|not|no|possibly|around|about)\b[^.!?\n]*$/i.test(before))continue;
  if(!confirmed.some(x=>x.quote===m[0]))confirmed.push({quote:m[0]});
 }
 const missing=fields.filter(([,p])=>!p.test(original)).map(([label,,question])=>({label,question}));
 if(!/\b\d+[-– ]page\b/i.test(original)&&/\b(website|site)\b/i.test(original))missing.unshift({label:'Page count',question:'Which pages are required, and how many?'});
 const questions=[...missing.map(x=>x.question),...unclear.map(x=>explainFlag(x.quote,x.reason).question)];
 return {confirmed:verifyItems(confirmed,original),unclear:verifyItems(unclear,original),missing,questions,mode:'rules'};
}
export function deliverables(items){return items.filter(x=>/\b(website|site|app|dashboard|landing page|logo|platform|portal|form|checkout|integration|feature)\b/i.test(x.quote))}
