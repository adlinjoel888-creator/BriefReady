import {explainFlag} from './engine.mjs';
import {explainMissing} from './demo-workflow.mjs';

// SpeechRecognition sends the complete results list on each event.
export function speechTranscript(results) {
  return Array.from(results || [], result => result?.[0]?.transcript || '')
    .map(part => part.trim()).filter(Boolean).join(' ');
}

export function appendTranscript(request, transcript) {
  return [String(request || '').trimEnd(), String(transcript || '').trim()]
    .filter(Boolean).join(' ');
}

export function assistantContent(flag) {
  const quote = String(flag?.quote || '');
  const key = quote.toLowerCase();
  if (flag?.kind === 'missing') {
    const question = flag.question || 'What should be agreed for this decision?';
    return {
      reason: explainMissing({label:quote, question}),
      question,
      wording: quote + ': To be confirmed with the client.'
    };
  }
  const base = explainFlag(quote, flag?.reason);
  const suggestions = {
    modern: ['Which examples or brand references show the visual style you want?', 'Visual style and references: to be confirmed.'],
    clean: ['Which layouts or visual references should we follow?', 'Layout and visual references: to be confirmed.'],
    quickly: ['What date or delivery window do you need?', 'Delivery date: to be confirmed.'],
    asap: ['What is the latest acceptable delivery date?', 'Delivery deadline: to be confirmed.'],
    fast: ['What response time or performance target should we meet?', 'Performance target: to be confirmed.'],
    nice: ['Can you share examples of the outcome you want?', 'Desired outcome and examples: to be confirmed.'],
    simple: ['Which steps and features are essential?', 'Essential features and user steps: to be confirmed.']
  };
  return {...base, question:suggestions[key]?.[0] || base.question, wording:suggestions[key]?.[1] || base.wording};
}

export function coachingSteps(flag, content=assistantContent(flag)) {
  return [
    {title:'Review the flag', text:content.reason},
    {title:'Ask the client', text:content.question},
    {title:'Update the draft', text:content.wording + ' Add the client’s answer after reviewing it.'}
  ];
}

export function validAssistantFlag(flag) {
  return Boolean(flag && ['unclear','missing'].includes(flag.kind) &&
    typeof flag.quote === 'string' && flag.quote.trim().length > 0 && flag.quote.length <= 240 &&
    (flag.question === undefined || (typeof flag.question === 'string' && flag.question.length <= 300)) &&
    (flag.reason === undefined || (typeof flag.reason === 'string' && flag.reason.length <= 500)));
}

export function questionOptions(flag) {
  const base = assistantContent(flag);
  const alternatives = {
    modern:'Can you share a reference for the visual style you want?',
    clean:'Which layout examples should the design follow?',
    quickly:'What is the latest acceptable delivery date?',
    asap:'What delivery date should we plan around?',
    fast:'How should we measure the expected response time?',
    nice:'Which examples best match the outcome you want?'
  };
  const alternative = flag.kind === 'missing'
    ? 'What can you confirm about ' + flag.quote.toLowerCase() + ' before we estimate the work?'
    : alternatives[flag.quote.toLowerCase()] || 'What specific result would satisfy “' + flag.quote + '”?';
  return [base.question, alternative];
}
