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

