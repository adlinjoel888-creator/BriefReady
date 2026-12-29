# BriefReady — Manual QA Evidence (Round 3)

**Test date:** 29 December 2026  
**Evidence source:** team-provided `Evidence for BreifReady.pdf` (9 pages), plus the team's manual test report.

## Manual test coverage

The team reports that every application section was checked on desktop and phone, including normal and incognito/private browsing sessions.

| Test group | Evidence in the supplied PDF | Reported result |
|---|---|---|
| Member 1 — desktop, normal browser | Pages 1–3 | Application screens captured |
| Member 2 — desktop, incognito browser | Pages 4–6 | Application screens captured |
| Member 3 — phone browser | Pages 7–9 | Application screens captured |
| Safari | Not tested | Remains an outstanding device/browser check |

The PDF's page captions identify the member, browser context and screenshot number. The screenshots provide visual evidence of the app running in these contexts. The broader statement that every section was exercised is recorded as a team-reported manual test result.

## Issue found

One issue was identified during review of the analysis output: an approximate Indian budget such as **`roughly ₹1.2L`** could be displayed with the amount truncated to **`roughly ₹1`**.

- This is a budget-quote parsing/display issue.
- The team reports the Decisions box and its question-generation behaviour are working correctly.
- The Decisions box and missing-decision behaviour are intentionally outside the scope of this bug fix.
- Safari testing remains outstanding.

## Evidence and verification limits

- This record documents the team's manual testing and the supplied screenshots; it is not a claim that every browser/device combination has been tested.
- Safari was not tested.
- Screenshot evidence demonstrates visible application states, not every underlying edge case.
- The budget parsing issue is recorded separately and should be considered resolved only after its fix passes CI and is verified on the deployed site.

