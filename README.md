# BriefReady

An evidence-backed client brief workspace. Paste a request, analyse it, select source quotes, edit the draft and checklist, and copy client questions.

## Run locally

Requires Node.js 20+ and npm.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Run `npm test` for the deterministic engine tests and `npm run build` for a production build.

## Optional AI

Set `OPENAI_API_KEY` in `.env.local` to enable server-side GPT-4o-mini extraction. Without a key, or when the provider fails, the app uses deterministic rules. With masking enabled, detected email addresses and phone numbers are masked before the provider call. Other personal data may remain. Review text before submitting. No database is used.

## Architecture

1. Scan for vague terms.
2. Extract structured items using the server-side model or local rules.
3. Verify quoted substrings against the original request before showing them.

Quote matching establishes text provenance, and human review is needed to validate interpretation. Edited lines are marked as added by you and excluded from evidence coverage. The app is a draft workspace and does not persist edits across refreshes.

## Deployment

Import the repository into Vercel as a Next.js project. Optionally configure the API key as a server-side environment variable. Deploy a second project for a backup URL if required.

## Testing and disclosures

Automated tests cover quote verification, vague terms, masking, cleanup, and tentative wording. Team members should record actual deployed browser and mobile tests here when completed. No user-testing results have been claimed yet.

Built with assistance from Codex. Review the competition's disclosure requirements and document actual team contributions and any reused material before submission.

## Roadmap

Round 3 plans include a multi-stakeholder clarification wizard, scope comparison and change detection, and client-ready brief export.

