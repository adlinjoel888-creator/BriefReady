export function formatCopiedText(value, format = 'plain', kind = 'list') {
  const text = String(value ?? '');
  if (format !== 'markdown' || !text) return text;
  if (kind === 'json') return `\`\`\`json\n${text}\n\`\`\``;
  if (kind === 'full') {
    const headings = new Set(['To be confirmed', 'Deliverables checklist', 'Client questions']);
    return text.split(/\r?\n/).map((line, index) => {
      if (index === 0 && line.startsWith('DRAFT BRIEF')) return '# Draft brief — Human review required';
      if (headings.has(line.trim())) return `## ${line.trim()}`;
      return line.trim() ? `- ${line}` : '';
    }).join('\n');
  }
  return text.split(/\r?\n/).map(line => line.trim() ? `- ${line}` : '').join('\n');
}
