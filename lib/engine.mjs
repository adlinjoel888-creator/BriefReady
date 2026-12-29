const vaguePattern = /\b(modern|simple|quickly|asap|professional|clean|user-friendly|fast|soon|nice|good|appropriate|elegant|scalable|robust|tight|maybe|kinda)\b/gi;
const explanations = {
  modern: 'A visual reference, brand guide, or example is needed.',
  simple: 'The minimum feature set and expected user journey need defining.',
  quickly: 'A specific delivery date or duration is needed.',
  asap: 'An exact deadline and priority are needed.',
  professional: 'The target audience and expected style need defining.',
  clean: 'Visual expectations need examples or a reference.',
  'user-friendly': 'The intended users and usability expectations need defining.',
  fast: 'A measurable response-time or performance target is needed.',
  soon: 'A specific date or time window is needed.',
  nice: 'The desired outcome needs an example or measurable description.',
  good: 'The acceptance criteria need to be defined.',
  appropriate: 'The decision criteria and intended context need defining.',
  elegant: 'A visual reference or design criteria are needed.',
  scalable: 'Expected usage and growth need measurable targets.',
  robust: 'Reliability and failure-handling expectations need measurable targets.',
  tight: 'The available budget needs an exact range.',
  maybe: 'The wording signals a tentative decision that needs confirmation.',
  kinda: 'The degree or limit needs a specific value.'
};

export function maskPII(value) {
  let emails = 0;
  let phones = 0;
  const text = String(value).replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, () => `[EMAIL_${++emails}]`)
    .replace(/(?<!\w)\+?\d[\d ()-]{7,}\d(?!\w)/g, () => `[PHONE_${++phones}]`);
  return { text, emails, phones };
}

export function cleanRequest(value) {
  const lines = String(value).split(/\r?\n/);
  const signatureStart = lines.findIndex(line =>
    /^\s*(?:best(?:\s+regards)?|kind\s+regards|regards|cheers)\s*,?\s*$/i.test(line) ||
    /^\s*(?:best(?:\s+regards)?|kind\s+regards|regards|cheers)\s*,\s+[\w .'-]+(?:\s*\([\w.+-]+@[\w.-]+\))?\s*$/i.test(line)
  );
  const message = (signatureStart === -1 ? lines : lines.slice(0, signatureStart)).map(line => line
    .replace(/^\s*(?:hi|hello|hey|dear)(?:\s+(?:team|all|there))?\s*[,!:.-](?:\s|\p{Extended_Pictographic}|\uFE0F)*/iu, '')
    .replace(/^\s*(?:hi|hello|hey|dear)(?:\s+(?:team|all|there))?\s*$/i, '')
    .replace(/\s+(?:best regards|kind regards|regards|best|cheers),?\s+[\w .'-]+\s*\([\w.+-]+@[\w.-]+\)\s*$/i, '')
  ).filter(line =>
    !/^\s*(?:best regards|kind regards|regards|thanks|thank you|best|cheers)[,!\s]*$/i.test(line) &&
    !/^\s*(?:hope (?:you are|you're|you’re) (?:well|doing well)|thanks in advance)[.!\s]*$/i.test(line) &&
    !/^\s*[\w .'-]+\s*\([\w.+-]+@[\w.-]+\)\s*$/.test(line) &&
    !/^\s*(?:on .+ wrote:|begin forwarded message:|sent from my .+)\s*$/i.test(line)
  ).join('\n').trim();
  return message;
}

export function verifyItems(items, original) {
  return (Array.isArray(items) ? items : []).filter(item =>
    item && typeof item.quote === 'string' && item.quote.trim().length > 0 && original.includes(item.quote)
  );
}

export function explainFlag(quote, reason) {
  const key = String(quote || '').toLowerCase();
  return {
    reason: reason || explanations[key] || 'The wording needs a clearer definition before it can become a commitment.',
    question: `What does “${quote}” mean for this project, and how will we know it is complete?`,
    wording: `To be confirmed: define the expected outcome for “${quote}”.`
  };
}

const currencyAmountPattern = /(?:[$₹£€]\s*\d[\d,]*(?:\.\d+)?\s*(?:k|l|lac|lakh|lakhs|cr|crore|crores)?|\b\d[\d,]*(?:\.\d+)?\s*(?:k|l|lac|lakh|lakhs|cr|crore|crores)\b|\b\d[\d,]*\s+(?:dollars|rupees|pounds|euros)\b)/i;
const patterns = [
  /\b(?:\d+[-– ]page\s+)?(?:marketing\s+|e-commerce\s+)?(?:website|site|app|dashboard|landing page|logo|platform|portal|online store|e-?commerce store)\b/gi,
  /\b(?:contact form(?: emailing (?:the )?team)?|checkout|payment integration|search feature|booking form|login|user accounts?|razorpay|shiprocket|payment gateway|product catalogue|product catalog|\d+\s+products?)\b/gi,
  /\b(?:roughly|around|about|approximately)?\s*(?:[$₹£€]\s*)?\d[\d,]*(?:\.\d+)?\s*(?:k|l|lac|lakh|lakhs|cr|crore|crores|dollars|rupees|pounds|euros)\b|\b(?:launch|due|deadline|deliver(?:y)?)(?: on| by| is)?\s+(?:[A-Za-z]+ \d{1,2}(?:,? \d{4})?|\d{1,2} [A-Za-z]+(?: \d{4})?|\d{4}-\d{2}-\d{2})\b|\b(?:within|in) \d+ (?:days|weeks|months)\b/gi,
  /\b(?:the )?(?:client|we|our team|team) (?:will |can )?(?:provide|provides|supplies|supply|have|has|own|owns|write|writes) (?:the |some )?(?:text|content|photos|images)(?:(?:\/| and |, )(?:text|content|photos|images))?\b/gi,
  /\b(?:hosted on|deploy to|built with|using) (?:Vercel|Netlify|AWS|React|Next\.js|WordPress)\b/gi,
  /\b(?:brand\s+)?(?:colou?rs?|blue)\s*[: ]\s*#[\da-f]{6}(?:\s*\+\s*white)?/gi,
  /\b(?:we|client|team) (?:will |can )?(?:handle|manage|own|supply|provide) (?:hosting|deployment|content|design|development)\b/gi,
  /\b(?:the )?(?:client|we|our team|team|designer|developer|content owner) (?:will|must|is responsible for|are responsible for) (?:review|approve|sign off|coordinate|manage|own|design|develop|write|provide|deliver)(?: [^.!?;\n,]{1,90})?/gi,
  /\b(?:acceptance criteria|success criteria|definition of done)\s*(?:are|is|:|include)\s*[^.!?;\n]{3,100}/gi,
  /\b(?:pages (?:are|include)|pages:)\s*[^.!?;\n]{3,160}/gi,
  /\b(?:must use|built with|hosted on|deploy to|technology:|hosting:)\s*(?:React|Next\.js|Vue|Angular|WordPress|Vercel|Netlify|AWS|Azure|Cloudflare)(?!\w)/gi,
  /\b(?:due|launch|deliver(?:y)?|deadline)(?: on| by| is)?\s+(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/gi,
  /\b(?:by|before|within)\s+(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|the end of (?:this|next) (?:week|month))\b/gi
];
function isTentative(text, index) {
  const prefix = text.slice(Math.max(0, index - 65), index).split(/[.!?;\n]/).pop();
  const suffix = text.slice(index).split(/[.!?;\n]/)[0];
  return /\b(maybe|perhaps|might|not|no|never|without|possibly|around|about|roughly|considering|kinda|tbd|pending|unknown|undecided|unconfirmed|don't|doesn't|didn't|won't|can't|cannot|wouldn't|needn't)\b[^,]*$/i.test(prefix) ||
    /\b(?:is|are|was|were|will be|would be)\s+(?:not|never|unnecessary|optional|undecided|unconfirmed)\b/i.test(suffix) ||
    /\b(?:isn't|aren't)\s+(?:required|needed|planned)\b/i.test(suffix);
}

function isQuestionOrConditional(text, index) {
  const before = text.slice(0, index).split(/[.!?;\n]/).pop();
  const after = text.slice(index).split(/[.!?;\n]/)[0];
  const boundary = text.slice(index + after.length, index + after.length + 1);
  return boundary === '?' || /\b(if|whether|could|should we|do we|would we)\b/i.test(before);
}

export function confirmedQuotePosition(text,quote) {
  if(typeof quote!=='string'||!quote) return -1;
  for(let index=text.indexOf(quote);index!==-1;index=text.indexOf(quote,index+1)) {
    if(!isTentative(text,index)&&!isQuestionOrConditional(text,index)) return index;
  }
  return -1;
}

export function isExplicitQuote(quote,text) {
  if(typeof quote!=='string'||!quote.trim()||quote.length>400) return false;
  const base=fallback(text).confirmed;
  if(base.some(item=>item.quote===quote)) return true;
  if(!/\b(?:must|will|requires?|includes?|deliver|provide|deadline|budget|responsible|acceptance criteria)\b/i.test(quote)) return false;
  if(/\b(?:modern|simple|quickly|asap|professional|clean|user-friendly|fast|soon|nice|good|appropriate|elegant|scalable|robust|maybe|perhaps|might|around|about|roughly|not|never|without|kinda|tight|if|could|should|don't|won't|can't|cannot|doesn't|isn't)\b|\?/i.test(quote)) return false;
  for(let i=text.indexOf(quote);i!==-1;i=text.indexOf(quote,i+1)) {
    const before=text.slice(0,i).split(/[.!?;\n]/).pop();
    if(!isTentative(text,i)&&!isQuestionOrConditional(text,i)&&! /\b(?:no|not|never|without|won't|don't|doesn't|cannot|can't|if|unless)\b/i.test(before)) return true;
  }
  return false;
}

function hasExplicitDecision(text, pattern) {
  return [...text.matchAll(pattern)].some(match => {
    if (isQuestionOrConditional(text, match.index) || /^who\b/i.test(match[0])) return false;
    const before = text.slice(Math.max(0, match.index - 55), match.index).split(/[.!?;\n]/).pop();
    const after = text.slice(match.index + match[0].length).split(/[.!?;\n]/)[0];
    const negatedBefore = /\b(?:no|not|never|without|unassigned|unknown|tbd|pending|awaiting|undecided|unconfirmed|hasn't|haven't|has not|have not)\b[^,]*$/i.test(before);
    const negatedAfter = /^\s*(?:(?:is|are|was|were|has been|have been)\s+)?(?:not|unknown|unassigned|tbd|pending|awaiting|undecided|unconfirmed)\b/i.test(after);
    return !negatedBefore && !negatedAfter;
  });
}

export function fallback(original) {
  const text = String(original || '');
  const unclear = [...text.matchAll(vaguePattern)].map(match => ({
    quote: match[0],
    reason: explainFlag(match[0]).reason
  }));
  for (const match of text.matchAll(/\b(?:maybe|perhaps|about|around|roughly)\s+\d+\s*[-–]\s*\d+\s+pages?\b/gi)) {
    if (!unclear.some(item => item.quote === match[0])) unclear.push({ quote: match[0], reason: 'The page count is a tentative range and needs confirmation.' });
  }
  const approximateBudgetPattern = /\b(?:about|around|roughly|approximately)\s+(?:[$₹£€]\s*)?\d[\d,]*(?:\.\d+)?\s*(?:k|l|lac|lakh|lakhs|cr|crore|crores|dollars|rupees|pounds|euros)\b/gi;
  for (const match of text.matchAll(approximateBudgetPattern)) {
    if (!unclear.some(item => item.quote.toLowerCase() === match[0].toLowerCase())) {
      unclear.push({quote:match[0],reason:'The approximate budget is stated, but the client should confirm the approved amount or range.'});
    }
  }
  const confirmed = [];
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) {
      if (isTentative(text, match.index) || isQuestionOrConditional(text, match.index)) continue;
      if (!confirmed.some(item => item.quote === match[0])) confirmed.push({ quote: match[0] });
    }
  }

  const hasSite = /\b(website|site|online store|e-?commerce store)\b/i.test(text);
  const hasContactForm = /\bcontact form\b/i.test(text);
  // Approximate amounts are present budget information, but remain flagged as unclear.
  const hasBudget = currencyAmountPattern.test(text);
  const hasDeadline = confirmed.some(item => /\b(launch|due|deadline|deliver|delivery|within|in|by|before)\b/i.test(item.quote));
  const hasContentOwner = confirmed.some(item => /\b(client|we|our team|team)\b/i.test(item.quote) && /\b(provide|provides|supplies|supply|own|owns|write|writes)\b/i.test(item.quote)) ||
    /\b(?:designer|content owner|photographer)\b[^.!?;\n]{0,160}\b(?:finali[sz]|provide|supply|prepare|deliver|create|own|responsible)\w*\b/i.test(text);
  const hasHosting = confirmed.some(item => /\b(hosted on|deploy to|hosting|deployment)\b/i.test(item.quote));
  const hasResponsibilities = hasExplicitDecision(text, /\b(?:single point of contact|project owner|decision maker|approver|(?:client|we|our team|team) (?:will |can )?(?:review|approve|sign off|coordinate|manage|own)|who (?:will|should) (?:review|approve|coordinate|manage|own))\b/gi);
  const hasDefinitionOfDone = hasExplicitDecision(text, /\b(?:acceptance criteria|success criteria|definition of done|done when|considered complete|final sign[- ]off|final approval)\b/gi);
  const hasFeatureEvidence = /\b(?:contact form|checkout|payment integration|search feature|booking form|login|user accounts?|razorpay|shiprocket|payment gateway|product catalog(?:ue)?|\d+\s+products?)\b/i.test(text);
  const checks = [
    ['Deliverables', confirmed.some(item => /\b(website|site|app|dashboard|landing page|logo|platform|portal|online store|e-?commerce store)\b/i.test(item.quote)), 'What exactly must be delivered?'],
    ['Features', hasFeatureEvidence, 'Which features and user journeys must be included?'],
    ['Deadline', hasDeadline, 'What is the exact deadline, including date and time zone?'],
    ['Budget', hasBudget, 'What is the approved budget or budget range?'],
    ['Content ownership', hasContentOwner, 'Who will provide and approve the text, images and other content?'],
    ['Responsibilities', hasResponsibilities, 'Who will be the main contact, review the work, and approve decisions?'],
    ['Definition of done', hasDefinitionOfDone, 'What must be true for the work to count as complete, and who signs off?'],
    ['Hosting', hasHosting, 'Who will provide and pay for hosting and deployment?']
  ];
  if (hasSite) {
    const hasPageCount = confirmed.some(item => /\b\d+[-– ]page\b/i.test(item.quote)) ||
      [...text.matchAll(/\b\d+ pages?\b/gi)].some(match=>!isTentative(text,match.index)&&!isQuestionOrConditional(text,match.index) && !/\d[-–]$/.test(text.slice(0,match.index)));
    const hasPageNames = confirmed.some(item=>/\b(?:pages (?:are|include)|pages?:)\s*[^.!?;\n]+(?:,|\band\b)/i.test(item.quote));
    checks.splice(1, 0, ['Page count and pages', hasPageCount && hasPageNames, hasPageCount ? 'What are the names and purposes of the pages?' : 'How many pages are required, and what are their names?']);
  }
  if (hasContactForm) {
    checks.push(
      ['Email service', /\b(smtp|sendgrid|mailgun|resend|postmark|email service)\b/i.test(text), 'Which email service or mailbox should receive contact-form messages?'],
      ['Spam protection', /\b(captcha|spam protection|turnstile|recaptcha)\b/i.test(text), 'What spam protection should the contact form use?']
    );
  }
  const missing = checks.filter(([, present]) => !present).map(([label, , question]) => ({ label, question }));
  const priority = ['Deliverables', 'Page count and pages', 'Features', 'Deadline', 'Budget', 'Content ownership', 'Responsibilities', 'Definition of done', 'Hosting', 'Email service', 'Spam protection'];
  const prioritizedMissing = [...missing].sort((a, b) => priority.indexOf(a.label) - priority.indexOf(b.label));
  const primaryMissing = prioritizedMissing.slice(0, 4).map(item => item.question);
  const remainingMissing = prioritizedMissing.slice(4).map(item => item.question);
  // Vague-term explanations stay in Analysis instead of becoming duplicate client questions.
  const questions = [...new Set([...primaryMissing, ...remainingMissing])].slice(0, 8);
  return {
    confirmed: verifyItems(confirmed, text),
    unclear: verifyItems(unclear, text),
    missing,
    questions,
    mode: 'rules'
  };
}

export function deliverables(items) {
  return items.filter(item => /\b(website|site|app|dashboard|landing page|logo|platform|portal|form|checkout|integration|feature)\b/i.test(item.quote));
}
