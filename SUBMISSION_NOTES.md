# Round 2 submission notes — team review required

**Not part of the BriefReady application.** These are draft answers for the external Round 2 form. The team leader must verify every bracketed or status-dependent detail and have all three members review before submission.

## 1. Working project links

- Primary: https://briefready-one-nu.vercel.app/ — opened in the current browser. The prefilled sample was analyzed and showed 100% evidence coverage (3/3 confirmed quotes).
- Backup: https://adlinjoel888-creator.github.io/BriefReady/ — opened in the current browser; this is the browser-only deterministic build and does not send request text to a server.

Private/incognito access, a second device, and the complete judge script have not been verified for this final deployment. Check those before claiming them in the submission.

## 2. Source-code repository

https://github.com/adlinjoel888-creator/BriefReady

The repository is public and includes an MIT licence. Confirm the final branch/commit is merged into the submitted default branch before copying this link into the form.

## 3. List of completed features — draft, verify against final deployment

- Core request-analysis workspace with an example request and editable input.
- Three-stage evidence-oriented approach: rule-based vague-language scan, local language-model classification of eligible explicit clauses, and exact-source quote verification.
- Confirmed, Unclear and Missing decision categories.
- Side-by-side original-request and editable draft-brief workspace.
- Clickable quote chips that highlight the exact phrase in the source request.
- Editable draft lines, deliverables checklist and prioritised client questions, with copy actions.
- Reality Check cleanup for greeting/signature clutter and messy line-based input.
- Email and phone-number masking before local model classification, enabled by default, with a visible masking notice.
- Deterministic rule-based fallback when local model processing fails or times out.
- Input validation for empty and over-10,000-character requests.
- Voice input using the browser Web Speech API where supported, with a visible unsupported-browser message.
- Assistant explanations, suggested wording, question actions and Coach Me guidance.
- Evidence-coverage display that counts only tool-extracted confirmed quotes found in the original source; user-added or changed brief lines are excluded.
- In-app Round 3 roadmap.

**Validation caveat:** Feature presence in source code is not the same as a passed deployed test. Run the official examples, the additional messy email, copy checks, mobile checks and browser checks against the final primary and backup URLs before claiming they passed.

## 4. Technology and implementation details

BriefReady uses Next.js 14 App Router, React 18, Tailwind CSS and shadcn-style UI components. A Next.js API route handles analysis. The analysis engine first scans vague terms and candidate requirements using deterministic rules. A small open-weight SmolLM2-135M-Instruct ONNX model, run locally on the server through Hugging Face Transformers, classifies eligible explicit source clauses. The application then verifies every displayed Confirmed and Unclear quote against the original request before showing it. If local model processing fails or times out, the deterministic rule-based engine returns a usable fallback. No Gemini or GPT API is currently used, and no paid external AI API key is required by the current implementation. The model files are downloaded during build and are subject to their own licence. Client request text is processed by the BriefReady server and is not sent to an external AI provider in the current implementation.

## 5. Explanation of changes made to the original plan

The Round 1 plan proposed a React + Vite frontend with a separate Node/Express backend and a Gemini 2.0 Flash integration. The Round 2 implementation moved to a unified Next.js 14 App Router application with a Next.js API route to reduce frontend/backend integration overhead during the build window. The AI implementation also changed: rather than relying on a hosted Gemini/GPT API, the current build uses a small local SmolLM2-135M-Instruct ONNX model with a deterministic rule-based fallback. This avoids sending client requests to an external AI provider and avoids a paid API dependency, but the local model is smaller and its classifications still require human review.

The original three-stage pipeline's evidence principle remains: rule-based scan, structured candidate classification, then quote verification against the original request. The three improvements named in Round 1 are delivered in Round 2. The Round 3 commitments below are the next tier of value.

## 6. Three major improvements for Round 3

1. **Multi-Stakeholder Clarification Wizard** — role-specific questions for parties implied by the request (client, designer, developer and content owner), with a shareable questionnaire that tracks answers and updates the brief.
2. **Scope Comparison & Change Detection** — compare a revised request with the original, highlight changes, identify new ambiguities or contradictions, and flag scope creep.
3. **Client-Ready Brief Export** — professional PDF/HTML export with formal proposal, quick summary and detailed specification templates, next steps and client approval checkboxes.

These are planned functional additions, not cosmetic changes. They are roadmap commitments and must not be described as already built.

## Team review before submission

- Team member 1: [name] — reviewed: [yes/no]
- Team member 2: [name] — reviewed: [yes/no]
- Team member 3: [name] — reviewed: [yes/no]
- Actual real inquiries collected: [enter verified count; do not substitute the Round 1 target]
- Actual external freelance testers: [enter verified count; do not substitute the Round 1 target]
- Actual team user-testing sessions: [record only sessions that happened]
- Actual mobile test result at 375px: [record final deployment result]
- Chrome / Firefox / Safari clipboard test results: [record each separately]
- Voice test in Chrome and unsupported-browser checks in Firefox/Safari: [record actual results]
- Primary and backup incognito checks: [record date, device/browser and result]
- AI/tool disclosure: Codex assisted with implementation, testing and deployment. Add any other tools used by the team and disclose any reused templates or assets accurately.
- Team contributions: [list each member's specific work and link it to verifiable commits/features; do not infer contributions from GitHub authorship alone]
