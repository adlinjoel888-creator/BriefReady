# BriefReady

BriefReady turns a client request into an editable, evidence-backed draft brief. Analyse a request, review verified quotes and missing decisions, edit the brief and questions, and check every quote against its original source.

## Live links

- Primary: https://briefready-one-nu.vercel.app/
- Backup: https://adlinjoel888-creator.github.io/BriefReady/
- GitHub: https://github.com/adlinjoel888-creator/BriefReady

The Next.js site defaults to the open-weight SmolLM2 model on the server, with deterministic rules as a fallback. An optional Gemini integration is available only when the operator configures it and the user explicitly opts in for a request. The current live primary reports that this provider is unavailable; the checks below used the local model. The GitHub Pages backup runs the deterministic browser-only engine and does not send request text to a server.

## Run locally

Use Node.js 20 or newer. Run `npm ci`, then `npm run dev` and open the local URL printed by Next.js. The first server build downloads the checksum-pinned local model. Run `npm test` for unit tests and `npm run build` for a production build.

To enable the optional Gemini integration, set `BRIEFREADY_AI_PROVIDER=gemini` and `GEMINI_API_KEY` in the server environment. The interface asks for consent before sending a request to Gemini. Email and phone masking is enabled by default. Provider failures and malformed responses trigger one retry followed by the rule-based fallback.

## Browser and accessibility checks

Run `npx playwright install chromium firefox webkit`, then `npm run test:browser`. The suite covers Chromium, Firefox, WebKit and a 375px mobile viewport. It checks clipboard copy and paste, quote highlighting, edited-line evidence, keyboard navigation, unsupported voice messaging and automated WCAG 2.1 A/AA rules. The user reports that voice input works. The device and browser were not recorded, so this does not establish support on every device. Automated accessibility checks do not establish full WCAG conformance.

On Windows, Firefox is omitted by default because its Playwright profile may fail to open in restricted environments. GitHub Actions runs the cross-browser suite on Linux and has a headed desktop clipboard job using Xvfb. Headless checks verify clipboard writing in all three engines. Set `BRIEFREADY_RUN_FIREFOX=1` to opt in locally on Windows.

To run workspace checks against a deployment, set `BRIEFREADY_TEST_URL` to its base URL. Workspace tests mock analysis responses to isolate interface behavior; the Section 11 deployment checks below exercise the real primary API and browser-only backup.

## Round 3: Three functional improvements

The three Round 3 commitments below are implemented in the application workspace and covered by unit tests plus a dedicated end-to-end browser test.

1. **Multi-Stakeholder Clarification Wizard:** role-specific question sets for client/decision maker, designer, developer/technical owner, and content owner. Create a separate shareable link per role; the original request is not embedded in the link. Stakeholders submit answers through the link. The project owner imports the response link, reviews each answer, accepts or rejects it, and adds accepted answers to the editable brief as stakeholder-confirmed user content. Answers are stored in this browser tab's sessionStorage.
2. **Scope Comparison & Change Detection:** compare a revised request against the original or a previous saved revision. The tool displays verbatim added and removed statements, possible scope expansions, vague wording, and heuristic conflicts for page count, budget, and deadline. A version history records saved revisions. These are review prompts, not automatic legal or semantic conclusions; a human must resolve each warning.
3. **Client-Ready Brief Export:** generate a standalone HTML file or open a print-ready document and choose Save as PDF. Templates include formal proposal, quick summary, and detailed specification, with current brief lines, open decisions, checklist, client questions, next steps, and approval checkboxes. Internal notes are excluded unless explicitly included.

The three tools are integrated below the existing brief workspace. Their working state is kept in browser sessionStorage. Stakeholder questionnaire and response data are carried in URL fragments and browser-tab session state; these are not a secure client portal or durable cross-device database. Do not put confidential source messages or sensitive information in questionnaire answers. The export is a draft and requires review before client delivery.

### Round 3 implementation notes
- The comparison engine is deterministic and line-based. It flags likely scope expansion and selected field conflicts; it does not claim complete semantic understanding.
- Stakeholder answers remain separate from extracted source evidence and only enter the brief after explicit owner acceptance.
- PDF export uses the browser's print dialog (Print / Save as PDF); HTML is downloaded directly.


## Privacy and model

Primary request text is processed by the BriefReady server. It is sent to Gemini only after the operator configures the provider and the user opts in. Email and phone numbers are masked before model processing when masking is enabled. Other personal information can remain. Request text, results, and edits use this tab's sessionStorage. Avoid submitting sensitive data. All generated content requires human review.

## Section 11: Example test cases

Run `npm run check:deployment -- https://briefready-one-nu.vercel.app/` to repeat the deployment acceptance check. On 2026-12-29 it checked all four supplied cases and two additional synthetic messy inputs against the live Primary API. The API used the local model for each request, returned HTTP 200, and every Confirmed and Unclear quote appeared verbatim in the input. Empty, whitespace-only and over-10,000-character requests returned HTTP 400.

| Case | Primary result (Confirmed / Unclear / Missing) | Backup UI result | Evidence check |
| --- | --- | --- | --- |
| TC1: “Build a modern website quickly” | 1 / 2 / 8 | 1 / 2 / 8 | 100% |
| TC2: Detailed five-page marketing site | 6 / 0 / 6 | 6 / 0 / 6 | 100% |
| TC3: Messy bakery WhatsApp request | 2 / 7 / 7 | 2 / 7 / 7 | 100% |
| TC4: E-commerce email with signature | 1 / 0 / 8 | 1 / 0 / 8 | 100% |
| Synthetic bullets | 4 / 1 / 7 | — | 100% |
| Synthetic email | 2 / 0 / 6 | 2 / 0 / 6 | 100% |

TC4 also passed the Reality Check note on both sites. The cleaned request was analysed while the original remained available for quote evidence. The primary showed “1 email address masked before analysis.” The backup runs locally in the browser and sends no request text to a server.

Live Chrome checks at 375px found no horizontal overflow on either site. Copy succeeded, source highlighting worked, and the accessibility scan reported no WCAG 2.1 A/AA violations for the checked page states. The website smoke checks used synthetic inputs only; they are not team user-testing sessions or real client inquiry evidence.

## Section 12: Build priority record

| Priority | Status | Verification |
| --- | --- | --- |
| 1. Core loop on messy input | Implemented | TC1–TC4 and two additional synthetic inputs completed on Primary; TC1–TC4 plus synthetic email completed on Backup. Editing, evidence, copy and source highlighting work. |
| 2. Reliability | Implemented | Exact-source quote checks passed, invalid input was rejected, primary used the local model, and the tested build includes rule fallback and retry coverage. |
| 3. Demo proofing | Implemented | Prefilled request, Load Example, risk summary, source evidence, editable brief and user-added-line handling are covered by the browser suite. |
| 4. Roadmap and user-testing evidence | Roadmap implemented; human-session evidence separate | The three Round 3 improvements are implemented and documented below. Automated checks are not counted as human sessions. |
| 5. Voice and assistant | Implemented and automated checks passed | Browser suite covers transcript review/insertion, unsupported-browser messaging, assistant behavior, and keyboard navigation. The user reports voice input working; the browser and device were not recorded. |
| 6. Cross-browser and 375px pass | Automated Chromium, Firefox, WebKit and 375px checks passed | GitHub Actions passed the browser suite and headed desktop clipboard job. WebKit was tested; a physical Safari device/browser was not available for a direct test. |
| 7. Backup deployment | Live and checked | GitHub Pages is browser-only and deterministic; the Chrome checks passed without a server API. |
| 8. Submission documentation | Documented | Architecture, features, changes, testing, roadmap and team contributions are recorded in `SUBMISSION_NOTES.md`. |

The application priorities, automated evidence and product roadmap are documented. Automated checks are not represented as human user-testing sessions. Only actual team sessions and external tester counts should be reported; no unverified counts are claimed here.

On 2026-12-28, GitHub Actions run #11 on commit `c0abc4c` passed the Round 2 test workflow, including unit tests, build and headed clipboard checks. Publish run #32 on the same commit passed the GitHub Pages build and deployment. Earlier run #8 on `85f6271` passed the Chromium, Firefox, WebKit and 375px browser matrix. The primary and backup URLs above were also checked live.

## Section 13: Judge's 60-second script

`npm run test:judge` runs the repeatable browser path in `tests/judge-script.spec.mjs`. It opens a fresh Playwright browser context, verifies the prefilled workflow, analysis, source highlight, evidence badge, user-added-line handling, copy and session persistence, Roadmap, Reality Check with a synthetic email, 375px overflow, and visible unsupported-voice behavior. The configured browser projects cover Chromium, Firefox, WebKit and a 375px viewport. These checks do not establish physical Safari or microphone support. The deployment API cases can be run with `npm run check:deployment -- https://briefready-one-nu.vercel.app`.

The expanded judge path passed in a fresh Chromium context against both live Primary and Backup after publication on 2026-12-29. It covers the in-app Sections 11–14 verification panel and uses synthetic requests. This is deployment smoke testing, not a human team session or a claim that every browser's private-browsing mode was manually checked.

## Section 14: Submission checklist

| Submission item | Status | Evidence or remaining team action |
| --- | --- | --- |
| Primary, backup and public repository links | Complete | Listed above. |
| Core workflow, no login wall, public README and licence | Complete | Live app and public repo checked. |
| Sections 11–13 test evidence and judge path | Automated checks and expanded Chromium deployment rerun passed on Primary and Backup | Deployment acceptance script and Playwright judge script are in the repo; see Sections 11 and 13. |
| Round 2 project PDF | Updated | `BriefReady-Round-2.pdf` is included in the repository and records the local model, rule fallback, exact Round 1-to-Round 2/3 note, actual test evidence, and limitations. |
| Human user-testing evidence and real inquiry counts | Separate evidence | Automated tests are documented; report human sessions and real inquiry counts only when actually completed and recorded. |
| Member-specific contribution claims | Documented with qualification | Roles are based on the team's supplied action plan and available evidence. All three members report working on one shared laptop, so Git commit authorship cannot distinguish their individual work. |
| Team contribution details | Documented | Individual contributions and repository comparison are recorded in `SUBMISSION_NOTES.md`. |
| Direct Safari and microphone coverage checks | Device action | WebKit and simulated unsupported-voice checks passed. Voice was reported working without a recorded device/browser; direct Safari remains unverified. |
| Final submission | Team leader action | The team leader must confirm the official form and submit once for the team. |

This checklist distinguishes the work completed in the repository from real-world evidence and final submission actions that only the team can verify. No private client inquiry was used; the email examples are synthetic.

## Section 10: User testing and evidence

### Live automated checks

On 2026-12-29, automated Chromium checks passed on both live deployments at desktop and 375px emulated mobile widths. Each checked analysis, source highlighting, editing and the user-added label, clipboard paste and layout fit using a synthetic request. The results are in `scripts/section10-automated-results.json`. Repeat with `node scripts/section10-live-check.mjs` after installing Playwright Chromium. The script overwrites the recorded results with the new run.

These checks are automated, and the mobile viewport is emulated. They do not count as human sessions or physical-phone tests.

### Human evidence

The team supplied a 9-page screenshot evidence PDF. Its captions identify three test groups: Member 1 desktop/normal browser (pages 1–3), Member 2 desktop/incognito browser (pages 4–6), and Member 3 phone browser (pages 7–9). The team has clarified that all three members worked together using the same laptop for project work; Git commits therefore appear under the one Git identity configured on that shared machine. Commit author names must not be treated as a complete record of individual contributions.

The screenshots are retained as visual evidence of the recorded application states. The team also reports that the app sections were checked in the shown browser/device contexts and that voice input worked. The PDF does not independently record a per-member task log, session duration, or a separate observation/fix for every page. Safari was not tested.

| Evidence item | What is supported |
| --- | --- |
| Member 1 desktop, normal browser | Screenshot evidence, pages 1–3 |
| Member 2 desktop, incognito browser | Screenshot evidence, pages 4–6 |
| Member 3 phone browser | Screenshot evidence, pages 7–9 |
| Team project work | Team reports all three worked on the shared laptop; Git author identity is shared |
| Voice input | Team/user reports that it worked; device/browser details are not established here |
| Safari | Not tested |
| Real client inquiries / external freelance testers | No verified counts supplied; do not claim the Round 1 target counts as achieved |

The five targeted scenarios supplied for testing are documented in the companion manual QA evidence file. They are test inputs, not proof of completed test runs.

## Disclosures

Codex assisted with implementation and testing. Team members should record only their actual contributions. SmolLM2-135M-Instruct is distributed under Apache 2.0; see the model license and source links in this repository. The application source is MIT licensed.

## Sections 5–9: implementation and verification

| Section | Delivered |
| --- | --- |
| 5. Voice and assistant | Speech recognition with recording status, live transcript, review and insertion. Unsupported browsers get a visible message. Permission denial and stalled start/stop return to review. Flag explanations, suggested wording, client questions and Coach Me are available in Analysis. The user reports voice works; the device and browser were not recorded. |
| 6. Technical stack | Next.js 14 App Router, React, Tailwind and reusable UI components, with a server API and session-only draft storage. The primary uses local SmolLM2 and deterministic fallback. Optional Gemini structured JSON requires operator configuration and explicit per-request consent. The Pages backup runs browser-only rules. |
| 7. Round 3 improvements | Multi-Stakeholder Clarification Wizard, Scope Comparison & Change Detection, and Client-Ready Brief Export are implemented and described above. |
| 8. Responsible design | Human-review labels, exact-source evidence, editable user-added labels, explanations, email/phone masking toggle and privacy disclosures are visible. The primary reports masking counts and retains a notice after the toast. The backup keeps analysis in the browser. Automated accessibility checks cover selected states; full WCAG conformance has not been independently established. |
| 9. Reliability | Input validation, exact quote checks, a bounded retry, deterministic fallback and visible warnings are implemented. Tests cover malformed responses, timeout, masking, voice errors and transcript recovery. Browser CI covers Chromium, Firefox, WebKit and a 375px viewport, including headed clipboard paste. Physical Safari remains unverified. |

Run `npm test`, `npm run build` and `npm run test:browser` to repeat the automated checks. Speech recognition availability depends on the browser and its speech service. Avoid entering sensitive information because the original request remains visible in the workspace.
