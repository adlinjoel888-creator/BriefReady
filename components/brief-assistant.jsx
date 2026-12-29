'use client';
import {useEffect, useRef, useState} from 'react';
import {assistantContent, coachingSteps} from '../lib/voice-assistant.mjs';

export function BriefAssistant({flag, canHighlight, onHighlight, onAddQuestion, onClose, browserOnly=false}) {
  const [view, setView] = useState('explain');
  const [step, setStep] = useState(0);
  const [suggestion, setSuggestion] = useState(null);
  const [loading, setLoading] = useState(!browserOnly);
  const heading = useRef(null);
  const content = suggestion || assistantContent(flag);
  const steps = coachingSteps(flag, content);
  useEffect(() => {
    heading.current?.focus({preventScroll:true});
    heading.current?.scrollIntoView({block:'nearest', behavior:'smooth'});
  }, []);
  useEffect(() => {
    if (browserOnly) return;
    const controller = new AbortController();
    let active = true;
    const timeout = setTimeout(() => controller.abort(), 15000);
    fetch('/api/analyse', {method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action:'assistant',flag}), signal:controller.signal})
      .then(response => { if (!response.ok) throw Error(); return response.json(); })
      .then(data => {
        if (data.mode === 'local-llm' && typeof data.question === 'string' && typeof data.wording === 'string')
          setSuggestion({...assistantContent(flag), question:data.question, wording:data.wording, mode:data.mode});
      })
      .catch(() => {})
      .finally(() => { clearTimeout(timeout); if (active) setLoading(false); });
    return () => { active = false; clearTimeout(timeout); controller.abort(); };
  }, [flag, browserOnly]);

  return <section className="assistantPanel" aria-label="Brief assistant">
    <h4 ref={heading} tabIndex={-1}>Brief assistant</h4>
    <p className="muted">Suggestions for {flag.kind === 'missing' ? 'the missing decision' : 'the flagged wording'} “{flag.quote}”. Review them before using them.</p>
    <p className="muted" role="status">{loading ? 'Preparing local AI suggestions…' : suggestion?.mode === 'local-llm' ? 'Local AI suggestions · Review before use.' : 'Guided suggestions · Rule-based fallback.'}</p>
    <div className="assistantActions" aria-label="Assistant actions">
      {[['explain','Explain this'],['wording','Suggest better wording'],['question','What should I ask?'],['coach','Coach Me']].map(([id,label]) =>
        <button type="button" className={view === id ? 'ghost selectedAction' : 'ghost'} key={id}
          aria-pressed={view === id} onClick={() => { setView(id); if (id === 'coach') setStep(0); }}>{label}</button>)}
    </div>
    <div className="assistantAnswer" aria-live="polite">
      {view === 'explain' && <><strong>Why this was flagged</strong><p>{content.reason}</p></>}
      {view === 'wording' && <><strong>Suggested brief wording</strong><p>{content.wording}</p></>}
      {view === 'question' && <><strong>Suggested client question</strong><p>{content.question}</p>
        <button type="button" className="ghost" onClick={() => onAddQuestion(content.question)}>Add to client questions</button></>}
      {view === 'coach' && <><strong>Step {step + 1} of {steps.length} · {steps[step].title}</strong><p>{steps[step].text}</p>
        <div className="assistantActions">
          <button type="button" className="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
          {step < steps.length - 1
            ? <button type="button" className="ghost" onClick={() => setStep(step + 1)}>Next step</button>
            : <button type="button" className="ghost" onClick={() => setView('explain')}>Finish coaching</button>}
        </div></>}
    </div>
    <div className="assistantActions">
      {canHighlight && <button type="button" className="textBtn" onClick={onHighlight}>Highlight source</button>}
      <button type="button" className="textBtn" onClick={onClose}>Close assistant</button>
    </div>
  </section>;
}
