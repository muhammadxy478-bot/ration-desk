# AGENTS.md: rules for AI in this project

## 1. About the project
A web app for a welfare desk in Karachi. Volunteers register families and hand out a monthly
ration package; a supervisor checks "review" cases. It replaces a paper register and WhatsApp,
and answers: who got ration, what stock is left, and how many families we served this month.
Users are not technical: screens must be plain and messages must be clear.

## 2. Tech and folders
- Next.js (App Router) with TypeScript. Tests with Vitest.
- `lib/ration-desk.ts`: business rules only, one file, the contract.
- `app/`: pages and screens. Screens call the desk functions; they never contain rules.
- `tests/`: one file per feature, e.g. `tests/01-families.test.ts`. Keep `tests/setup.test.ts`.
- `specs/`: one folder per feature (`01-families`, `02-stock`, ...) with `spec.md`, `plan.md`, `tasks.md`.
- `specs/_templates/` to copy from; `specs/_example-library-loans/` only as a level-of-detail guide.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
- Build one feature at a time, in the brief's order: Families, Stock, Distribution, Report.
- Before coding a feature: read its `spec.md`, then `plan.md`, then `tasks.md`. Never code from the brief alone.
- One task at a time from `tasks.md`. Write the test first, then the code.
- Stop after each task, say what changed, and wait for "go".
- If the brief is unclear or a detail is missing, ask. Do not invent a rule.
- Read the Next.js docs in `node_modules/next/dist/docs/` before using a framework API; this version differs from older ones.
- Keep the function list in section 10 in sync with `lib/ration-desk.ts`.

## 5. Code rules
- All rules live in `lib/ration-desk.ts`. No React, no page code, no localStorage, no fetch there.
- Functions are pure: take input, return `Result`. Never throw, never show anything on the screen.
- Keep every exported name, type and return shape in `lib/ration-desk.ts`. Build the insides only.
- Screens load data with `createRationDesk(getData())` and save with `getData()`. Nothing else stores state.
- Validate first: on any bad input return `{ ok: false, error }` and change nothing.
- Money and quantities are whole numbers. Dates are strings (`"2026-12-14"`, `"2026-12"`). No `Date.now()` inside the rules.
- Small functions, plain names, short error messages in simple English.
- No new packages, no new folders, and no refactors outside the current task without asking.

## 6. Testing rules
- Every rule in the brief (R1-R26) has at least one test, named with its rule id.
- Write tests before code; a task has not started until the new test fails.
- Test the boundaries: exactly 8,000 and 12,000 per person; 4 vs 5 members; 0 and 21 members; stock one short.
- Test the "change nothing" cases: a refused distribution must leave families and stock as they were.
- Never delete, skip or weaken a test to make it pass. Fix the code or ask.
- Keep `tests/setup.test.ts`. Use only made-up names, CNICs and phones.

## 7. Git rules
- Never commit to `main`. All work goes on a feature branch.
- One branch per feature: `feat/01-families`, `feat/02-stock`, and so on.
- Commit after every finished task, with a short message naming the rule ids, e.g. `R2-R3 validate CNIC and phone`.
- Keep commits small: the tests and code for one task together.
- Never commit `node_modules/`, `.next/` or `.env` files.
- Do not force-push, rebase shared branches, or push unless asked.

## 8. Safety and data
- Made-up data only: names, CNICs and phones in tests, screenshots and demos must be invented.
- Always mask CNICs with `maskCnic()`, everywhere: on screen, in messages, and in CSV downloads. Never show a full CNIC in any output.
- Ask before installing a package, deleting a file, or changing a spec. Explain why first.
- Keep secrets out of the repo; read config from `.env` and never print it.

## 9. A task is done when
- `npm test` passes and `npm run build` passes.
- The task's check in `tasks.md` passes by hand in the browser too, if it touches a screen.
- The matching rule ids have tests, and no old test was weakened.
- No full CNIC appears in the UI or in a CSV; bad input shows a clear message and saves nothing.
- The task is ticked in `tasks.md`.
- A feature is done only when its `spec.md` status is Done and section 10 matches the code.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.
- New in Feature 2 (R13): `getPackage(members: number): Record<Item, number>` returns the ration package for a family size.
- New in Feature 4 (R26): `getMonthlyReportCsv(month: string): MonthlyReportCsv` returns `{ filename, text }`, the CSV file name and text for a month's report.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
