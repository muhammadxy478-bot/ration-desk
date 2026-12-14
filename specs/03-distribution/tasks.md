# Tasks: Distribution day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R17, R18): Write 6 tests: R17-a, R18-e, R18-f, plus the edge tests "spaces around a CNIC are ignored", "2028-02-29 is real and 2027-02-29 is not" and "2026-1-5 is refused" | Files: tests/03-distribution.test.ts | Done when: all 6 run and fail with "Not built yet"
- [x] 2 (R16, R18): Write 7 tests: R16-a, R16-b, R16-c, R18-a, R18-b, R18-c, R18-d | Files: tests/03-distribution.test.ts | Done when: all 7 run and fail, and R16-a checks the slip and the stock, not only `ok`
- [x] 3 (R19): Write 7 tests: R19-a to R19-g | Files: tests/03-distribution.test.ts | Done when: all 7 run and fail
- [x] 4 (R20, R21): Write 4 tests: R20-a, R20-b, R20-c and the edge test "two families on one day get 001 and 002 and stock falls twice" | Files: tests/03-distribution.test.ts | Done when: all 4 run and fail
- [x] 5 (R21): Write 5 tests: R21-a to R21-e | Files: tests/03-distribution.test.ts | Done when: all 5 run and fail
- [ ] 6 (R16–R21): Build distribute: real date, registered CNIC, eligible status, once a month, whole package against the stock, take the stock off, make the slip, record the ration; restore rations from saved data | Files: lib/ration-desk.ts | Done when: all 29 tests pass, `npx tsc --noEmit` is clean, and no earlier test breaks
- [ ] 7 (R16, R19, R20, R21): Build the Distribution screen: CNIC, date starting at today, Give ration, one message area, slip and package on success, five-item stock table with units and low marks | Files: app/distribution/page.tsx | Done when: by hand, an eligible family is accepted with slip 2026-12-001 and the stock falls, the same family a second time is refused for the month, a review family and an unknown CNIC are refused, short stock is refused naming the items, 2026-02-30 is refused, and no full CNIC is on the screen
- [ ] 8 (R18, R21): Save rations in the browser and show the same state after a refresh | Files: app/distribution/page.tsx | Done when: after F5 the last slip, the stock and the once-a-month refusal are the same, and the saved object still has the families and stock keys
- [ ] 9 (R16–R21): Add a link to the Distribution screen on the home page | Files: app/page.tsx | Done when: the home page opens and the link leads to the distribution form
- [ ] Last: run `npm test` and `npm run build`, tick every task and set the spec Status to Done | Done when: both are green and no test was weakened
