# BriefReady

BriefReady turns client requests into editable, evidence-backed draft briefs. It separates confirmed wording, unclear phrases and missing decisions, then creates a checklist and prioritized client questions.

## Live links

- Primary: https://briefready-one-nu.vercel.app/
- Backup: https://adlinjoel888-creator.github.io/BriefReady/
- Source: https://github.com/adlinjoel888-creator/BriefReady

The primary runs a free open-weight SmolLM2 model locally on the server, with deterministic rule-based fallback. The GitHub Pages backup runs deterministic analysis in the browser and sends no request text to a server. Neither uses OPENAI_API_KEY or a paid GPT/Gemini API.

## Round 2 and Round 3

Round 2 delivers the three improvements named in Round 1. Round 3 roadmap commitments are: (1) a role-specific, shareable multi-stakeholder clarification wizard that tracks answers and updates briefs; (2) request-version comparison that highlights additions and removals, flags ambiguity and contradictions, and records history; and (3) formal, summary and detailed client-ready exports with next steps, approval checks and internal-note controls. These are planned later-round features, not built features.

## Privacy and model

The primary sends requests to the BriefReady server for local processing. Request text is not sent to an external AI provider, stored in a database or written to application logs. Email and phone masking is enabled by default before model classification. Other personal information may remain. Request text, results and edits are kept in this browser tab's sessionStorage. All output requires human review.

## Section 11: Example test cases

The automated tests cover the four prompt examples: vague request, detailed website request, WhatsApp-style message and email with a signature. They also cover messy bullets, a synthetic email, quote verification, model failure and retry, fallback output, masking, invalid JSON, empty and oversized input, Demo Mode annotations and missing-decision reasons.

The deployment checker in scripts/check-deployment.mjs runs six synthetic examples against the primary API, verifies every returned confirmed or unclear quote appears in its input, and checks invalid input. The browser-only backup has no API route; check it through the page UI instead.

CI baseline: GitHub Actions run #15 for code commit 7939c2d passed all 54 tests (0 failed), built the browser-only site and deployed GitHub Pages. The run did not perform a real team session or a mobile/cross-browser matrix.

A Codex browser smoke check on 2026-12-28 ran the vague TC1 sample on both live sites. Both separated website as confirmed from modern and quickly as unclear, showed 100% evidence coverage, and allowed source highlighting. On the primary, an added brief line was visibly marked as added by you while the evidence count remained based on extracted source quotes. These are technical smoke checks, not team user testing.

## Section 12: Build priority record

| Priority | Status | Evidence |
| --- | --- | --- |
| 1. Core loop on messy input | Implemented | Request, analysis, editable brief, checklist, questions and copy controls are present. |
| 2. Reliability | Implemented | Rule fallback, quote verification, input validation, request timeout and one retry are covered by tests. |
| 3. Demo proofing | Implemented | Prefilled example, Load Example, risk summary, source evidence and user-added-line handling are present. |
| 4. Roadmap and user-testing evidence | Roadmap implemented; team testing in progress | The three roadmap commitments are visible in the app. Human testing results are not claimed until the team records them. |
| 5. Voice and assistant | Implemented; browser checks pending | Voice input and graceful unsupported-browser messaging, explanations and Coach Me are present. |
| 6. Cross-browser and 375px mobile pass | Not yet verified | Do not claim Chrome/Firefox/Safari clipboard, voice-degradation or current mobile results until those checks are run. |
| 7. Backup deployment | Live | GitHub Pages is browser-only and deterministic; it is a functional fallback but does not run the primary's server-side model. |
| 8. Submission text blocks | Drafted; team review pending | SUBMISSION_NOTES.md contains six draft blocks that need real team details and review. |

## User-testing honesty

The team is still completing Section 10 user testing. No team-member observations, external tester counts or real client inquiry counts are asserted here. Automated tests and Codex smoke checks do not replace the three real team sessions required by the prompt. Record actual results after those sessions.

## Disclosures

Codex assisted with implementation, testing and deployment. Team members should record only their actual contributions. SmolLM2-135M-Instruct is distributed under Apache 2.0; the application source is MIT licensed. See MODEL-LICENSE.txt for model details.
