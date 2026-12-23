import test from 'node:test';
import assert from 'node:assert/strict';
import {formatCopiedText} from '../lib/copy-format.mjs';

test('plain text copy preserves content and line breaks',()=>{
 const text='First question?\nSecond question?';
 assert.equal(formatCopiedText(text,'plain'),text);
});

test('Markdown section copy creates a readable bullet list',()=>{
 assert.equal(formatCopiedText('First question?\nSecond question?','markdown'),'- First question?\n- Second question?');
});

test('Markdown full brief uses headings and preserves checklist states',()=>{
 const text='DRAFT BRIEF — Human review required\nWebsite\n\nTo be confirmed\nDeadline\n\nDeliverables checklist\n[ ] Contact form\n\nClient questions\nWho approves?';
 assert.equal(formatCopiedText(text,'markdown','full'),'# Draft brief — Human review required\n- Website\n\n## To be confirmed\n- Deadline\n\n## Deliverables checklist\n- [ ] Contact form\n\n## Client questions\n- Who approves?');
});

test('Markdown analysis copy is fenced as JSON',()=>{
 assert.equal(formatCopiedText('{"confirmed":[]}','markdown','json'),'```json\n{"confirmed":[]}\n```');
});
