# BriefReady — Manual QA Evidence (Round 3)

**Test date:** 29 December 2026  
**Evidence source:** team-provided `Evidence for BreifReady.pdf` (9 pages), the team's manual test report, and five supplied synthetic test scenarios.

## Screenshot evidence

The supplied PDF captions identify these test groups:

| Test group | Evidence in the supplied PDF | What the evidence shows |
|---|---|---|
| Member 1 — desktop, normal browser | Pages 1–3 | Application screens captured |
| Member 2 — desktop, incognito browser | Pages 4–6 | Application screens captured |
| Member 3 — phone browser | Pages 7–9 | Application screens captured |

The team clarified that all three members worked together using the same laptop for project work. Git commits consequently appear under the one Git identity configured on that shared machine. Commit author names cannot be used to conclude that only the account owner contributed.

The team reports that the application sections were checked in the shown desktop and phone contexts and that voice input worked. The screenshots provide visual evidence of application states; they do not independently record every action, session duration, or a separate observation for each member. Safari was not tested.

## Five supplied synthetic test scenarios

These examples were provided as targeted inputs to exercise the product. They are scenarios, not test results; do not describe them as passed unless the team records an actual run.

1. **Vague and unbounded request:** a fitness coaching app request with subjective terms, unspecified performance expectations, a conditional content dependency, a near-term launch and a request for ballpark pricing. Intended coverage: vague language, missing decisions, conditional requirements and unconfirmed budget.
2. **Multi-stakeholder and PII request:** an e-commerce request with multiple named stakeholders, email/phone details, product count, payment and shipping integrations, unfinished brand assets, an unpurchased domain, approximate budget and deadline. Intended coverage: PII masking, stakeholder-role question splitting and approximate Indian budget handling. Use synthetic contact details only.
3. **Contradictory and conditional request:** a portfolio website with a definite four-page scope, a possible blog, missing case-study content and visuals, and two possible budgets. Intended coverage: Confirmed versus Unclear separation and conditional/contradictory statements.
4. **Scope-creep revision pair:** a dental clinic website changes from three pages and an email appointment form to six pages, a patient portal, WhatsApp booking and supplied/created content differences, with an earlier deadline and unchanged budget. Intended coverage: added scope, removed/replaced requirements and potential budget/deadline conflicts.
5. **Noisy voice-to-text request:** an unpunctuated architecture-studio redesign request with an uncertain page count, project-gallery filters, missing high-resolution images, admin editing needs and an approximate budget range. Intended coverage: noisy input, uncertain scope, missing assets and budget range.

## Issue found

The team identified one issue: an approximate Indian budget such as **`roughly ₹1.2L`** could be displayed with the amount truncated to **`roughly ₹1`**.

- This is a budget parsing/display issue.
- The team reports that the Decisions box and its question-generation behaviour work correctly.
- The Decisions box and missing-decision behaviour are intentionally outside the scope of this bug fix.
- Consider the budget issue resolved only after the fix passes CI and is checked on the deployed site.

## Evidence limits and remaining checks

- The screenshot evidence supports the recorded desktop, incognito and phone application states.
- The team-reported wider manual testing is recorded as a team report, not as a per-person task log.
- The five supplied scenarios are test inputs, not verified outcomes.
- No verified counts were supplied for real client inquiries or external freelance testers. Do not substitute the Round 1 targets (15–20 inquiries and 5–8 freelancers) for actual results.
- Safari remains untested.
