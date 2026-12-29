import {cleanRequest, explainFlag, verifyItems, isExplicitQuote} from './engine.mjs';

const missingReasons = {
  'Deliverables': 'The team cannot estimate the work until the expected outputs are named.',
  'Page count and pages': 'Page names and scope affect design and content effort.',
  'Features': 'Feature choices determine the work and acceptance criteria.',
  'Deadline': 'A date or duration is needed to make a delivery commitment.',
  'Budget': 'An approved amount or range helps the team plan the scope.',
  'Content ownership': 'Someone needs to supply and approve the content.',
  'Responsibilities': 'The team needs to know who reviews and approves decisions.',
  'Definition of done': 'Acceptance criteria establish when the work is complete.',
  'Hosting': 'Hosting ownership affects deployment and ongoing costs.',
  'Email service': 'The contact form needs a destination and delivery service.',
  'Spam protection': 'The team needs to agree how unwanted submissions will be handled.'
};

export function prepareRealityCheck(original) {
  const text = cleanRequest(original);
  return {text, original, removed: text !== String(original).trim()};
}

export function verifyAnalysis(result, original) {
  return {
    ...result,
    confirmed: verifyItems(result.confirmed, original).filter(item=>isExplicitQuote(item.quote,original)),
    unclear: verifyItems(result.unclear, original)
  };
}

export function explainMissing(item) {
  return missingReasons[item.label] || item.question;
}

export function demoAnnotations(result) {
  return [
    ...result.confirmed.map(item => ({
      kind: 'Confirmed', quote: item.quote,
      reason: 'This wording appears in the original request. Review its context before committing.'
    })),
    ...result.unclear.map(item => ({
      kind: 'Unclear', quote: item.quote,
      reason: explainFlag(item.quote, item.reason).reason
    })),
    ...result.missing.map(item => ({
      kind: 'Missing', quote: item.label,
      reason: explainMissing(item)
    }))
  ];
}
