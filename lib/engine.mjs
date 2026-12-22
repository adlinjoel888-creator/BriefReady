const vaguePattern=/\b(modern|simple|quickly|asap|professional|clean|user-friendly|fast|soon|nice|good|appropriate|elegant|scalable|robust|tight|maybe|kinda)\b/gi;
const explanations={modern:'A visual reference or style guide is needed.',quickly:'A specific date or duration is needed.',asap:'An exact deadline and priority are needed.',simple:'The minimum feature set needs defining.',clean:'Visual expectations need examples.',professional:'The expected audience and style need defining.',scalable:'Expected usage and growth need measurable targets.',robust:'Reliability expectations need measurable targets.',maybe:'The decision is tentative and needs confirmation.',tight:'The budget range needs a number.',kinda:'The degree or limit needs clarification.'};
export function maskPII(s){let emails=0,phones=0;const text=s.replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,()=>`[EMAIL_${++emails}]`).replace(/(?<!\w)\+?\d[\d ()-]{7,}\d(?!\w)/g,()=>`[PHONE_${++phones}]`);return {text,emails,phones}}
export function cleanRequest(s){
 return s.split(/\r?\n/).map(line=>line
  .replace(/^\s*(?:hi|hello|hey|dear)(?:\s+(?:team|all|there))?\s*[,!]?\s*/i,'')
  .replace(/\s+(?:best regards|kind regards|regards|best|cheers),?\s+[\w .'-]+\s*\([\w.+-]+@[\w.-]+\)\s*$/i,''))
 .filter(line=>!/^\s*(?:best regards|kind regards|regards|thanks|thank you|best|cheers)[,!\s]*$/i.test(line)&&!/^\s*[\w .'-]+\s*\([\w.+-]+@[\w.-]+\)\s*$/.test(line)).join('\n').trim();
}
export function verifyItems(items,original){return (Array.isArray(items)?items:[]).filter(x=>x&&typeof x.quote==='string'&&x.quote.trim().length>0&&original.includes(x.quote))}
export function explainFlag(quote,reason){return {reason:reason||explanations[quote.toLowerCase()]||'The wording needs a clearer definition.',question:`What does “${quote}” mean for this project?`,wording:`To be confirmed: define the expected outcome for “${quote}”.`}}
const patterns=[
 /\b(?:\d+[-– ]page\s+)?(?:marketing\s+|e-commerce\s+)?(?:website|site|app|dashboard|landing page|logo|platform|portal)\b/gi,
 /\b(?:contact form(?: emailing (?:the )?team)?|checkout|payment integration|search feature)\b/gi,
 /(?:[$₹£€]\s*[\d,]+|\b(?:launch|due|deadline)(?: on| by| is)?\s+(?:[A-Za-z]+ \d{1,2}|\d{1,2} [A-Za-z]+)\b|\bwithin \d+ (?:days|weeks|months)\b)/gi,
 /\b(?:client|we|team) (?:will |can )?(?:provide|supply|have|own|write) (?:the |some )?(?:text|content|photos|images)(?:(?:\/| and )(?:text|content|photos|images))?\b/gi,
 /\b(?:hosted on|deploy to|built with|using) (?:Vercel|Netlify|AWS|React|Next\.js|WordPress)\b/gi,
 /\b(?:brand colou?rs?\s*[: ]\s*|brand blue\s*)#[\da-f]{6}(?:\s*\+\s*white)?/gi
];
function isTentative(text,index){
 const prefix=text.slice(Math.max(0,index-55),index).split(/[.!?;\n]/).pop();
 return /\b(maybe|perhaps|might|not|no|possibly|around|about|roughly|considering)\b[^,]*$/i.test(prefix);
}
export function fallback(original){
 const unclear=[...original.matchAll(vaguePattern)].map(m=>({quote:m[0],reason:explainFlag(m[0]).reason}));
 for(const m of original.matchAll(/\b(?:maybe|about|around|roughly)\s+\d+\s*[-–]\s*\d+\s+pages?\b/gi))unclear.push({quote:m[0],reason:'The page count is a tentative range.'});
 const confirmed=[];
 for(const p of patterns)for(const m of original.matchAll(p)){
  if(isTentative(original,m.index))continue;
  if(!confirmed.some(x=>x.quote===m[0]))confirmed.push({quote:m[0]});
 }
 const hasSite=/\b(website|site)\b/i.test(original);
 const checks=[
  ['Deliverables',confirmed.some(x=>/\b(website|site|app|dashboard|landing page|logo|platform|portal)\b/i.test(x.quote)),'What deliverables are needed?'],
  ['Features',confirmed.some(x=>/\b(contact form|checkout|payment integration|search feature)\b/i.test(x.quote)),'Which features must be included?'],
  ['Deadline',confirmed.some(x=>/\b(launch|due|deadline|within)\b/i.test(x.quote)),'What is the exact deadline?'],
  ['Budget',confirmed.some(x=>/[$₹£€]/.test(x.quote)),'What budget range should we plan for?'],
  ['Content ownership',confirmed.some(x=>/\b(client|we|team)\b/i.test(x.quote)),'Who will provide the content and images?'],
  ['Hosting',confirmed.some(x=>/\b(hosted on|deploy to)\b/i.test(x.quote)),'Who will manage hosting?']
 ];
 if(hasSite)checks.splice(1,0,['Page count',confirmed.some(x=>/\b\d+[-– ]page\b/i.test(x.quote)),'Which pages are required, and how many?']);
 if(/\bcontact form\b/i.test(original))checks.push(['Email service',/\b(smtp|sendgrid|mailgun|resend|postmark)\b/i.test(original),'Which email service should send form messages?'],['Spam protection',/\b(captcha|spam protection|turnstile)\b/i.test(original),'What spam protection is required?']);
 const missing=checks.filter(([,present])=>!present).map(([label,,question])=>({label,question}));
 const questions=[...missing.map(x=>x.question),...unclear.map(x=>explainFlag(x.quote,x.reason).question)];
 return {confirmed:verifyItems(confirmed,original),unclear:verifyItems(unclear,original),missing,questions,mode:'rules'};
}
export function deliverables(items){return items.filter(x=>/\b(website|site|app|dashboard|landing page|logo|platform|portal|form|checkout|integration|feature)\b/i.test(x.quote))}

