export const stakeholderRoles = ['Client', 'Designer', 'Developer', 'Content owner'];

const prompts = {
  Client: ['What outcome matters most?', 'Who approves the final work?', 'What is the target deadline?'],
  Designer: ['Which visual references should guide the design?', 'Which brand assets are available?', 'Which pages or states need design?'],
  Developer: ['Which integrations are required?', 'Who provides hosting and access?', 'What browsers or devices must be supported?'],
  'Content owner': ['Who supplies text and images?', 'Who reviews and approves content?', 'Are there accessibility or language requirements?']
};

export function createStakeholderQuestions(roles) {
  return Object.fromEntries(roles.map(role => [role, prompts[role] || []]));
}

export function compareScope(original, revised) {
  const split = value => String(value).split(/(?<=[.!?])\s+|\n+/).map(line => line.trim()).filter(Boolean);
  const before = split(original);
  const after = split(revised);
  const removed = before.filter(line => !after.includes(line));
  const added = after.filter(line => !before.includes(line));
  const terms = text => [...new Set((text.match(/\b(?:maybe|perhaps|modern|quickly|soon|simple|nice|ASAP|TBD)\b/gi) || []).map(x => x.toLowerCase()))];
  const contradictions = [];
  for (const [left, right] of [['include', 'exclude'], ['with', 'without'], ['yes', 'no']]) {
    const beforeLeft = new RegExp(`\\b${left}\\b`, 'i').test(original);
    const beforeRight = new RegExp(`\\b${right}\\b`, 'i').test(original);
    const afterLeft = new RegExp(`\\b${left}\\b`, 'i').test(revised);
    const afterRight = new RegExp(`\\b${right}\\b`, 'i').test(revised);
    if ((beforeLeft && afterRight) || (beforeRight && afterLeft) || (afterLeft && afterRight)) contradictions.push(`Conflicting “${left}” and “${right}” instructions appear across the compared requests; confirm which one is intended.`);
  }
  return { added, removed, ambiguities: terms(added.join(' ')), contradictions };
}

export function briefHtml({ title, mode, source, brief, questions, nextSteps, includeInternal }) {
  const sections = mode === 'summary' ? [['Brief', brief.slice(0, 5)]] : mode === 'formal' ? [['Proposed scope', brief], ['Next steps', nextSteps]] : [['Detailed brief', brief], ['Clarifications', questions], ['Next steps', nextSteps]];
  const escape = value => String(value).replace(/[&<>\"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;' })[char]);
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${escape(title || 'Client brief')}</title><style>body{font:16px/1.6 system-ui;max-width:760px;margin:48px auto;padding:0 20px;color:#20342a}h1,h2{color:#174d38}.approval{border:1px solid #9aab9d;padding:16px;margin-top:28px}</style><h1>${escape(title || 'Client brief')}</h1><p>Draft requiring client review. Verify every item before approval.</p>${sections.map(([heading, lines]) => `<section><h2>${escape(heading)}</h2><ul>${lines.map(line => `<li>${escape(line)}</li>`).join('')}</ul></section>`).join('')}${includeInternal && source ? `<section><h2>Internal source reference</h2><p>${escape(source)}</p></section>` : ''}<div class="approval"><strong>Client approval</strong><p>☐ Approved as written &nbsp; ☐ Changes requested</p><p>Name: ____________________ Date: __________</p></div></html>`;
}
