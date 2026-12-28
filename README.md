# BriefReady

BriefReady turns a client request into an editable, evidence-backed draft brief. Analyse a request, review verified quotes and missing decisions, edit the brief and questions, and check every quote against its original source.

## Live links

- Primary: https://briefready-one-nu.vercel.app/
- Backup: https://adlinjoel888-creator.github.io/BriefReady/
- GitHub: https://github.com/adlinjoel888-creator/BriefReady

The primary Next.js site uses the free open-weight SmolLM2 model locally on the server, with deterministic rule-based analysis as a fallback. The GitHub Pages backup runs the deterministic browser-only engine. Neither requires OPENAI_API_KEY or a paid GPT/Gemini service. The backup keeps request text in the browser and does not send it to a server.

## Round 2 and Round 3

The Round 2 implementation delivers the three improvements listed in Round 1. The Round 3 roadmap is: (1) a multi-stakeholder clarification wizard with role-specific questions, shareable questionnaires, tracked answers, and brief updates from confirmed responses; (2) scope comparison that highlights additions/removals, flags contradictions and new ambiguity, and keeps history; and (3) formal, summary, or detailed exports with next steps, client approval checks, and a control for internal notes. These are planned later-round features, not part of this release.

## Privacy and model

Primary request text is processed by the BriefReady server and not sent to an external AI provider or stored in a database. Email and phone numbers are masked before model classification when masking is enabled. Other personal information can remain. Request text, results, and edits use this tab's sessionStorage. Avoid submitting sensitive data. All generated content requires human review.

## Verification

npm test passed 43 automated tests locally and npm run build completed successfully. Automated tests cover evidence extraction and verification, PII masking, fallback behaviour, input validation, and API error handling. No real client inquiries or external tester observations are claimed. Manual review of the final live deployments is still required; prior browser checks do not establish a full current browser/device pass.

## Disclosures

Codex assisted with implementation and testing. Team members should record only their actual contributions. SmolLM2-135M-Instruct is distributed under Apache 2.0; see the model license and source links in this repository. The application source is MIT licensed.
