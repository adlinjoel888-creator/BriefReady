'use client';

import { useMemo, useState } from 'react';
import { briefHtml, compareScope, createStakeholderQuestions, stakeholderRoles } from '../lib/round3.mjs';

export function Round3Workspace({ source, brief, questions, onApplyAnswers }) {
  const [roles, setRoles] = useState(['Client', 'Designer', 'Developer', 'Content owner']);
  const [answers, setAnswers] = useState({});
  const [revised, setRevised] = useState('');
  const [exportMode, setExportMode] = useState('formal');
  const [title, setTitle] = useState('Project Brief');
  const [includeInternal, setIncludeInternal] = useState(false);
  const questionnaire = useMemo(() => createStakeholderQuestions(roles), [roles]);
  const comparison = useMemo(() => compareScope(source, revised), [source, revised]);
  const nextSteps = ['Confirm open questions with stakeholders', 'Approve scope and acceptance criteria', 'Schedule delivery milestones'];

  function download() {
    const html = briefHtml({ title, mode: exportMode, source, brief, questions, nextSteps, includeInternal });
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'client-brief'}.html`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function shareQuestionnaire() {
    const text = roles.map(role => `${role}\n${questionnaire[role].map(question => `• ${question}`).join('\n')}`).join('\n\n');
    try {
      if (navigator.share) await navigator.share({ title: 'BriefReady stakeholder questions', text });
      else { await navigator.clipboard.writeText(text); }
    } catch {
      try { await navigator.clipboard.writeText(text); } catch { return; }
    }
  }

  return <section aria-label="Round 3 tools" className="round3Tools">
    <h3>Round 3 tools</h3>
    <details open><summary>Multi-Stakeholder Clarification Wizard</summary>
      <p className="muted">Choose participants, answer role-specific questions, then add confirmed answers to the draft. Answers remain unverified until checked against the client.</p>
      <fieldset><legend>Stakeholders</legend>{stakeholderRoles.map(role => <label className="roleChoice" key={role}><input type="checkbox" checked={roles.includes(role)} onChange={event => setRoles(current => event.target.checked ? [...current, role] : current.filter(item => item !== role))}/>{role}</label>)}</fieldset>
      <button className="ghost" onClick={()=>void shareQuestionnaire()}>Share or copy questionnaire</button>
      {roles.map(role => <section className="round3Role" key={role}><h4>{role}</h4>{questionnaire[role].map((question, index) => { const key = `${role}:${index}`; return <label className="round3Question" key={key}><span>{question}</span><input value={answers[key] || ''} onChange={event => setAnswers(current => ({ ...current, [key]: event.target.value }))} placeholder="Answer or leave open"/></label>})}</section>)}
      <button className="ghost" onClick={() => { const confirmed = Object.entries(answers).filter(([, answer]) => answer.trim()).map(([key, answer]) => `${key.split(':')[0]} confirmed: ${answer.trim()}`); onApplyAnswers(confirmed); }}>Add answered items to brief</button>
    </details>
    <details><summary>Scope Comparison &amp; Change Detection</summary>
      <p className="muted">Paste the revised request. Sentence-level changes and newly introduced ambiguous terms are shown; possible contradictions are prompts to confirm, not automatic decisions.</p>
      <label className="round3Question"><span>Revised request</span><textarea value={revised} onChange={event => setRevised(event.target.value)} placeholder="Paste revised client request"/></label>
      {revised.trim() && <div aria-live="polite"><h4>Added</h4>{comparison.added.length ? <ul>{comparison.added.map((line, index) => <li key={`a${index}`}>{line}</li>)}</ul> : <p>No additions detected.</p>}<h4>Removed</h4>{comparison.removed.length ? <ul>{comparison.removed.map((line, index) => <li key={`r${index}`}>{line}</li>)}</ul> : <p>No removals detected.</p>}<h4>New ambiguity</h4><p>{comparison.ambiguities.length ? comparison.ambiguities.join(', ') : 'No listed vague terms found in added text.'}</p><h4>Possible contradictions</h4><ul>{(comparison.contradictions.length ? comparison.contradictions : ['No simple opposing instruction pairs detected.']).map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
    </details>
    <details><summary>Client-Ready Brief Export</summary>
      <p className="muted">Download a self-contained HTML brief. Open it in a browser and use Print → Save as PDF for a PDF copy.</p>
      <label className="round3Question"><span>Document title</span><input value={title} onChange={event => setTitle(event.target.value)}/></label>
      <label className="round3Question"><span>Template</span><select value={exportMode} onChange={event => setExportMode(event.target.value)}><option value="formal">Formal proposal</option><option value="summary">Quick summary</option><option value="detailed">Detailed specification</option></select></label>
      <label className="roleChoice"><input type="checkbox" checked={includeInternal} onChange={event => setIncludeInternal(event.target.checked)}/>Include original request as internal reference</label>
      <h4>Next steps</h4><ol>{nextSteps.map(step => <li key={step}>{step}</li>)}</ol>
      <button className="ghost" onClick={download}>Download client brief (HTML)</button>
    </details>
  </section>;
}
