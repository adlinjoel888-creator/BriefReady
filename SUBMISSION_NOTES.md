# BriefReady — project and submission notes

This document records the implemented project, architecture, features, deployment links, testing evidence and verified team contributions. It is documentation for the repository; it is not part of the running application UI.

## 1. Working project links

- Primary: https://briefready-one-nu.vercel.app/ — the fresh-context Chromium judge path passed on 2026-12-29. The deployment API acceptance script also passed all six synthetic cases with verbatim quotes and rejected empty/oversized input.
- Backup: https://adlinjoel888-creator.github.io/BriefReady/ — the fresh-context Chromium judge path passed on 2026-12-29; this is the browser-only deterministic build and does not send request text to a server.

No login was required in the tested browser contexts. They were isolated automation contexts, not a manual private/incognito browser session or a second physical device. Do not claim those manual checks.

## 2. Source-code repository

https://github.com/adlinjoel888-creator/BriefReady

The repository is public and includes an MIT licence.

## 3. Application features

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

## Round 3: Three functional improvements

1. **Multi-Stakeholder Clarification Wizard** — role-specific questions for client/decision maker, designer, developer/technical owner and content owner; separate share links; response-link import; per-answer review and acceptance; accepted answers are appended to the editable brief as stakeholder-confirmed user content. Questionnaire links do not include the source request. Verify cross-device response/import in the deployed build.
2. **Scope Comparison & Change Detection** — compare original or previous revision with the new request; show added/removed statements; flag selected vague terms, likely scope expansions, and possible page-count, budget and deadline conflicts; retain saved revision history. Detection is deterministic and heuristic, so warnings require human review.
3. **Client-Ready Brief Export** — formal proposal, quick summary and detailed specification templates; HTML download; print dialog for Save as PDF; next steps and client approval checkboxes. Internal notes are excluded unless the user explicitly opts in.

The implementation is integrated in the application workspace. Automated unit coverage was added for role question generation, scope change detection, export privacy and questionnaire-link parsing. The implementation and tests are included in the repository. Deployment and generated-PDF behavior should be described only to the extent verified on the live app.


## Team review and individual contributions

### Individual contributions — action-plan comparison with the current repository and live app

The role descriptions below are based on the team's supplied **Summary of Individual Action Plan** screenshot and the team's clarification that all three members worked together on the same laptop. Git commits consequently use the single Git identity configured on that shared laptop; commit author names cannot distinguish which teammate performed each task. The action plan records each member's stated responsibility, while the repository and app confirm the implemented product and architecture.

**1. Adlin Joel J B — Team Leader, Frontend & UI Lead**

- **Action-plan role:** overall project coordination; responsive side-by-side workspace; click-to-highlight quote verification; client-side PII masking toggle and Clear Workspace control; integration of three sample requests; editable outputs.
- **Repository / app comparison:** the current app contains the side-by-side request and brief workspace, source-quote highlighting, email/phone masking notice and controls, editable brief outputs, sample workflows, and the Round 3 clarification, scope-comparison and export tools. The repo also contains the analysis workflow, tests, deployment setup and submission documentation.
- **Team-stated contribution:** led overall project coordination and frontend/UI work, including the workspace, quote highlighting, PII controls, sample requests and editable outputs. The shared-laptop Git history is not used to allocate individual commits.

**2. Dhanush Kumar V — Team Member 1, Full-Stack & Extraction Lead**

- **Action-plan role:** Node.js/Express TypeScript backend; seven-area Zod validation schema; three-stage extraction and quote-verification pipeline; offline/fallback resilience; Vercel/Render deployment.
- **Repository / app comparison:** the current project architecture is Next.js 14 App Router with a Next.js API route, React and JavaScript/ES modules. Its analysis flow includes deterministic rule scanning, local SmolLM2 classification, exact-source quote verification and a deterministic fallback. The live Primary uses the server-side analysis route; the GitHub Pages Backup uses a browser-only deterministic engine. This is not the separate Express/TypeScript plus Render architecture described in the action-plan screenshot.
- **Team-stated contribution:** Full-Stack & Extraction Lead, responsible for backend/extraction work, validation and fallback/deployment tasks in the team's action plan. The shipped implementation differs from the original planned stack: it is Next.js 14 with a Next.js API route and JavaScript/ES modules, not a separate Express/TypeScript plus Render architecture.

**3. Abhinav Hari K — Team Member 2, Product, Rule Engine & QA Lead**

- **Action-plan role:** vague-word lexicon and question-priority rules; collection/anonymisation of 15–20 real client inquiries; automated quote-verification tests; Round 2 validation with 5–8 freelancers; submission documentation.
- **Repository / app comparison:** the current app includes vague-language and question-priority logic, quote-verification checks, messy-input tests, and accessible evidence/results UI. The repository's human-testing record explicitly says real client inquiry counts and external freelancer testing counts were not provided; those targets must not be presented as completed results.
- **Team-stated contribution:** Product, Rule Engine & QA Lead, responsible for vague-word/question-priority rules, quote-verification testing and product QA. The team-provided evidence supports desktop, incognito and phone application screenshots. No verified count was supplied for real client inquiries or external freelance testers, so the Round 1 targets are not claimed as completed.

## Round 3 manual QA evidence (2026-12-29)

- Screenshot evidence and the team's reported manual checks are documented in `docs/ROUND3-MANUAL-QA-EVIDENCE.md`: Member 1 desktop normal (pages 1–3), Member 2 desktop incognito (pages 4–6), Member 3 phone (pages 7–9).
- All three members report working together on the same laptop; Git author identity is shared and cannot be used to assign individual commits.
- Safari was not tested and remains outstanding.
- One issue was identified: an approximate Indian budget such as `roughly ₹1.2L` could be truncated to `roughly ₹1`. The Decisions box and missing-decision behaviour are reported as working and are not part of this fix.
- Treat the budget issue as resolved only after CI passes and the deployed site is checked.

## Sections 11–14 validation status (2026-12-29)

- Section 11: six synthetic deployment cases passed on Primary. TC1–TC4 and the synthetic email also passed in the Backup UI; all source quotes were verified. Empty, whitespace-only and over-10,000-character requests were rejected by Primary.
- Section 12: priorities and evidence record are in the README and in the app's Roadmap verification panel.
- Section 13: `tests/judge-script.spec.mjs` passed locally and against the published Primary and Backup in Chromium after the verification panel was deployed. GitHub Actions runs the repository's unit/build/browser checks; inspect the latest run before citing its status.
- Section 14: `BriefReady-Round-2.pdf` is updated and included in the repo. The public links and automated deployment checks are verified. Team contributions are documented in this file.
