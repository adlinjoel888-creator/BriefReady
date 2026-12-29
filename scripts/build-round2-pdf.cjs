const fs = require('node:fs');
const path = require('node:path');
const PDFDocument = require('pdfkit');

const output = path.join(process.cwd(), 'BriefReady-Round-2.pdf');
const doc = new PDFDocument({ size: 'A4', margin: 50, bufferPages: true });
doc.pipe(fs.createWriteStream(output));

const pageWidth = doc.page.width;
const pageHeight = doc.page.height;
const green = '#174d38';
const ink = '#25352d';
const muted = '#53665b';
const pale = '#edf4e9';

function pageHeader(number, label) {
  doc.rect(0, 0, pageWidth, 9).fill(green);
  doc.font('Helvetica-Bold').fontSize(10).fillColor(green).text('BRIEFREADY  /  CODEWARRIORS INDIA 2026', 50, 28);
  doc.font('Helvetica').fontSize(9).fillColor(muted).text('ROUND 2  /  PROJECT BRIEF', 50, 44);
  doc.moveTo(50, 64).lineTo(pageWidth - 50, 64).strokeColor('#d8e2d7').stroke();
  doc.font('Helvetica').fontSize(8).fillColor(muted).text('BriefReady  /  ' + label, 50, pageHeight - 36, { lineBreak: false });
  doc.text(String(number), pageWidth - 70, pageHeight - 36, { lineBreak: false });
  doc.x = 50;
  doc.y = 86;
}
function title(text) {
  doc.font('Helvetica-Bold').fontSize(25).fillColor(ink).text(text, { width: pageWidth - 100 });
  doc.moveDown(0.45);
}
function heading(text) {
  doc.moveDown(0.35);
  doc.font('Helvetica-Bold').fontSize(14).fillColor(green).text(text, { width: pageWidth - 100 });
  doc.moveDown(0.2);
}
function para(text, size = 10.5) {
  doc.font('Helvetica').fontSize(size).fillColor(ink).text(text, { width: pageWidth - 100, lineGap: 2 });
  doc.moveDown(0.32);
}
function link(label, url) {
  doc.font('Helvetica-Bold').fontSize(9.5).fillColor(green).text(label, { link: url, underline: true });
  doc.font('Helvetica').fontSize(9).fillColor(ink).text(url, { link: url, width: pageWidth - 100 });
  doc.moveDown(0.22);
}
function row(label, status, detail) {
  doc.font('Helvetica-Bold').fontSize(9.2).fillColor(green).text(label, { continued: true });
  doc.font('Helvetica-Bold').fillColor(ink).text('  |  ' + status);
  doc.font('Helvetica').fontSize(9).fillColor(ink).text(detail, { width: pageWidth - 100, lineGap: 1.5 });
  doc.moveDown(0.22);
}

pageHeader(1, 'Overview');
title('Evidence-backed client briefs');
para('BriefReady turns vague client requests into editable draft briefs that separate confirmed details, unclear wording and missing decisions. It helps freelancers and small project teams surface scope questions before they quote.');
heading('Problem and value');
para('A request such as "Build a modern website quickly" leaves page count, features, content ownership and timing open. Guessing can create mismatched expectations. BriefReady links extracted wording to the original message and highlights questions that need a human answer.');
heading('Core workflow');
const flowY = doc.y + 2;
doc.roundedRect(50, flowY, pageWidth - 100, 62, 9).fill(pale);
doc.font('Helvetica-Bold').fontSize(10).fillColor(green).text('1  Paste request     2  Analyse     3  Verify quotes     4  Review and copy', 62, flowY + 13, { width: pageWidth - 124 });
doc.font('Helvetica').fontSize(9).fillColor(ink).text('Review Confirmed, Unclear and Missing items, edit the draft, then check the source before sharing.', 62, flowY + 34, { width: pageWidth - 124 });
doc.y = flowY + 74;
heading('Project links');
link('Primary website', 'https://briefready-one-nu.vercel.app/');
link('Backup website', 'https://adlinjoel888-creator.github.io/BriefReady/');
link('Public source repository', 'https://github.com/adlinjoel888-creator/BriefReady');
heading('Responsible use');
para('All generated content is a draft requiring human review. Quote matching proves that words came from the source; it does not guarantee correct interpretation. Avoid pasting sensitive information.');

doc.addPage();
pageHeader(2, 'Implementation');
title('Implementation and scope');
heading('Three-stage evidence pipeline');
para('1. Deterministic rules scan vague terms and identify candidate requirements. 2. The server uses the open-weight SmolLM2-135M-Instruct model for structured classification when available, while rules generate missing decisions and questions. 3. Quote verification removes Confirmed or Unclear items whose quoted words do not appear exactly in the original request. A deterministic rule-based fallback remains available if local model processing fails.');
heading('Completed capabilities');
para('The Round 2 app includes an editable brief, deliverables checklist and prioritized questions; source quote highlighting; evidence coverage that excludes user-added lines; Reality Check cleanup; email and phone masking before model processing; browser-dependent voice input with a visible unsupported message; assistant explanations and coaching; and documented Round 3 commitments in the repository.');
heading('Technology and model disclosure');
para('BriefReady uses Next.js 14 App Router, React, Tailwind CSS and shadcn-style UI components. A Next.js API route runs the model server-side. The submitted checks used the free local SmolLM2 model and deterministic rule-based fallback instead of paid GPT or Gemini. The Primary deployment defaults to local processing. The optional Gemini integration is disabled in the current live configuration; it is never used by the Backup, which runs deterministic analysis in the browser. No AI API key is required for the local or Backup workflows.');
para('Email addresses and phone numbers are masked before local model processing when masking is enabled. Other personal information may remain. The app does not store requests in a database; browser draft state uses sessionStorage. Hosting and model runtime limits depend on the deployment platform.');
heading('What Changed From the Round 1 Plan');
para('The planned React + Vite frontend and Node/Express backend were consolidated into Next.js 14 to reduce integration overhead during the build window. The planned three-stage analysis remains the design. Click-to-highlight evidence, PII masking and question-priority filtering are present in Round 2.');
para('The three improvements named in Round 1 are delivered in Round 2. The Round 3 commitments below are the next tier of value.');
heading('Section 15(6): Three improvements');
para('Multi-Stakeholder Clarification Wizard: role-specific questions, shareable questionnaires and tracked answers. Scope Comparison & Change Detection: request-version diffs, new ambiguity and contradiction flags, and change history. Client-Ready Brief Export: formal, summary and detailed export templates with next steps and approval checks. These are planned functional additions, not Round 2 features.');

doc.addPage();
pageHeader(3, 'Validation');
title('Example cases and reliability');
para('On 2026-12-29, the live Primary API returned local-llm results for all six checked synthetic inputs. Every Confirmed and Unclear quote appeared verbatim in its input. Empty, whitespace-only and over-10,000-character requests returned HTTP 400.', 10);
heading('Section 11 test results');
row('TC1: Vague website request', '1 / 2 / 8', 'Confirmed / Unclear / Missing; quote evidence passed.');
row('TC2: Detailed marketing site', '6 / 0 / 6', 'Confirmed / Unclear / Missing; quote evidence passed.');
row('TC3: Messy WhatsApp request', '2 / 7 / 7', 'Confirmed / Unclear / Missing; quote evidence passed.');
row('TC4: E-commerce email + signature', '1 / 0 / 8', 'Confirmed / Unclear / Missing; quote evidence passed.');
row('Synthetic bullet request', '4 / 1 / 7', 'Confirmed / Unclear / Missing; quote evidence passed.');
row('Synthetic email request', '2 / 0 / 6', 'Confirmed / Unclear / Missing; quote evidence passed.');
para('The email examples are synthetic. No private client email or real inquiry was used. The email-signature case passed Reality Check and the Primary showed its email-masking notice when the uncleaned request was analysed. On the Backup, request text remains in the browser and is not sent to a server.');
heading('Section 12 reliability and deployment record');
para('The Node suite passed 76 tests on 2026-12-29, covering quote verification, cleanup, masking, validation, model failures, retry/fallback, assistant guidance and input edge cases. The new judge-flow test passed in local Chromium and against both live URLs. It covers prefilled use, source highlights, evidence, editing, copy, risk summary, Reality Check, 375px fit and visible unsupported-voice behavior.');
para('The Primary and Backup opened in isolated browser automation contexts without sign-in. Browser automation does not prove an actual Safari-device or microphone run. No completed human team sessions have been documented.');

doc.addPage();
pageHeader(4, 'Submission readiness');
title('Judge flow and submission checklist');
heading('Section 13: 60-second judge script');
row('1-2. Open and analyse', 'Automated pass', 'Fresh browser context; prefilled example, no login wall and Analyse Request control.');
row('3-6. Evidence, edit and copy', 'Automated pass', 'Quote highlights source; evidence stays at 100% after an added line; copy works; the user edit remains after changing workspace tabs.');
row('7. Risk summary', 'Automated pass', 'The risk summary remains visible in the client workspace. Round 3 commitments are documented in the README.');
row('8. Reality Check and privacy', 'Automated pass', 'Synthetic signature cleanup and source retention checked. Primary displays a masking notice; Backup makes no analysis API request.');
row('9. Mobile viewport', 'Automated pass', 'The judge test checks 375px width and no horizontal overflow.');
row('10. Browser voice/copy behavior', 'Automated pass with scope', 'Unsupported voice messaging and clipboard action are checked; direct Safari and real microphone checks remain device tasks.');
heading('Section 14: Submission checklist status');
row('Live URLs, public repo, README and licence', 'Complete', 'Current Primary, Backup and source repository are listed in this document and README.');
row('Automated evidence and judge path', 'Complete', 'Section 11 API cases and the Section 13 browser path have recorded passing checks.');
row('Project PDF and model disclosure', 'Complete', 'This PDF states the actual local model, rule fallback, exact Round 1-to-Round 2/3 note and limitations.');
row('Team testing and real inquiry counts', 'Team action', 'The team is still completing human sessions. Do not enter invented observations or counts.');
row('Member contributions and six form-block review', 'Team action', 'Members must verify their actual work and review the drafted form blocks before submission.');
row('Direct Safari and microphone checks', 'Device action', 'WebKit automation and simulated unsupported-browser checks do not replace those checks.');
row('Final form submission', 'Team leader action', 'The team leader must use the official submission form and submit once for the team.');
heading('Disclosure');
para('Codex assisted with implementation, testing and deployment. Team members must record their own actual contributions. The application source is MIT licensed. SmolLM2-135M-Instruct is distributed under Apache 2.0; see the repository model licence.');

doc.addPage();
pageHeader(5, 'Section 10 evidence');
title('User testing evidence');
heading('Automated live checks');
para('On 2026-12-29, Chromium automation passed on Primary and Backup at desktop and 375px emulated mobile widths. A synthetic request was analysed, the source quote was highlighted, an added line was labelled, the brief was copied and pasted, and the layout fit the viewport. These are automated checks, not human sessions.');
heading('User-reported observations');
para('The user reported that the site opened on a phone and voice input worked. Device, browser, session duration and detailed observations were not recorded. These reports do not establish a completed 10-minute session.');
heading('Team sessions');
row('Member 1', 'Not recorded', 'Device, task, observation and fix pending.');
row('Member 2', 'Not recorded', 'Device, task, observation and fix pending.');
row('Member 3', 'Not recorded', 'Device, task, observation and fix pending.');
heading('Inquiry and tester counts');
para('Real client inquiries collected: count not provided. External freelance testers: count not provided. Enter actual counts, including zero if verified. The Round 1 targets were 15-20 inquiries and 5-8 freelancers.');
heading('Next steps for the team');
para('Each member should test the live app for about 10 minutes on a device or browser they do not usually develop with. Include a phone or 375px view. Record the task, observation and fix in the README. Do not invent feedback.');

doc.end();
doc.on('end', () => console.log('Wrote ' + output));
