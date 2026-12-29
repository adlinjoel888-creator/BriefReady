'use client';
import { useEffect, useMemo, useState } from 'react';
import { STAKEHOLDER_ROLES, buildStakeholderQuestions, compareScope, buildBriefExportHtml, decodeSharePayload } from '../lib/round3.mjs';

const STORAGE_KEY = 'briefready-round3-v1';
const answerKey = (role, id) => role + ':' + id;
const safeText = value => String(value || '').trim();

function copyText(value) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(value);
  const field = document.createElement('textarea');
  field.value = value;
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  const ok = document.execCommand('copy');
  field.remove();
  return ok ? Promise.resolve() : Promise.reject(new Error('Clipboard unavailable'));
}

export function Round3Tools({ source, result, brief, checks, questions, missingEdits = {}, onApplyAnswers, flash = () => {} }) {
  const [roles, setRoles] = useState(() => buildStakeholderQuestions({ source, questions, missing: result.missing, unclear: result.unclear }));
  const [selectedRoles, setSelectedRoles] = useState(['client', 'designer', 'developer', 'content']);
  const [responses, setResponses] = useState({});
  const [accepted, setAccepted] = useState({});
  const [importLink, setImportLink] = useState('');
  const [respondent, setRespondent] = useState(null);
  const [respondentAnswers, setRespondentAnswers] = useState({});
  const [revision, setRevision] = useState(source);
  const [comparison, setComparison] = useState(null);
  const [compareAgainst, setCompareAgainst] = useState('original');
  const [history, setHistory] = useState([]);
  const [baseline, setBaseline] = useState(source);
  const [template, setTemplate] = useState('detailed');
  const [client, setClient] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [includeInternalNotes, setIncludeInternalNotes] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
      if (saved?.version === 1) {
        if (Array.isArray(saved.roles)) setRoles(saved.roles);
        if (Array.isArray(saved.selectedRoles)) setSelectedRoles(saved.selectedRoles);
        if (saved.responses && typeof saved.responses === 'object') setResponses(saved.responses);
        if (saved.accepted && typeof saved.accepted === 'object') setAccepted(saved.accepted);
        if (typeof saved.revision === 'string') setRevision(saved.revision);
        if (Array.isArray(saved.history)) setHistory(saved.history);
        if (typeof saved.baseline === 'string') setBaseline(saved.baseline);
        if (['formal', 'summary', 'detailed'].includes(saved.template)) setTemplate(saved.template);
        if (typeof saved.client === 'string') setClient(saved.client);
        if (typeof saved.internalNotes === 'string') setInternalNotes(saved.internalNotes);
        if (typeof saved.includeInternalNotes === 'boolean') setIncludeInternalNotes(saved.includeInternalNotes);
      }
      const shared = decodeSharePayload(window.location.href, 'brq');
      if (shared?.role && Array.isArray(shared.questions)) {
        setRespondent(shared);
        setRespondentAnswers(Object.fromEntries(shared.questions.map(item => [item.id, ''])));
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, roles, selectedRoles, responses, accepted, revision, history, baseline, template, client, internalNotes, includeInternalNotes }));
    } catch {}
  }, [loaded, roles, selectedRoles, responses, accepted, revision, history, baseline, template, client, internalNotes, includeInternalNotes]);

  const acceptedAnswers = useMemo(() => Object.entries(accepted).filter(([key, value]) => value && safeText(responses[key])).map(([key]) => {
    const [roleId, questionId] = key.split(':');
    const role = roles.find(item => item.id === roleId);
    const question = role?.questions.find((item, index) => (roleId + '-' + index) === questionId);
    return { role: role?.label || roleId, question: question || questionId, answer: responses[key] };
  }), [accepted, responses, roles]);

  function toggleRole(id) {
    setSelectedRoles(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]);
  }

  function shareRole(role) {
    const payload = { role: role.id, roleLabel: role.label, questions: role.questions.map((text, index) => ({ id: role.id + '-' + index, text })) };
    const url = new URL(window.location.href);
    url.hash = 'brq=' + encodeURIComponent(JSON.stringify(payload));
    void copyText(url.href).then(() => flash('Shareable ' + role.label + ' questionnaire link copied.')).catch(() => flash('Copy unavailable. Select and copy the link manually.'));
  }

  function submitRespondentAnswers(event) {
    event.preventDefault();
    const payload = { role: respondent.role, roleLabel: respondent.roleLabel, answers: respondent.questions.map(item => ({ id: item.id, question: item.text, answer: safeText(respondentAnswers[item.id]) })).filter(item => item.answer) };
    if (!payload.answers.length) { flash('Add at least one answer before returning the questionnaire.'); return; }
    const url = new URL(window.location.href);
    url.hash = 'branswers=' + encodeURIComponent(JSON.stringify(payload));
    void copyText(url.href).then(() => flash('Response link copied. Send it back to the project owner.')).catch(() => flash('Response prepared. Copy the response link from the address bar.'));
  }

  function importResponses() {
    const payload = decodeSharePayload(importLink, 'branswers');
    if (!payload?.role || !Array.isArray(payload.answers) || !payload.answers.length) { flash('That link does not contain a valid BriefReady questionnaire response.'); return; }
    const role = roles.find(item => item.id === payload.role);
    if (!role) { flash('This response belongs to a role that is not in the current questionnaire.'); return; }
    const valid = payload.answers.filter(item => role.questions.some((question, index) => role.id + '-' + index === item.id && question === item.question) && safeText(item.answer));
    if (!valid.length) { flash('No matching answers were found. Rebuild the questionnaire if its questions changed.'); return; }
    setResponses(current => ({ ...current, ...Object.fromEntries(valid.map(item => [answerKey(payload.role, item.id), item.answer])) }));
    setImportLink('');
    flash(valid.length + ' stakeholder answer(s) imported. Review and accept them before adding them to the brief.');
  }

  function compareRevision() {
    const base = compareAgainst === 'previous' && baseline ? baseline : source;
    const next = safeText(revision);
    if (!next) { flash('Enter a revised request before comparing.'); return; }
    if (next.length > 10000) { flash('The revised request exceeds the 10,000-character limit.'); return; }
    const result = compareScope(base, next);
    setComparison(result);
    setHistory(current => current.some(item => item.text === next) ? current : [...current, { text: next, at: new Date().toISOString(), added: result.added.length, removed: result.removed.length }]);
    flash('Scope comparison complete. Review every detected change with the client.');
  }

  function useRevisionAsInput() {
    if (!comparison) { flash('Compare the revision before saving it as the new baseline.'); return; }
    setBaseline(revision);
    setCompareAgainst('previous');
    flash('This version is saved as the latest comparison baseline. The original source remains unchanged.');
  }

  function exportData() {
    return {
      date: new Date().toLocaleDateString(),
      client,
      brief,
      checks,
      questions,
      missing: (result?.missing || []).map(item => ({ label: item.label, value: missingEdits[item.label] || '' })),
      internalNotes
    };
  }

  function downloadHtml() {
    const html = buildBriefExportHtml({ template, data: exportData(), includeInternalNotes });
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'BriefReady-' + template + '-brief.html';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    flash('Client-ready HTML brief downloaded.');
  }

  function printPdf() {
    const html = buildBriefExportHtml({ template, data: exportData(), includeInternalNotes });
    const popup = window.open('', '_blank');
    if (!popup) { flash('Allow pop-ups for this site, then choose Print / Save as PDF.'); return; }
    popup.document.open();
    popup.document.write(html);
    popup.document.close();
    popup.focus();
    popup.onload = () => popup.print();
    flash('Print view opened. Choose “Save as PDF” in the print destination.');
  }

  if (respondent) {
    return <section className="r3-card r3-respondent">
      <div className="eyebrow">BRIEFREADY · STAKEHOLDER RESPONSE</div>
      <h2>{respondent.roleLabel || 'Stakeholder'} questionnaire</h2>
      <p className="muted">Answer only what you know. Leave uncertain items blank; the project owner will review each response before accepting it.</p>
      <form onSubmit={submitRespondentAnswers}>
        {respondent.questions.map(item => <label className="r3-field" key={item.id}>{item.text}<textarea value={respondentAnswers[item.id] || ''} onChange={event => setRespondentAnswers(current => ({ ...current, [item.id]: event.target.value }))} rows={2}/></label>)}
        <button className="primary" type="submit">Prepare response link →</button>
      </form>
      <button className="textBtn" type="button" onClick={() => { setRespondent(null); window.history.replaceState(null, '', window.location.pathname + window.location.search); }}>Return to project workspace</button>
    </section>;
  }

  return <section className="r3-suite" aria-labelledby="r3-title">
    <div className="r3-heading"><div><div className="eyebrow">03 / ROUND 3 WORKSPACE</div><h2 id="r3-title">Clarify, compare and deliver</h2><p className="muted">Three working tools connected to this draft. Stakeholder answers remain untrusted until you review and accept them.</p></div><span className="r3-pill">Round 3 features</span></div>

    <section className="r3-card" aria-labelledby="r3-wizard">
      <div className="r3-card-head"><div><div className="eyebrow">01 · MULTI-STAKEHOLDER</div><h3 id="r3-wizard">Clarification Wizard</h3></div><button className="ghost" onClick={() => { setRoles(buildStakeholderQuestions({ source, questions, missing: result.missing, unclear: result.unclear })); flash('Role-specific questions refreshed from the current brief.'); }}>Refresh questions</button></div>
      <p className="muted">Create a separate shareable questionnaire for each person involved. Links contain questions only—not the original client message. Import each person’s response link, track answers, and choose which verified answers to add to the draft.</p>
      <div className="r3-role-grid">{roles.map(role => <label className="r3-role" key={role.id}><input type="checkbox" checked={selectedRoles.includes(role.id)} onChange={() => toggleRole(role.id)}/><span><strong>{role.label}</strong><small>{role.questions.length} questions</small></span><button type="button" className="textBtn" onClick={event => { event.preventDefault(); shareRole(role); }}>Copy share link</button></label>)}</div>
      <div className="r3-subhead"><h4>Question preview</h4><span className="muted">{selectedRoles.length} roles selected</span></div>
      {roles.filter(role => selectedRoles.includes(role.id)).map(role => <details className="r3-role-preview" key={role.id} open><summary>{role.label}</summary><ol>{role.questions.map((question, index) => <li key={index}>{question}</li>)}</ol></details>)}
      <div className="r3-subhead"><h4>Import a stakeholder response</h4></div>
      <label className="r3-field">Paste the response link returned by a stakeholder<textarea rows={2} value={importLink} onChange={event => setImportLink(event.target.value)} placeholder="https://…/#branswers=…"/></label>
      <button className="primary" type="button" onClick={importResponses}>Import response →</button>
      <div className="r3-subhead"><h4>Answer tracker</h4><span className="muted">{Object.values(responses).filter(safeText).length} answers received · {acceptedAnswers.length} accepted</span></div>
      {roles.map(role => <div className="r3-tracker" key={role.id}><strong>{role.label}</strong>{role.questions.map((question, index) => { const key = answerKey(role.id, role.id + '-' + index); const answer = responses[key] || ''; return <div className="r3-answer" key={key}><div><span className="r3-status">{answer ? (accepted[key] ? 'Accepted' : 'Needs review') : 'Awaiting answer'}</span><p>{question}</p>{answer && <blockquote>{answer}</blockquote>}</div>{answer && <label className="r3-accept"><input type="checkbox" checked={!!accepted[key]} onChange={event => setAccepted(current => ({ ...current, [key]: event.target.checked }))}/> Accept</label>}</div>})}</div>)}
      <button className="primary" type="button" disabled={!acceptedAnswers.length} onClick={() => { onApplyAnswers?.(acceptedAnswers); setAccepted({}); flash(acceptedAnswers.length + ' reviewed answer(s) added to the brief as stakeholder-confirmed user content.'); }}>Add accepted answers to brief →</button>
    </section>

    <section className="r3-card" aria-labelledby="r3-scope">
      <div className="r3-card-head"><div><div className="eyebrow">02 · CHANGE CONTROL</div><h3 id="r3-scope">Scope Comparison & Change Detection</h3></div><span className="r3-pill">Version history</span></div>
      <p className="muted">Compare a revised request against the original source or the previous saved version. Added and removed statements are shown verbatim. Possible contradictions and vague additions are warnings for human review, not automatic decisions.</p>
      <label className="r3-field">Compare against<select value={compareAgainst} onChange={event => setCompareAgainst(event.target.value)}><option value="original">Original client request</option><option value="previous" disabled={!history.length}>Previous saved revision</option></select></label>
      <label className="r3-field">Revised client request<textarea rows={6} maxLength={10001} value={revision} onChange={event => setRevision(event.target.value)} /></label>
      <div className="r3-actions"><button className="primary" type="button" onClick={compareRevision}>Compare versions →</button><button className="ghost" type="button" onClick={() => setRevision(source)}>Reset to original</button><button className="ghost" type="button" disabled={!comparison} onClick={useRevisionAsInput}>Save as latest version</button></div>
      {comparison && <div className="r3-diff" aria-live="polite">
        <div className="r3-metrics"><span><strong>{comparison.added.length}</strong> added</span><span><strong>{comparison.removed.length}</strong> removed</span><span><strong>{comparison.contradictions.length}</strong> possible conflicts</span><span><strong>{comparison.expansions.length}</strong> scope expansions</span></div>
        <div className="r3-diff-grid"><div><h4>Added in revised request</h4>{comparison.added.length ? comparison.added.map((line,index)=><p className="r3-added" key={index}>+ {line}</p>) : <p className="muted">No new statements detected.</p>}</div><div><h4>Removed from revised request</h4>{comparison.removed.length ? comparison.removed.map((line,index)=><p className="r3-removed" key={index}>− {line}</p>) : <p className="muted">No removed statements detected.</p>}</div></div>
        {comparison.contradictions.length > 0 && <div><h4>Possible contradictions — confirm with the client</h4>{comparison.contradictions.map((item,index)=><p className="r3-warning" key={index}><strong>{item.label}:</strong> previously “{item.before}”; revised “{item.after}”.</p>)}</div>}
        {comparison.ambiguities.length > 0 && <div><h4>New ambiguous wording</h4>{comparison.ambiguities.map((item,index)=><p className="r3-warning" key={index}>“{item.term}” in: {item.line}</p>)}</div>}
        {comparison.expansions.length > 0 && <div><h4>Potential scope expansion</h4>{comparison.expansions.map((line,index)=><p className="r3-warning" key={index}>{line}</p>)}</div>}
      </div>}
      <div className="r3-subhead"><h4>Change history</h4><span className="muted">{history.length} saved comparison(s)</span></div>
      <ol className="r3-history"><li><strong>Original request</strong><small>Baseline · {source.length} characters</small></li>{history.map((item,index)=><li key={item.at + index}><strong>Revision {index + 1}</strong><small>{new Date(item.at).toLocaleString()} · {item.added} additions · {item.removed} removals · {item.text.length} characters</small><button className="textBtn" type="button" onClick={() => { setRevision(item.text); flash('Revision loaded into the comparison editor.'); }}>Load version</button></li>)}</ol>
    </section>

    <section className="r3-card" aria-labelledby="r3-export">
      <div className="r3-card-head"><div><div className="eyebrow">03 · CLIENT HANDOFF</div><h3 id="r3-export">Client-Ready Brief Export</h3></div><span className="r3-pill">HTML + PDF</span></div>
      <p className="muted">Create a formatted handoff from the current editable brief, open decisions, checklist, and client questions. Internal notes are excluded unless you explicitly include them.</p>
      <div className="r3-export-grid"><label className="r3-field">Document template<select value={template} onChange={event => setTemplate(event.target.value)}><option value="formal">Formal proposal</option><option value="summary">Quick summary</option><option value="detailed">Detailed specification</option></select></label><label className="r3-field">Client / project name<input value={client} onChange={event => setClient(event.target.value)} placeholder="To be confirmed"/></label></div>
      <label className="r3-field">Internal notes (not included by default)<textarea rows={3} value={internalNotes} onChange={event => setInternalNotes(event.target.value)} placeholder="Private notes for your team…"/></label>
      <label className="r3-include"><input type="checkbox" checked={includeInternalNotes} onChange={event => setIncludeInternalNotes(event.target.checked)}/> Include internal notes in this export</label>
      <div className="r3-export-preview"><div className="eyebrow">EXPORT CONTENT</div><h4>{template === 'formal' ? 'Formal proposal' : template === 'summary' ? 'Quick summary' : 'Detailed specification'}</h4><ul><li>{brief.filter(Boolean).length} current brief lines</li><li>{result.missing.length} open decisions with your recorded answers</li><li>{checks.length} deliverable checklist items</li><li>{questions.length} client clarification questions</li><li>Next steps and client approval checkboxes</li></ul></div>
      <div className="r3-actions"><button className="primary" type="button" onClick={downloadHtml}>Download HTML →</button><button className="ghost" type="button" onClick={printPdf}>Print / Save as PDF</button></div>
      <p className="muted">PDF uses your browser’s print dialog: select “Save as PDF”. Review the generated document before sending it to a client.</p>
    </section>
  </section>;
}
