'use client';
import {useEffect,useRef,useState} from 'react';
import {Button} from '../components/ui/button';
import {fallback,maskPII,deliverables,confirmedQuotePosition} from '../lib/engine.mjs';
import {VoiceInput} from '../components/voice-input';
import {BriefAssistant} from '../components/brief-assistant';
import {appendTranscript} from '../lib/voice-assistant.mjs';
import {formatCopiedText} from '../lib/copy-format.mjs';
import {requestAnalysis} from '../lib/request-analysis.mjs';
import {extractedOrigins,restoreOrigins,markEdited} from '../lib/brief-evidence.mjs';
import {prepareRealityCheck,verifyAnalysis,demoAnnotations,explainMissing} from '../lib/demo-workflow.mjs';
import {Round3Tools} from '../components/round3-tools';
const example='Hi team, we need a 5-page marketing website for our bakery. Please include a contact form that emails our team. We will provide text and photos. We want it to look modern and launch quickly. Our budget is around ₹50,000.';
const staticBuild=process.env.NEXT_PUBLIC_STATIC_MODE==='true';
export default function Home(){
 const [analysisWarning,setAnalysisWarning]=useState(''),[focusFlag,setFocusFlag]=useState(null);
 const [input,setInput]=useState(example),[source,setSource]=useState(example),[result,setResult]=useState(()=>fallback(example)),[brief,setBrief]=useState(()=>fallback(example).confirmed.map(x=>x.quote)),[checks,setChecks]=useState(()=>deliverables(fallback(example).confirmed).map(x=>({...x,done:false}))),[questions,setQuestions]=useState(()=>fallback(example).questions),[tab,setTab]=useState('Brief'),[selected,select]=useState(''),[mask,setMask]=useState(true),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[demo,setDemo]=useState(false),[error,setError]=useState(''),[priority,setPriority]=useState('All'),[copyFormat,setCopyFormat]=useState('plain');
 const [externalAvailable,setExternalAvailable]=useState(false),[externalConsent,setExternalConsent]=useState(false);
 const [briefOrigins,setBriefOrigins]=useState(()=>extractedOrigins(fallback(example).confirmed));
 const [missingEdits,setMissingEdits]=useState({});
 const [realityNote,setRealityNote]=useState('');
 const [privacyNote,setPrivacyNote]=useState('');
 const noticeTimer=useRef(null);
 useEffect(()=>()=>clearTimeout(noticeTimer.current),[]);
 const [sessionLoaded,setSessionLoaded]=useState(false);
 useEffect(()=>{
  if(staticBuild)return;
  const controller=new AbortController();
  fetch('/api/analyse',{signal:controller.signal}).then(r=>r.ok?r.json():null).then(config=>setExternalAvailable(config?.externalAvailable===true)).catch(()=>{});
  return ()=>controller.abort();
 },[]);
 useEffect(()=>{
  try{
   const saved=JSON.parse(window.sessionStorage.getItem('briefready-draft-v1')||'null');
   if(saved?.version===1&&typeof saved.input==='string'&&typeof saved.source==='string'&&saved.result&&Array.isArray(saved.result.confirmed)&&Array.isArray(saved.result.unclear)&&Array.isArray(saved.result.missing)&&Array.isArray(saved.brief)&&saved.brief.every(line=>typeof line==='string')&&Array.isArray(saved.checks)&&saved.checks.every(item=>item&&typeof item.quote==='string'&&typeof item.done==='boolean')&&Array.isArray(saved.questions)&&saved.questions.every(question=>typeof question==='string')){
    const restored=verifyAnalysis(saved.result,saved.source);setBriefOrigins(restoreOrigins(saved.brief,saved.briefOrigins,restored.confirmed,saved.source));setMissingEdits(saved.missingEdits&&typeof saved.missingEdits==='object'?saved.missingEdits:{});setInput(saved.input);setSource(saved.source);setResult(restored);setBrief(saved.brief);setChecks(saved.checks);setQuestions(saved.questions);
    if(['Brief','Analysis','Questions'].includes(saved.tab))setTab(saved.tab);
    if(typeof saved.mask==='boolean')setMask(saved.mask);
    if(typeof saved.demo==='boolean')setDemo(saved.demo);
    if(['All','High','Later'].includes(saved.priority))setPriority(saved.priority);
    if(['plain','markdown'].includes(saved.copyFormat))setCopyFormat(saved.copyFormat);
   }
  }catch{}
  setSessionLoaded(true);
 },[]);
 useEffect(()=>{
  if(!sessionLoaded)return;
  try{window.sessionStorage.setItem('briefready-draft-v1',JSON.stringify({version:1,input,source,result,brief,briefOrigins,checks,questions,tab,mask,priority,copyFormat,missingEdits,demo}))}catch{}
 },[sessionLoaded,input,source,result,brief,briefOrigins,checks,questions,tab,mask,priority,copyFormat,missingEdits,demo]);
 useEffect(()=>{if(selected)document.getElementById('source-highlight')?.scrollIntoView({block:'nearest',behavior:'smooth'})},[selected]);
 function navigateTabs(e){
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  const tabs=['Brief','Analysis','Questions'];
  const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(tabs.indexOf(tab)+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
  setTab(tabs[next]);document.getElementById('tab-'+tabs[next])?.focus();
 }
 function openFlag(item,kind){
  setFocusFlag({...item,kind});setTab('Analysis');
  if(kind!=='missing')select(item.quote);
 }
 function insertTranscript(transcript){
  const next=appendTranscript(input,transcript);
  if(next.length>10000){setError('The request exceeds 10,000 characters. Shorten the transcript before inserting it.');return false}
  setError('');setInput(next);return true;
 }
 function addAssistantQuestion(question){
  setQuestions(current=>current.includes(question)?current:[...current,question]);
  flash('Question added to client questions.');
 }
 function flash(s){clearTimeout(noticeTimer.current);setNotice(s);noticeTimer.current=setTimeout(()=>setNotice(''),3500)}
 function apply(text,r){setAnalysisWarning(r.warning||'');setFocusFlag(null);setSource(text);setResult(r);setMissingEdits({});setBrief(r.confirmed.map(x=>x.quote));setBriefOrigins(extractedOrigins(r.confirmed));setChecks(deliverables(r.confirmed).map(x=>({...x,done:false})));setQuestions(r.questions);select('');setTab('Brief')}
 async function analyse(text=input,original=text,note=''){
  if(!text.trim()||original.length>10000){setError('Enter between 1 and 10,000 characters.');return}
  setError('');setRealityNote(note);setPrivacyNote('');setBusy(true);
  const publish=r=>apply(original,verifyAnalysis(r,original));
  if(staticBuild){publish(fallback(text));setAnalysisWarning('Browser-only build: deterministic analysis runs in this browser; request text is not sent anywhere.');setBusy(false);return}
  if(mask){const m=maskPII(text);if(m.emails+m.phones){const parts=[];if(m.emails)parts.push(m.emails+' email address'+(m.emails===1?'':'es'));if(m.phones)parts.push(m.phones+' phone number'+(m.phones===1?'':'s'));const message=parts.join(' and ')+' masked before model processing.';setPrivacyNote(message);flash(parts.join(' and ')+' masked before analysis.')}}
  const allowExternal=externalAvailable&&externalConsent;
  setExternalConsent(false);
  try{const r=await requestAnalysis({text,mask,externalConsent:allowExternal});publish(r);if(r.warning)flash(r.warning)}
  catch{publish(fallback(text));setAnalysisWarning('Connection unavailable. Local analysis was used.')}finally{setBusy(false)}
 }
 function reality(){
  const {text,original,removed}=prepareRealityCheck(input);
  if(!text.trim()){setError('No request details remain after cleanup. Add the project request and try again.');return}
  void analyse(text,original,removed?'We removed non-requirement text to focus on the brief. The original message remains available for evidence.':'No greeting or signature lines found. The original message remains available for evidence.');
 }
 async function copy(text,kind='list'){const output=formatCopiedText(text,copyFormat,kind);try{await navigator.clipboard.writeText(output);flash('Copied to clipboard.')}catch{const el=document.createElement('textarea');el.value=output;el.style.position='fixed';el.style.opacity='0';document.body.appendChild(el);el.select();let ok=false;try{ok=document.execCommand('copy')}catch{}el.remove();flash(ok?'Copied to clipboard.':'Clipboard unavailable. Select the text to copy it.')}}
 const originalLines=result.confirmed.map(x=>x.quote);
 const unresolvedMissing=result.missing.filter(item=>!String(missingEdits[item.label]||'').trim());
 const verifiedCount=result.confirmed.filter(x=>source.includes(x.quote)).length;
 const evidenceCoverage=result.confirmed.length?Math.round(verifiedCount/result.confirmed.length*100):0;
 const briefText=()=>brief.map((line,i)=>!line.trim()?'':briefOrigins[i]===line?line:line+' (added by you)').join('\n');
 const full=()=> 'DRAFT BRIEF — Human review required\n'+briefText()+'\n\nTo be confirmed\n'+result.missing.map(x=>x.label+': '+(missingEdits[x.label]||'To be confirmed.')+(missingEdits[x.label]?' (added by you)':'')).join('\n')+'\n\nDeliverables checklist\n'+checks.map(x=>(x.done?'[x] ':'[ ] ')+x.quote).join('\n')+'\n\nClient questions\n'+questions.join('\n');
 const idx=selected?(result.confirmed.some(x=>x.quote===selected)?confirmedQuotePosition(source,selected):source.indexOf(selected)):-1;
 const quote=(x,kind='confirmed')=> <button className={`chip chip-${kind}`} onClick={()=>kind==='unclear'?openFlag({quote:x,reason:result.unclear.find(item=>item.quote===x)?.reason},'unclear'):select(x)} title="Highlight in original request">“{x}” ↗</button>;
 return <><a className="skipLink" href="#main-content">Skip to workspace</a><header><div className="brand"><span className="logo">B<span>✓</span></span><div>BriefReady<small>PROJECT WORKSPACE</small></div></div><div className="headerRight"><span className="dot"/> Draft workspace </div></header>
 <main id="main-content" data-ready={sessionLoaded?'true':'false'}><section className="intro"><div className="eyebrow"><span className="line"/> CLIENT INTAKE</div><h1>From request to <em>ready brief.</em></h1><p>Paste a vague client request. Get a brief that separates what’s confirmed from what’s missing — before you quote.</p></section>
 <section className="inputCard" aria-busy={busy}><div className="cardHead"><div><div className="eyebrow">01 / INPUT</div><h2>Client request</h2></div><button className="ghost" disabled={busy} onClick={()=>{setInput(example);void analyse(example);flash('Example loaded.')}}>↺ Load example</button></div>
 <label className="sr" htmlFor="request">Client request text</label><textarea id="request" value={input} maxLength={10001} onChange={e=>setInput(e.target.value)} placeholder="Paste your client’s message here…"/>
 <p className="muted">{staticBuild?'Browser-only analysis; your request text is not sent anywhere.':externalConsent&&externalAvailable?'Your next analysis will send the request to Gemini. Email and phone masking applies when enabled.':externalAvailable?'Your request stays on the BriefReady server unless you opt in to Gemini below.':'Your request is processed on the BriefReady server. It is not sent to an external AI provider. '+(mask?'Email and phone masking is enabled.':'Email and phone masking is disabled.')} Draft changes stay in this browser tab session.</p>{externalAvailable&&<label className="providerConsent"><input type="checkbox" checked={externalConsent} onChange={e=>setExternalConsent(e.target.checked)}/> Send this request to Gemini for analysis</label>}<div className="inputActions"><div className="options">{!staticBuild&&<label><input type="checkbox" checked={mask} onChange={e=>setMask(e.target.checked)}/> Mask emails & phone numbers</label>}<button className="textBtn" disabled={busy} onClick={reality}>✧ Reality Check</button><VoiceInput disabled={busy} onInsert={insertTranscript}/></div><Button onClick={()=>void analyse()} disabled={busy}>{busy?'Analysing…':'Analyse Request'} <span>→</span></Button></div>{!input.trim()&&<p className="muted">Paste a client message to start, or load the example.</p>}{error&&<p role="alert">{error}</p>}{busy&&<p role="status">Analysing your request. This may take a moment.</p>}{realityNote&&<p className="realityNote" role="status">{realityNote}</p>}{privacyNote&&<p className="realityNote" role="status">{privacyNote} Original wording remains visible in the workspace.</p>}</section>
 <div className="sectionHead"><div><div className="eyebrow">02 / WORKSPACE</div><h2>Brief workspace</h2></div><div className="copyControls"><label className="copyFormat">Copy format<select aria-label="Copy format" value={copyFormat} onChange={e=>setCopyFormat(e.target.value)}><option value="plain">Plain text</option><option value="markdown">Markdown</option></select></label><button className="ghost" onClick={()=>copy(full(),'full')}>▣ Copy full brief</button></div></div>
 {input!==source&&<div className="banner" role="status">Request changed. Analyse it again to update the draft and evidence.</div>}{analysisWarning&&<div className="banner" role="alert">{analysisWarning}</div>}<div className="summaryHead"><div className="eyebrow">RISK REDUCTION SUMMARY</div><label className="demoToggle"><input type="checkbox" checked={demo} onChange={e=>setDemo(e.target.checked)}/> Demo Mode</label></div><p className="riskSummary" aria-live="polite" aria-atomic="true">{result.unclear.length} vague terms flagged · {unresolvedMissing.length} missing decisions surfaced · {result.confirmed.length} confirmed requirements extracted.</p><div className="stats"><div><i className="green"/><strong>{result.confirmed.length}</strong><span>Confirmed</span></div><div><i className="amber"/><strong>{result.unclear.length}</strong><span>Unclear</span></div><div><i className="red"/><strong>{result.missing.length}</strong><span>Missing decisions</span></div></div>
 {demo&&<section className="demoPanel" aria-label="Demo Mode annotations"><h3>Why these items were flagged</h3><p className="muted">Annotations explain the evidence and open decisions. Select a quoted item to highlight it in the original request.</p>
 <div className="annotationGrid">{demoAnnotations(result).map((item,i)=><div className={'annotation '+item.kind.toLowerCase()} key={item.kind+i}><small>{item.kind}</small>{item.kind==='Missing'?<strong>{item.quote}</strong>:<button className="textBtn" onClick={()=>item.kind==='Unclear'?openFlag(item,'unclear'):select(item.quote)}>“{item.quote}” ↗</button>}<p>{item.reason}</p></div>)}</div></section>}
 <div className="workspace"><aside className="source"><div className="eyebrow">SOURCE EVIDENCE</div><h3>Original request</h3><p className="muted">Select a quote to highlight its source.</p><span className="sr" role="status">{selected?'Highlighted in original request: '+selected:''}</span><div className="sourceText" role="region" aria-label="Original request text" tabIndex={0}>{idx<0?source:<>{source.slice(0,idx)}<mark id="source-highlight">{source.slice(idx,idx+selected.length)}</mark>{source.slice(idx+selected.length)}</>}</div><div className="evidence" title="Only tool-extracted confirmed items count. Lines added by you are excluded.">{result.confirmed.length?'✓ Evidence coverage: '+evidenceCoverage+'% ('+verifiedCount+'/'+result.confirmed.length+' confirmed quotes verified)':'No confirmed evidence yet'}</div><p className="muted">Only tool-extracted confirmed items count. Lines you add or change are marked “added by you” and excluded from evidence coverage.</p></aside>
 <section className="result"><nav role="tablist" aria-label="Workspace views" onKeyDown={navigateTabs}>{['Brief','Analysis','Questions'].map(t=><button key={t} id={'tab-'+t} role="tab" aria-selected={tab===t} aria-controls="workspace-panel" tabIndex={tab===t?0:-1} className={tab===t?'active':''} onClick={()=>setTab(t)}>{t}</button>)}</nav><div id="workspace-panel" role="tabpanel" aria-labelledby={'tab-'+tab}>
 {tab==='Brief'&&<><div className="banner">✧ Draft requiring human review. This brief reflects only what your client stated in the extracted lines. {unresolvedMissing.length+result.unclear.length} decisions still need their answer before you quote. User edits are marked separately.</div><div className="subHead"><h3>Draft brief</h3><button className="textBtn" onClick={()=>copy(briefText())}>Copy</button></div>
 <p className="muted">Edit each line below. New or changed lines are marked as added by you.</p>
 {brief.map((line,i)=><div className="editRow" key={i}><input aria-label={'Brief line '+(i+1)} value={line} onChange={e=>{setBrief(brief.map((v,j)=>j===i?e.target.value:v));setBriefOrigins(markEdited(briefOrigins,i))}}/>{briefOrigins[i]===line&&originalLines.includes(line)?<button className="textBtn" onClick={()=>select(line)} title="Highlight source" aria-label="Highlight source">↗</button>:<small>(added by you)</small>}<button className="textBtn" onClick={()=>{setBrief(brief.filter((_,j)=>j!==i));setBriefOrigins(briefOrigins.filter((_,j)=>j!==i))}} aria-label="Remove line">×</button></div>)}
 <button className="textBtn" onClick={()=>{setBrief([...brief,'']);setBriefOrigins([...briefOrigins,null])}}>+ Add line</button><div className="subHead"><h3>To be confirmed</h3><button className="textBtn" onClick={()=>copy(result.missing.map(x=>x.label+': '+(missingEdits[x.label]||'To be confirmed.')+(missingEdits[x.label]?' (added by you)':'')).join('\n'))}>Copy</button></div>
 <p className="muted">Record answers after checking with the client. Your answers remain separate from extracted evidence.</p>
 <div className="missingFields">{unresolvedMissing.map(x=><label key={x.label}><span>{x.label}</span><input value={missingEdits[x.label]||''} placeholder="To be confirmed." onChange={e=>setMissingEdits({...missingEdits,[x.label]:e.target.value})}/>{missingEdits[x.label]&&<small>(added by you)</small>}</label>)}</div>
 <div className="subHead"><h3>Deliverables checklist</h3><button className="textBtn" onClick={()=>copy(checks.map(x=>(x.done?'[x] ':'[ ] ')+x.quote).join('\n'))}>Copy</button></div>
 {checks.map((x,i)=><div className="checkRow" key={i}><input type="checkbox" aria-label={'Mark '+(x.quote||'checklist item')+' complete'} checked={x.done} onChange={e=>setChecks(checks.map((v,j)=>j===i?{...v,done:e.target.checked}:v))}/><input aria-label="Checklist item" value={x.quote} onChange={e=>setChecks(checks.map((v,j)=>j===i?{...v,quote:e.target.value}:v))}/></div>)}
 <button className="textBtn" onClick={()=>setChecks([...checks,{quote:'',done:false}])}>+ Add checklist item</button></>}
 {tab==='Analysis'&&<><div className="subHead"><h3>Evidence analysis</h3></div>{[['Confirmed',result.confirmed],['Unclear',result.unclear]].map(([label,items])=><div key={label}><div className="subHead"><h4>{label}</h4><button className="textBtn" onClick={()=>copy(items.map(x=>x.quote+(x.reason?' — '+x.reason:'')).join('\n'))}>Copy {label.toLowerCase()}</button></div>{items.map((x,i)=><div className="item" key={i}>{quote(x.quote,label.toLowerCase())}{x.reason&&<p>{x.reason}</p>}{label==='Unclear'&&<><details><summary>Why this matters</summary><p>{x.reason} Clarify this wording before making a commitment.</p></details><button className="textBtn" onClick={()=>openFlag(x,'unclear')}>Explain this</button></>}</div>)}</div>)}<div className="subHead"><h4>Missing decisions</h4><button className="textBtn" onClick={()=>copy(unresolvedMissing.map(x=>x.label+': '+x.question).join('\n'))}>Copy missing</button></div>{unresolvedMissing.map(x=><details className="missingItem" key={x.label}><summary>{x.label}</summary><p>{explainMissing(x)}</p><p>{x.question}</p><button className="textBtn" onClick={()=>openFlag({quote:x.label,question:x.question},'missing')}>Explain this</button></details>)}{focusFlag&&<BriefAssistant key={focusFlag.kind+focusFlag.quote} flag={focusFlag} browserOnly={staticBuild}
 canHighlight={focusFlag.kind!=='missing'&&source.includes(focusFlag.quote)}
 onHighlight={()=>select(focusFlag.quote)} onAddQuestion={addAssistantQuestion} onClose={()=>setFocusFlag(null)}/>}<button className="textBtn" onClick={()=>copy(JSON.stringify(result,null,2),'json')}>Copy analysis</button></>}
 {tab==='Questions'&&<><div className="subHead"><h3>Client questions</h3><button className="textBtn" onClick={()=>copy(questions.join('\n'))}>Copy</button></div><p className="muted">Questions are ordered by impact. Edit before sharing.</p><label>Priority <select value={priority} onChange={e=>setPriority(e.target.value)}><option>All</option><option>High</option><option>Later</option></select></label>{questions.map((q,i)=>(priority==='All'||(priority==='High'?i<3:i>=3))&&<div className="editRow" key={i}><small>{i<3?'High':'Later'}</small><input aria-label="Client question" value={q} onChange={e=>setQuestions(questions.map((v,j)=>i===j?e.target.value:v))}/></div>)}<button className="textBtn" onClick={()=>setQuestions([...questions,''])}>+ Add question</button></>}

 </div></section></div><Round3Tools source={source} result={result} brief={brief} checks={checks} questions={questions} missingEdits={missingEdits} flash={flash} onApplyAnswers={answers=>{const lines=answers.map(item=>item.role+' — '+item.question+' Answer: '+item.answer+' (stakeholder-confirmed; human reviewed)');setBrief(current=>[...current,...lines]);setBriefOrigins(current=>[...current,...lines.map(()=>null)]);setMissingEdits(current=>{const updated={...current};for(const item of answers){const match=(result.missing||[]).find(entry=>entry.question===item.question||item.question.toLowerCase().includes(String(entry.label||'').toLowerCase()));if(match)updated[match.label]=item.answer;}return updated;});}}/><footer>BriefReady · Evidence-backed drafts · AI may miss context. Verify before sending.</footer></main>{notice&&<div className="toast" role="status">{notice}</div>}</>
}

