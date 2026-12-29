# Round 2 submission notes — team review required

**Not part of the BriefReady application.** These are draft answers for the external Round 2 form. The team leader must verify every bracketed or status-dependent detail and have all three members review before submission.

## 1. Working project links

- Primary: https://briefready-one-nu.vercel.app/ — the fresh-context Chromium judge path passed on 2026-12-29. The deployment API acceptance script also passed all six synthetic cases with verbatim quotes and rejected empty/oversized input.
- Backup: https://adlinjoel888-creator.github.io/BriefReady/ — the fresh-context Chromium judge path passed on 2026-12-29; this is the browser-only deterministic build and does not send request text to a server.

No login was required in the tested browser contexts. They were isolated automation contexts, not a manual private/incognito browser session or a second physical device. Do not claim those manual checks.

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

**Validation record:** Section 11's four supplied examples and two synthetic messy inputs passed against the live Primary API; all Confirmed and Unclear quotes matched their inputs. The Playwright judge path passed against both current live URLs in Chromium. The script checks a 375px viewport, quote highlighting, edits, copy, Reality Check, the Roadmap and the Sections 11–14 verification panel. Direct Safari and real microphone behavior are still device checks. The required genuinely messy real email was not provided; no private client data was used.

## 4. Technology and implementation details

BriefReady uses Next.js 14 App Router, React 18, Tailwind CSS and shadcn-style UI components. A Next.js API route handles analysis. The analysis engine first scans vague terms and candidate requirements using deterministic rules. A small open-weight SmolLM2-135M-Instruct ONNX model, run locally on the server through Hugging Face Transformers, classifies eligible explicit source clauses. The application then verifies every displayed Confirmed and Unclear quote against the original request before showing it. If local model processing fails or times out, the deterministic rule-based engine returns a usable fallback. No Gemini or GPT API is currently used, and no paid external AI API key is required by the current implementation. The model files are downloaded during build and are subject to their own licence. Client request text is processed by the BriefReady server and is not sent to an external AI provider in the current implementation.

## 5. Explanation of changes made to the original plan

The Round 1 plan proposed a React + Vite frontend with a separate Node/Express backend and a Gemini 2.0 Flash integration. The Round 2 implementation moved to a unified Next.js 14 App Router application with a Next.js API route to reduce frontend/backend integration overhead during the build window. The AI implementation also changed: rather than relying on a hosted Gemini/GPT API, the current build uses a small local SmolLM2-135M-Instruct ONNX model with a deterministic rule-based fallback. This avoids sending client requests to an external AI provider and avoids a paid API dependency, but the local model is smaller and its classifications still require human review.

The original three-stage pipeline's evidence principle remains: rule-based scan, structured candidate classification, then quote verification against the original request. The three improvements named in Round 1 are delivered in Round 2. The Round 3 commitments below are the next tier of value.

## Round 3: Three functional improvements — implementation added, final verification pending

1. **Multi-Stakeholder Clarification Wizard** — role-specific questions for client/decision maker, designer, developer/technical owner and content owner; separate share links; response-link import; per-answer review and acceptance; accepted answers are appended to the editable brief as stakeholder-confirmed user content. Questionnaire links do not include the source request. Verify cross-device response/import in the deployed build.
2. **Scope Comparison & Change Detection** — compare original or previous revision with the new request; show added/removed statements; flag selected vague terms, likely scope expansions, and possible page-count, budget and deadline conflicts; retain saved revision history. Detection is deterministic and heuristic, so warnings require human review.
3. **Client-Ready Brief Export** — formal proposal, quick summary and detailed specification templates; HTML download; print dialog for Save as PDF; next steps and client approval checkboxes. Internal notes are excluded unless the user explicitly opts in.

The implementation is integrated in the application workspace. Automated unit coverage was added for role question generation, scope change detection, export privacy and questionnaire-link parsing. Do not claim live deployment or PDF artifact update until the branch CI and PDF regeneration are verified.


## Team review and individual contributions

### Three-member review status

- Adlin Joel J B (team lead): review status not yet explicitly confirmed in this record.
- Dhanush Kumar V: review status not yet confirmed.
- Abhinav Hari K: review status not yet confirmed.

Do not mark any member as having approved the final submission until that member has actually reviewed it and confirmed approval.

### Individual contributions — action-plan comparison with the current repository and live app

The role descriptions below are based on the team's supplied **Summary of Individual Action Plan** screenshot, then compared with the current public repository and the deployed Primary/Backup application. The screenshot describes planned role ownership; it is not, by itself, proof that every listed task was completed. Git commit authorship is used only as supporting evidence and does not capture offline work, pair programming, or work submitted by another teammate.

**1. Adlin Joel J B — Team Leader, Frontend & UI Lead**

- **Action-plan role:** overall project coordination; responsive side-by-side workspace; click-to-highlight quote verification; client-side PII masking toggle and Clear Workspace control; integration of three sample requests; editable outputs.
- **Repository / app comparison:** the current app contains the side-by-side request and brief workspace, source-quote highlighting, email/phone masking notice and controls, editable brief outputs, sample workflows, and the Round 3 clarification, scope-comparison and export tools. The repo also contains the analysis workflow, tests, deployment setup and submission documentation.
- **Attribution evidence:** the public Git history shows extensive implementation, integration, testing and documentation commits under Adlin Joel's GitHub account, including the Round 3 tools and their tests. This supports the team-lead and major implementation role.
- **Accurate contribution statement:** led project coordination and delivered substantial frontend/workspace implementation, feature integration, testing, deployment and submission documentation. The live app confirms the features exist; it does not independently prove who authored each feature.

**2. Dhanush Kumar V — Team Member 1, Full-Stack & Extraction Lead**

- **Action-plan role:** Node.js/Express TypeScript backend; seven-area Zod validation schema; three-stage extraction and quote-verification pipeline; offline/fallback resilience; Vercel/Render deployment.
- **Repository / app comparison:** the current project architecture is Next.js 14 App Router with a Next.js API route, React and JavaScript/ES modules. Its analysis flow includes deterministic rule scanning, local SmolLM2 classification, exact-source quote verification and a deterministic fallback. The live Primary uses the server-side analysis route; the GitHub Pages Backup uses a browser-only deterministic engine. This is not the separate Express/TypeScript plus Render architecture described in the action-plan screenshot.
- **Attribution evidence:** the inspected public commit history does not show commits authored under Dhanush Kumar V's name. That does not rule out offline work, pair programming or work committed by another teammate, but the repository alone cannot verify his individual implementation.
- **Accurate contribution statement:** retain the Full-Stack & Extraction Lead role as the team's stated responsibility, but do not claim that he independently authored the current Next.js backend, Zod schema, extraction pipeline, fallback or deployment until he confirms the specific work he completed. The original Express/TypeScript/Render items should be described as planned architecture, not the architecture currently shipped.

**3. Abhinav Hari K — Team Member 2, Product, Rule Engine & QA Lead**

- **Action-plan role:** vague-word lexicon and question-priority rules; collection/anonymisation of 15–20 real client inquiries; automated quote-verification tests; Round 2 validation with 5–8 freelancers; submission documentation.
- **Repository / app comparison:** the current app includes vague-language and question-priority logic, quote-verification checks, messy-input tests, and accessible evidence/results UI. The repository's human-testing record explicitly says real client inquiry counts and external freelancer testing counts were not provided; those targets must not be presented as completed results.
- **Attribution evidence:** the public Git history contains commits under Abhinav Hari's GitHub account for keeping brief edits in the current tab session, recording deployment validation, finishing core evidence intake/accessibility results, and changes to the app, analysis engine, styles and messy-input tests. These commits support a real implementation and QA contribution.
- **Accurate contribution statement:** contributed to core evidence intake, brief-session persistence, accessibility/results improvements, deployment validation and messy-input testing. Do not claim collection of 15–20 real inquiries or validation with 5–8 freelancers unless the team has records confirming those activities.

### Team-specific evidence still to confirm

- Real client inquiries collected: not verified in the repository; enter the actual count only.
- External freelance testers: not verified in the repository; enter the actual count only.
- Completed human team-testing sessions: not documented as completed; the automated browser checks and the supplied screenshot evidence must not be counted as separate human sessions.
- Mobile 375px: automated emulated viewport checks are documented; this is not a physical-phone test.
- Chrome / Firefox / WebKit automated checks are documented in the project. A direct physical Safari check remains unverified.
- Voice input: the user reported it working, but the exact device/browser was not recorded.
- Tool disclosure: Codex assisted with implementation/testing/deployment; list any other tools actually used by the team and disclose reused templates/assets accurately.

## Round 3 manual QA evidence (2026-12-29)

- Team-reported: every application section was checked on desktop and phone, including normal and incognito/private browsing sessions.
- Screenshot evidence: `docs/ROUND3-MANUAL-QA-EVIDENCE.md` records the supplied 9-page evidence PDF (Member 1 desktop normal: pages 1–3; Member 2 desktop incognito: pages 4–6; Member 3 phone: pages 7–9).
- Safari was not tested and remains outstanding.
- One issue was identified: an approximate Indian budget such as `roughly ₹1.2L` could be truncated to `roughly ₹1`. The Decisions box and missing-decision behaviour are reported as working and are not part of this fix.
- Treat the budget issue as resolved only after CI passes and the deployed site is checked.

## Sections 11–14 validation status (2026-12-29)

- Section 11: six synthetic deployment cases passed on Primary. TC1–TC4 and the synthetic email also passed in the Backup UI; all source quotes were verified. Empty, whitespace-only and over-10,000-character requests were rejected by Primary.
- Section 12: priorities and evidence record are in the README and in the app's Roadmap verification panel. Team sessions remain in progress; six submission blocks are drafted and need team review.
- Section 13: `tests/judge-script.spec.mjs` passed locally and against the published Primary and Backup in Chromium after the verification panel was deployed. GitHub Actions runs the repository's unit/build/browser checks; inspect the latest run before citing its status.
- Section 14: `BriefReady-Round-2.pdf` is updated and included in the repo. The public links and automated deployment checks are verified. Team observations, counts, contributions, three-member review, physical Safari and microphone checks remain unverified team/device actions.
