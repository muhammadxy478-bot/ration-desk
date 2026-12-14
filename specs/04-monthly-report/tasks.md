# Tasks: Monthly report

- Plan: specs/04-monthly-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R22): Write 4 tests: R22-a to R22-d | Files: tests/04-monthly-report.test.ts | Done when: the 4 tests run and fail with "Not built yet", `npx tsc --noEmit` is clean, and the 102 old tests still pass
- [x] 2 (R22): Write 4 tests: R22-e to R22-h; R22-h compares `getData()` before and after a report | Files: tests/04-monthly-report.test.ts | Done when: all 4 run and fail with "Not built yet" and R22-h would catch any change to saved data
- [x] 3 (R23): Write 4 tests: R23-a to R23-d, including the fixed area order and zeros | Files: tests/04-monthly-report.test.ts | Done when: all 4 run and fail with "Not built yet"
- [x] 4 (R24): Write 3 tests: R24-a to R24-c for small, large, and two small plus one large | Files: tests/04-monthly-report.test.ts | Done when: all 3 run and fail with "Not built yet"
- [x] 5 (R24): Write 3 tests: R24-d separate months, R24-e 3 members (just below), R24-f 6 members (just above) | Files: tests/04-monthly-report.test.ts | Done when: all 3 run and fail with "Not built yet"
- [x] 6 (R25): Write 5 tests: R25-a to R25-e | Files: tests/04-monthly-report.test.ts | Done when: all 5 run and fail with "Not built yet"
- [x] 7 (R26): Add the new `MonthlyReportCsv` type and `getMonthlyReportCsv(month)` name to the contract as "Not built yet", and record it in AGENTS.md section 10 | Files: lib/ration-desk.ts, AGENTS.md | Done when: `npx tsc --noEmit` passes, all 102 existing tests still pass, and no behavior was built
- [x] 8 (R26, R25): Write 5 tests: R26-a the file name and rows, R26-b the empty month, R26-c a quoted comma, R26-d no full CNIC, and R25-f name with masked CNIC and area | Files: tests/04-monthly-report.test.ts | Done when: all 5 run and fail with "Not built yet"
- [x] 9 (R22–R25): Build getMonthlyReport: real-month check with an empty report otherwise, served families and areas from one walk in registration order, not served as eligible families with no ration in the month, stock used from the stored packages | Files: lib/ration-desk.ts | Done when: the 23 report tests pass (R22-a to R25-e), R25-f and R26 still fail with "Not built yet", R22-h passes, and no old test breaks
- [x] 10 (R26, R25): Build getMonthlyReportCsv: file name, header, Summary, five By area, five Stock used with units, Not served rows, mask every CNIC, quote fields with a comma | Files: lib/ration-desk.ts | Done when: all 28 tests pass, the CSV starts with `Section,Item,Value`, the file name is `ration-report-2026-12.csv` for 2026-12, and no full CNIC is in the text
- [x] 11 (R22–R26): Build the Report screen: month box starting at the current month, Show report, one message area, families served, By area and Stock used tables with zeros, masked Not served list, Download CSV; the page only reads saved data | Files: app/report/page.tsx | Done when: by hand, December shows 2 served, Orangi 1 and Korangi 1, stock used 20/10/4/4/4 and Imran listed as `42101-*******-3` with Orangi; `2026-13` shows `Month must be a real month like 2026-12.` with no figures; Download saves `ration-report-2026-12.csv` that opens with a quoted comma name; no full CNIC is on the screen; a refresh changes nothing
- [x] 12 (R22–R26): Add a link to the Monthly report screen on the home page | Files: app/page.tsx | Done when: the home page opens and the link leads to the report screen
- [ ] Last: run `npm test` and `npm run build`, tick every task and set the spec Status to Done | Done when: both are green, all 28 tests pass, and no test was weakened
