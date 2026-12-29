export const STAKEHOLDER_ROLES = [
  { id: 'client', label: 'Client / decision maker', prompts: [
    'What is the primary business outcome this project must achieve?',
    'Which deliverables are essential, and what is explicitly out of scope?',
    'What is the approved budget range and the exact deadline with time zone?',
    'Who gives final approval, and what are the acceptance criteria?'
  ]},
  { id: 'designer', label: 'Designer', prompts: [
    'Are there brand guidelines, reference websites, or visual examples to follow?',
    'Which pages, screens, and responsive breakpoints need unique designs?',
    'Who supplies the logo, images, fonts, and other design assets?',
    'Who reviews the design, and how many revision rounds are included?'
  ]},
  { id: 'developer', label: 'Developer / technical owner', prompts: [
    'Which integrations, APIs, authentication, or data flows are required?',
    'Who owns the domain, hosting, deployment account, and ongoing costs?',
    'Are there required browsers, devices, performance, security, or accessibility standards?',
    'What environments, handover materials, and post-launch support are expected?'
  ]},
  { id: 'content', label: 'Content owner', prompts: [
    'Who writes, supplies, and approves the final copy for each page?',
    'Who supplies images and confirms usage rights, credits, and licences?',
    'Are translations, multiple languages, or content updates required?',
    'Who is responsible for keeping the content accurate after launch?'
  ]}
];

const unique = values => [...new Set(values.filter(Boolean))];
const normalise = value => value.toLowerCase().replace(/[^\\p{L}\\p{N}]+/gu, ' ').trim();

export function buildStakeholderQuestions({ source = '', questions = [], missing = [], unclear = [] } = {}) {
  const context = [...questions, ...missing.map(item => item.question || item.label), ...unclear.map(item => item.quote || '')].join(' ');
  return STAKEHOLDER_ROLES.map(role => {
    const contextual = [];
    if (/deadline|launch|date|time|urgent/i.test(context) && role.id === 'client') contextual.push('Please confirm the exact delivery date, time zone, and any milestone dates.');
    if (/budget|cost|price|payment/i.test(context) && role.id === 'client') contextual.push('Please confirm the approved budget, payment milestones, and who can approve extra costs.');
    if (/hosting|domain|api|integration|login|security/i.test(context) && role.id === 'developer') contextual.push('Please list the required services, account owners, access dependencies, and integration constraints.');
    if (/image|photo|copy|text|content/i.test(source + ' ' + context) && role.id === 'content') contextual.push('Please identify each content asset, its owner, approval status, and delivery date.');
    if (/page|website|design|brand|modern|layout/i.test(source + ' ' + context) && role.id === 'designer') contextual.push('Please confirm the page list, visual direction, brand assets, and responsive requirements.');
    return { ...role, questions: unique([...contextual, ...role.prompts]) };
  });
}

function splitRequirements(text) {
  return unique(String(text || '').split(/\\n+|(?<=[.!?])\\s+/u).map(part => part.trim()).filter(part => part.length > 2));
}

function signal(text, regex) {
  const match = String(text || '').match(regex);
  return match ? match[1].trim().toLowerCase() : '';
}

export function compareScope(original, revised) {
  const before = splitRequirements(original);
  const after = splitRequirements(revised);
  const beforeMap = new Map(before.map(line => [normalise(line), line]));
  const afterMap = new Map(after.map(line => [normalise(line), line]));
  const added = after.filter(line => !beforeMap.has(normalise(line)));
  const removed = before.filter(line => !afterMap.has(normalise(line)));
  const ambiguityTerms = /\\b(asap|quickly|soon|modern|simple|easy|user friendly|best|etc|and so on|appropriate|reasonable|flexible|to be decided|tbd)\\b/ig;
  const ambiguities = unique(added.flatMap(line => [...line.matchAll(ambiguityTerms)].map(match => ({ line, term: match[0] }))));
  const expansions = added.filter(line => /\\b(add|also|include|integrat|payment|checkout|dashboard|admin|analytics|booking|authentication|migration|multilingual|support|maintenance|seo|automation|mobile app|reporting|notification)\\b/i.test(line));
  const contradictions = [];
  const fields = [
    ['Page count', /\\b(\\d+)\\s*[- ]?pages?\\b/i],
    ['Budget amount', /(?:budget|cost|price)[^\\n.]{0,24}?(₹\\s?[\\d,]+|\\$\\s?[\\d,]+|\\b\\d[\\d,]*(?:\\.\\d+)?\\s?(?:INR|USD|rupees?)\\b)/i],
    ['Deadline', /\\b(?:deadline|launch|delivery|deliver|complete|finish)(?:\\s+(?:date|by|on|before|within))?\\s*(?:is|of|:)?\\s*([^,;.\\n]{2,45})/i]
  ];
  for (const [label, regex] of fields) {
    const oldValue = signal(original, regex);
    const newValue = signal(revised, regex);
    if (oldValue && newValue && oldValue !== newValue) contradictions.push({ label, before: oldValue, after: newValue });
  }
  return { added, removed, ambiguities, expansions, contradictions, unchanged: before.filter(line => afterMap.has(normalise(line))) };
}

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function buildBriefExportHtml({ template = 'detailed', data = {}, includeInternalNotes = false } = {}) {
  const title = template === 'formal' ? 'Project Proposal' : template === 'summary' ? 'Project Brief — Quick Summary' : 'Project Specification';
  const brief = (data.brief || []).filter(Boolean);
  const missing = data.missing || [];
  const checks = data.checks || [];
  const questions = data.questions || [];
  const sections = template === 'summary'
    ? [['Confirmed scope', brief], ['Open decisions', missing.map(item => item.label + ': ' + (item.value || 'To be confirmed'))], ['Next steps', ['Confirm open decisions', 'Approve the scope and timeline', 'Agree the start date']]]
    : [['Project scope', brief], ['Deliverables and acceptance checklist', checks.map(item => (item.done ? '☑ ' : '☐ ') + item.quote)], ['Open decisions', missing.map(item => item.label + ': ' + (item.value || 'To be confirmed'))], ['Questions for the client', questions], ['Next steps', ['Confirm all open decisions', 'Approve deliverables and acceptance criteria', 'Confirm budget, timeline, and project owner', 'Authorise work to begin']]];
  const list = items => items.length ? '<ul>' + items.map(item => '<li>' + escapeHtml(item) + '</li>').join('') + '</ul>' : '<p class="muted">No items recorded.</p>';
  const body = sections.map(([heading, items]) => '<section><h2>' + escapeHtml(heading) + '</h2>' + list(items) + '</section>').join('');
  const notes = includeInternalNotes && data.internalNotes ? '<section><h2>Internal notes — not client approved</h2><p>' + escapeHtml(data.internalNotes).replace(/\\n/g, '<br>') + '</p></section>' : '';
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escapeHtml(title) + '</title><style>body{font:15px/1.6 Arial,sans-serif;color:#20342a;max-width:850px;margin:40px auto;padding:0 28px}header{border-bottom:3px solid #174d38;padding-bottom:18px}h1{font-size:30px;color:#174d38}h2{font-size:18px;color:#174d38;margin-top:28px}li{margin:7px 0}.meta,.muted{color:#596b60;font-size:13px}.approval{border:1px solid #cbd8ce;padding:16px;margin-top:30px}label{display:block;margin:10px 0}@media print{body{margin:15mm auto}.approval{break-inside:avoid}}</style></head><body><header><p class="meta">BRIEFREADY · HUMAN REVIEW REQUIRED</p><h1>' + escapeHtml(title) + '</h1><p class="meta">Prepared ' + escapeHtml(data.date || new Date().toLocaleDateString()) + ' · Client: ' + escapeHtml(data.client || 'To be confirmed') + '</p></header>' + body + notes + '<section class="approval"><h2>Client review and approval</h2><label><input type="checkbox"> I have reviewed the scope and deliverables.</label><label><input type="checkbox"> Open decisions and assumptions are understood.</label><label><input type="checkbox"> Budget and timeline are approved.</label><p>Client name: ____________________ &nbsp; Date: ______________</p><p>Signature / approval reference: __________________________________</p></section><p class="muted">This document is a draft. Unconfirmed items must be resolved before a final commitment.</p></body></html>';
}

export function decodeSharePayload(value, key) {
  try {
    const text = String(value || '');
    const hash = text.includes('#') ? text.slice(text.indexOf('#') + 1) : text.replace(/^#/, '');
    const params = new URLSearchParams(hash);
    const raw = params.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
