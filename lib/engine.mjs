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
  const text = String(value).replace(/[\\w.+-]+@[\\w.-]+\\.[a-z]{2,}/gi, () => `[EMAIL_${++emails}]`)
    .replace(/(?<!\\w)\\+?\\d[\\d ()-]{7,}\\d(?!\\w)/g, () => `[PHONE_${++phones}]`);
  return { text, emails, phones };
}

export function cleanRequest(value) {
  return String(value).split(/\\r?\\n/).map(line => line
    .replace(/^\\s*(?:hi|hello|hey|dear)(?:\\s+(?:team|all|there|[A-Z][\\w'-]*))?\\s*[,!:.-]?\\s*/i, '')
    .replace(/\\s+(?:best regards|kind regards|regards|best|cheers),?\\s+[\\w .'-]+\\s*\\([\\w.+-]+@[\\w.-]+\\)\\s*$/i, '')
  ).filter(line =>
    !/^\\s*(?:best regards|kind regards|regards|thanks|thank you|best|cheers)[,!\\s]*$/i.test(line) &&
    !/^\\s*[\\w .'-]+\\s*\\([\\w.+-]+@[\\w.-]+\\)\\s*$/.test(line) &&
    !/^\\s*(?:on .+ wrote:|begin forwarded message:|sent from my .+)\\s*$/i.test(line)
  ).join('\\n').trim();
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

const patterns = [
  /\\b(?:\\d+[-– ]page\\s+)?(?:marketing\\s+|e-commerce\\s+)?(?:website|site|app|dashboard|landing page|logo|platform|portal)\\b/gi,
  /\\b(?:contact form(?: emailing (?:the )?team)?|checkout|payment integration|search feature|booking form|login|user accounts?)\\b/gi,
  /(?:[$₹£€]\\s*[\\d,]+|\\b(?:launch|due|deadline)(?: on| by| is)?\\s+(?:[A-Za-z]+ \\d{1,2}|\\d{1,2} [A-Za-z]+)\\b|\\bwithin \\d+ (?:days|weeks|months)\\b)/gi,
  /\\b(?:the )?(?:client|we|our team|team) (?:will |can )?(?:provide|provides|supplies|supply|have|has|own|owns|write|writes) (?:the |some )?(?:text|content|photos|images)(?:(?:\\/| and |, )(?:text|content|photos|images))?\\b/gi,
  /\\b(?:hosted on|deploy to|built with|using) (?:Vercel|Netlify|AWS|React|Next\\.js|WordPress)\\b/gi,
  /\\bbrand colou?rs?\\s*[: ]\\s*#[\\da-f]{6}(?:\\s*\\+\\s*white)?/gi,
  /\\b(?:we|client|team) (?:will |can )?(?:handle|manage|own|supply|provide) (?:hosting|deployment|content|design|development)\\b/gi
];

function isTentative(text, index) {
  const prefix = text.slice(Math.max(0, index - 65), index).split(/[.!?;\\n]/).pop();
  return /\\b(maybe|perhaps|might|not|no|possibly|around|about|roughly|considering|kinda)\\b[^,]*$/i.test(prefix);
}

export function fallback(original) {
  const text = String(original || '');
  const unclear = [...text.matchAll(vaguePattern)].map(match => ({
    quote: match[0],
    reason: explainFlag(match[0]).reason
  }));
  for (const match of text.matchAll(/\\b(?:maybe|perhaps|about|around|roughly)\\s+\\d+\\s*[-–]\\s*\\d+\\s+pages?\\b/gi)) {
    if (!unclear.some(item => item.quote === match[0])) unclear.push({ quote: match[0], reason: 'The page count is a tentative range and needs confirmation.' });
  }

  const confirmed = [];
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) {
      if (isTentative(text, match.index)) continue;
      if (!confirmed.some(item => item.quote === match[0])) confirmed.push({ quote: match[0] });
    }
  }

  const hasSite = /\\b(website|site)\\b/i.test(text);
  const hasContactForm = /\\bcontact form\\b/i.test(text);
  const hasBudget = confirmed.some(item => /[$₹£€]/.test(item.quote));
  const hasDeadline = confirmed.some(item => /\\b(launch|due|deadline|within)\\b/i.test(item.quote));
  const hasContentOwner = confirmed.some(item => /\\b(client|we|our team|team)\\b/i.test(item.quote) && /\\b(provide|provides|supplies|supply|have|has|own|owns|write|writes)\\b/i.test(item.quote));
  const hasHosting = confirmed.some(item => /\\b(hosted on|deploy to|hosting|deployment)\\b/i.test(item.quote));
  const checks = [
    ['Deliverables', confirmed.some(item => /\\b(website|site|app|dashboard|landing page|logo|platform|portal)\\b/i.test(item.quote)), 'What exactly must be delivered?'],
    ['Features', confirmed.some(item => /\\b(contact form|checkout|payment integration|search feature|booking form|login|user account)\\b/i.test(item.quote)), 'Which features and user journeys must be included?'],
    ['Deadline', hasDeadline, 'What is the exact deadline, including date and time zone?'],
    ['Budget', hasBudget, 'What is the approved budget or budget range?'],
    ['Content ownership', hasContentOwner, 'Who will provide and approve the text, images and other content?'],
    ['Hosting', hasHosting, 'Who will provide and pay for hosting and deployment?']
  ];
  if (hasSite) checks.splice(1, 0, ['Page count and pages', confirmed.some(item => /\\b\\d+[-– ]page\\b/i.test(item.quote)), 'How many pages are required, and what are their names?']);
  if (hasContactForm) {
    checks.push(
      ['Email service', /\\b(smtp|sendgrid|mailgun|resend|postmark|email service)\\b/i.test(text), 'Which email service or mailbox should receive contact-form messages?'],
      ['Spam protection', /\\b(captcha|spam protection|turnstile|recaptcha)\\b/i.test(text), 'What spam protection should the contact form use?']
    );
  }
  const missing = checks.filter(([, present]) => !present).map(([label, , question]) => ({ label, question }));
  const questions = [
    ...missing.map(item => item.question),
    ...unclear.map(item => explainFlag(item.quote, item.reason).question)
  ];
  return {
    confirmed: verifyItems(confirmed, text),
    unclear: verifyItems(unclear, text),
    missing,
    questions,
    mode: 'rules'
  };
}

export function deliverables(items) {
  return items.filter(item => /\\b(website|site|app|dashboard|landing page|logo|platform|portal|form|checkout|integration|feature)\\b/i.test(item.quote));
}
