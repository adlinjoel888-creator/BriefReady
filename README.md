# BriefReady

An evidence-backed client brief workspace for freelancers and project teams.

## Run locally

Requires Node.js 20+ and npm.

```sh
npm ci
npm run dev
npm test
npm run build
```

Open http://localhost:3000.

## Workflow

Paste a client request and analyse it. Review confirmed, unclear and missing decisions, select quotes to highlight their source, edit the draft and deliverables checklist, prioritise questions, and copy the results. Reality Check removes common greeting and signature lines. Voice input depends on browser support.

## Architecture

Next.js 14 App Router and React serve the UI and /api/analyse route. Tailwind CSS and shadcn-style components support the interface. The engine scans vague terms, optionally extracts structured results using GPT-4o-mini, and verifies quotes against the original request. A deterministic fallback handles unavailable or invalid model responses. A request times out after eight seconds per attempt, with one retry.

Set OPENAI_API_KEY in .env.local or Vercel's server environment to enable the model. Without it the app uses rules. With masking enabled, detected email addresses and phone numbers are replaced before the provider call. Other personal information may remain. No database is used. AI and rule-based outputs require human review.

Quote matching proves text provenance, not correct interpretation. Edited lines are marked as added by the user and excluded from the evidence count. Draft edits last for the current page session.

## Tests

The automated suite covers quote verification, tentative wording, masking, cleanup, exact constraints and the supplied synthetic request formats. Run npm test. Browser automation also checked five synthetic inputs and the 375px layout on both deployments using Chrome and WebKit. Firefox automation failed in the available environment. WebKit testing does not establish Safari compatibility.

### User testing

| Tester | Task | Observation | Fix |
| --- | --- | --- | --- |
| Pending team session | Test on an unfamiliar device | Record actual observation | Record actual fix |

Record the real number of collected inquiries and external testers in the submission PDF after testing. No external feedback is claimed here.

## Roadmap

- Multi-Stakeholder Clarification Wizard — share role-specific questionnaires and track answers.
- Scope Comparison & Change Detection — compare versions and flag scope changes.
- Client-Ready Brief Export — export templates with sign-off checklists.

## Disclosures

Codex assisted with implementation and testing. Review all code and disclose any additional tools or reused material in the competition submission. Record each member's actual contributions and commit links.

## Licence

MIT.


### Deployment acceptance checks

Run `node scripts/check-deployment.mjs https://your-briefready-url` to check the four supplied examples, a synthetic bulleted request, a synthetic email, exact quote provenance, and invalid input. This script sends only its included synthetic examples.

### Validation record

| Check | Method | Observation |
| --- | --- | --- |
| Extraction and fallback | Node test suite | 24 tests passed, including simulated timeout, rate limit and malformed model output |
| Production build | Next.js build | Passed |
| Acceptance examples | Local production API | Six synthetic cases returned valid results with verbatim quotes; empty and oversized input returned 400 |
| Mobile layout | Chrome and WebKit automation at 375px on previous release | No horizontal overflow observed |
| Human team testing | Pending | Record actual tester, device, task, observation and fix after each session |

The example email in the acceptance script is synthetic. No real inquiry collection or external tester count has been verified. Browser engine checks do not replace testing in Safari itself.

### Provider setup

To enable live extraction, an authorized owner can set `OPENAI_API_KEY` as a server-side environment variable in each Vercel project and redeploy. Never commit or share the key in chat. Provider calls may incur charges. Without a key, the app uses the deterministic fallback.
