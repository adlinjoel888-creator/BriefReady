# BriefReady

BriefReady turns a client request into an editable, evidence-backed draft brief. Analyse a request, review verified quotes and missing decisions, edit the brief and questions, and check every quote against its original source.

## Live links

- Primary: https://briefready-one-nu.vercel.app/
- Backup: https://adlinjoel888-creator.github.io/BriefReady/
- GitHub: https://github.com/adlinjoel888-creator/BriefReady

The Next.js site defaults to the open-weight SmolLM2 model on the server, with deterministic rules as a fallback. An optional Gemini integration requests structured JSON and is available only when the operator configures it and the user opts in for the request. The GitHub Pages backup runs the deterministic browser-only engine and does not send request text to a server.

## Run locally

Use Node.js 20 or newer. Run `npm ci`, then `npm run dev` and open the local URL printed by Next.js. The first server build downloads the checksum-pinned local model. Run `npm test` for unit tests and `npm run build` for a production build.

To enable Gemini, set `BRIEFREADY_AI_PROVIDER=gemini` and `GEMINI_API_KEY` in the server environment. The default model is `gemini-2.0-flash`. Set `GEMINI_MODEL` to an available compatible model if needed. The interface asks for consent before sending a request to Gemini. Email and phone masking is enabled by default. Provider failures and malformed responses trigger one retry followed by the rule-based fallback.

## Browser and accessibility checks

Run `npx playwright install chromium firefox webkit`, then `npm run test:browser`. The suite covers Chromium, Firefox, WebKit and a 375px mobile viewport. It checks clipboard copy and paste, quote highlighting, edited-line evidence, keyboard navigation, unsupported voice messaging and automated WCAG 2.1 A/AA rules. Browser speech recognition and microphone permissions also need a real-device check. Automated accessibility checks do not establish full WCAG conformance.

On Windows, Firefox is omitted by default because its Playwright profile may fail to open in restricted environments. The Linux GitHub Actions job runs all three engines. Set `BRIEFREADY_RUN_FIREFOX=1` to opt in locally on Windows. Clipboard writing is checked in all engines, and OS paste is checked in Chromium. WebKit and Firefox still need a manual OS paste check.

To run the same checks against a deployment, set `BRIEFREADY_TEST_URL` to its base URL. The workspace tests mock analysis responses to isolate interface behavior. Verify the deployed API separately.

## Round 2 and Round 3

The Round 2 implementation delivers the three improvements listed in Round 1. The Round 3 roadmap is: (1) a multi-stakeholder clarification wizard with role-specific questions, shareable questionnaires, tracked answers, and brief updates from confirmed responses; (2) scope comparison that highlights additions/removals, flags contradictions and new ambiguity, and keeps history; and (3) formal, summary, or detailed exports with next steps, client approval checks, and a control for internal notes. These are planned later-round features, not part of this release.

## Privacy and model

Primary request text is processed by the BriefReady server. It is sent to Gemini only after the user opts in when that provider is configured. Email and phone numbers are masked before model processing when masking is enabled. Other personal information can remain. Request text, results, and edits use this tab's sessionStorage. Avoid submitting sensitive data. All generated content requires human review.

## Verification

Run the commands above to reproduce the current checks. Unit tests cover evidence extraction and verification, PII masking, structured provider responses, retry and fallback behaviour, input validation and API error handling. No real client inquiries or external tester observations are claimed. See the browser test suite for the exact automated checks. Manual screen-reader, microphone and deployment checks remain necessary.

## Disclosures

Codex assisted with implementation and testing. Team members should record only their actual contributions. SmolLM2-135M-Instruct is distributed under Apache 2.0; see the model license and source links in this repository. The application source is MIT licensed.
