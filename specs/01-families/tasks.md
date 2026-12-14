# Tasks: Register families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R1): Write the test file and 3 tests: R1-a, R1-b, R1-c | Files: tests/01-families.test.ts | Done when: `npm test` runs the 3 tests and they fail with "Not built yet"
- [x] 2 (R1, R10): Build registerFamily: trim text fields, refuse a blank name, keep a family list inside the desk | Files: lib/ration-desk.ts | Done when: R1-b and R1-c pass (R1-a waits for the status task)
- [x] 3 (R2): Write 8 CNIC tests: R2-a to R2-h | Files: tests/01-families.test.ts | Done when: all 8 run and fail
- [x] 4 (R2): Build the CNIC check: 5 digits, dash, 7 digits, dash, 1 digit | Files: lib/ration-desk.ts | Done when: R2-a to R2-h pass
- [x] 5 (R3): Write 5 phone tests: R3-a to R3-e | Files: tests/01-families.test.ts | Done when: all 5 run and fail
- [x] 6 (R3): Build the phone check: exactly 11 digits, starts with 03 | Files: lib/ration-desk.ts | Done when: R3-a to R3-e pass
- [x] 7 (R4): Write 4 area tests: R4-a to R4-d | Files: tests/01-families.test.ts | Done when: all 4 run and fail
- [x] 8 (R4): Build the area check against the 5 areas, after trimming spaces | Files: lib/ration-desk.ts | Done when: R4-a to R4-d pass
- [x] 9 (R5): Write 5 members tests: R5-a to R5-e | Files: tests/01-families.test.ts | Done when: all 5 run and fail
- [ ] 10 (R5): Build the members check: whole number from 1 to 20 | Files: lib/ration-desk.ts | Done when: R5-a to R5-e pass
- [x] 11 (R6): Write 4 income tests: R6-a to R6-d | Files: tests/01-families.test.ts | Done when: all 4 run and fail
- [ ] 12 (R6): Build the income check: whole number, 0 or more | Files: lib/ration-desk.ts | Done when: R6-b, R6-c and R6-d pass (R6-a waits for the status task)
- [x] 13 (R7): Write 2 duplicate tests: R7-a, R7-b | Files: tests/01-families.test.ts | Done when: both run and fail
- [ ] 14 (R7): Build the duplicate check and save a valid family | Files: lib/ration-desk.ts | Done when: R7-a and R7-b pass
- [x] 15 (R8): Write 3 status tests at the low limit: R8-a, R8-b, R8-c | Files: tests/01-families.test.ts | Done when: all 3 run and fail
- [x] 16 (R8): Write 3 status tests at the high limit: R8-d, R8-e, R8-f | Files: tests/01-families.test.ts | Done when: all 3 run and fail
- [x] 17 (R8): Write 3 status tests for no rounding and 20 members: R8-g, R8-h, R8-i | Files: tests/01-families.test.ts | Done when: all 3 run and fail
- [ ] 18 (R8): Build the status from exact income / members, compared with 8000 and 12000 | Files: lib/ration-desk.ts | Done when: all 9 R8 tests pass, and R1-a and R6-a now pass too
- [x] 19 (R9): Write 2 masking tests: R9-b, R9-c | Files: tests/01-families.test.ts | Done when: both run and fail
- [ ] 20 (R9): Build maskCnic and use it in the duplicate message | Files: lib/ration-desk.ts | Done when: R9-b and R9-c pass
- [ ] 21 (R10): Write 3 tests: R10-a, R10-b, R10-c | Files: tests/01-families.test.ts | Done when: the 3 tests pass; if one fails, fix the problem order or the message, not the test
- [ ] 22 (R1, R9, R10): Build the Families screen: form, one message area, list with masked CNIC and status | Files: app/families/page.tsx | Done when: a family can be registered by hand, the masked CNIC and status show, and a bad phone shows one message and adds nothing
- [ ] 23 (R1, R9): Save families in localStorage and show them after a refresh | Files: app/families/page.tsx | Done when: families are still there after F5 and no full CNIC is visible anywhere on the page
- [ ] 24 (R9): Add the R9-a test: the row text equals maskCnic output, and check the page by hand | Files: tests/01-families.test.ts | Done when: R9-a passes and the browser list shows 42101-*******-1
- [ ] 25 (R1–R10): Add a link to the Families screen on the home page | Files: app/page.tsx | Done when: the home page opens and the link leads to the form
- [ ] Last: run `npm test` and `npm run build`, tick every task and set the spec Status to Done | Done when: both are green and no test was weakened
