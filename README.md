# BriefReady

BriefReady turns a client request into an editable, evidence-backed draft brief. Open the example, analyse it, select quotes to highlight their source, and review the checklist and client questions.

## Live links

- **Primary deployment (Next.js + server-side local model):** https://briefready-one-nu.vercel.app/
- **Backup demo (GitHub Pages, browser-only deterministic analysis):** https://adlinjoel888-creator.github.io/BriefReady/
- **Source code:** https://github.com/adlinjoel888-creator/BriefReady

The GitHub Pages demo runs deterministic analysis in the browser and does not send request text to a server. The server-side local model is available only in the Next.js deployment.

## GitHub Pages deployment

GitHub Pages is enabled with the GitHub Actions source. Run the `Publish browser-only BriefReady preview` workflow manually from the Actions tab to rebuild the public demo.

## Run locally

Use Node.js 20+ and npm.

```sh
npm ci
npm run dev
npm test
npm run build
```

Open http://localhost:3000. The first development or production build downloads the public SmolLM2 model files and checks their SHA-256 hashes. No API key or paid AI service is required. Vercel builds the model into the server function. Hosting remains subject to the platform's free-plan limits.

## Architecture

Next.js 14 App Router serves the React workspace and the /api/analyse route. Tailwind CSS and shadcn-style components support the interface. The engine scans vague wording, uses a local SmolLM2 model to classify eligible source clauses, and verifies every displayed quote against the original request. The server assembles the structured result, missing decisions and questions. The deterministic engine supplies a fallback if the local model fails or times out. Confirmed and unclear evidence is filtered against the exact original request before it is displayed.

This implementation uses a small open-weight model instead of the GPT-4o-mini or Gemini provider named in the prompt. Model classification is limited to explicit candidate clauses, and rules produce the missing decisions and questions. Review all output. The model is not a substitute for human judgement.

## Privacy and security

Request text goes to the BriefReady server for processing. It is never sent to an external AI provider, stored in a database or written to application logs. Request text, analysis and draft edits are kept in this browser tab's `sessionStorage` so a refresh can restore the workspace; they are not saved to an account. Detected emails and phone numbers are masked before local model classification when masking is enabled. Other personal information may remain. Public model files are downloaded at build time from Hugging Face. The download contains no client text. Avoid submitting sensitive information.

Quote matching establishes provenance and can still miss context. User-edited lines are marked as added by you and excluded from evidence coverage. Draft edits persist for the current browser tab session and are restored after a page refresh. All drafts require human review.

## Testing

Run `npm test` for extraction, masking, cleanup, quote verification, model-failure and fallback tests. The fallback checks the seven intake areas from the Round 1 plan, including responsibilities and definition of done. The question list is capped at eight, with scope and deadline first, then up to two unclear terms before remaining gaps. Copy controls support plain text and Markdown. Run `node scripts/check-deployment.mjs https://your-briefready-url` to check the supplied synthetic examples and invalid input.

| Tester | Task | Observation | Fix |
| --- | --- | --- | --- |
| Team member 1 | Not recorded | Not recorded | Not recorded |
| Team member 2 | Not recorded | Not recorded | Not recorded |
| Team member 3 | Not recorded | Not recorded | Not recorded |
| Mobile (375px) | Not recorded for this release | Previous release had Chrome/WebKit layout checks only | Recheck final deployment |

Record real inquiry and external tester counts after the team verifies them. No external feedback or real client inquiries are claimed here. Actual inquiry and tester counts remain unverified and must be reported as zero or the real collected count at submission. Automated test files cover extraction, quote verification, PII masking, cleanup, tentative wording, model failure and fallback. `npm test` passed 32 tests, including responsibility/definition-of-done checks, question ordering, TC2's brand-colour and budget constraints, and plain-text/Markdown formatting. The deployment script was run against both live URLs before these latest core changes, and it passed all six cases and input-limit checks against the local production build after the changes. Every displayed confirmed/unclear quote appeared verbatim in its source. This verifies the API workflow, not manual browser interaction. The repository's previous release had Chrome and WebKit engine checks for the 375px layout; this does not establish a complete current cross-browser pass. Firefox and real Safari application testing remain pending. Do not claim a browser or device pass until it is repeated against the final deployment.

## Roadmap

- Multi-Stakeholder Clarification Wizard — share role-specific questions and track answers.
- Scope Comparison & Change Detection — compare versions and flag scope changes.
- Client-Ready Brief Export — export templates with sign-off checklists.

The three improvements named in Round 1 are delivered in Round 2. The Round 3 commitments below are the next tier of value.

## Disclosures

Codex assisted with implementation, testing and deployment. The team must review and complete the contributor-specific feature/commit record before submission; no individual contribution is inferred from the repository owner or commit author alone. SmolLM2-135M-Instruct is by Hugging Face and distributed under Apache 2.0. The ONNX conversion is by ONNX Community. See https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct and https://huggingface.co/onnx-community/SmolLM2-135M-Instruct-ONNX. Review actual team contributions and any additional reused material before submission.

## Licence

Application source is MIT licensed. The downloaded model is subject to its own licence.
