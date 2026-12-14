# Tasks: Stock

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R11, R15): Write 3 tests: R11-a, R15-a, and the edge case "saved data with no stock starts at 0" | Files: tests/02-stock.test.ts | Done when: all 3 run and fail
- [x] 2 (R11, R15): Build the stock record: five items at 0 inside the desk, getStock returns a copy, restore saved stock with defaults 0 | Files: lib/ration-desk.ts | Done when: the 3 tests from task 1 pass
- [x] 3 (R11, R12, R15): Write 11 tests: R11-b, R11-c, R12-a to R12-f, R15-b, R15-c, R15-d | Files: tests/02-stock.test.ts | Done when: all 11 run and fail
- [x] 4 (R11, R12, R15): Build addStock: item must be one of the five, quantity a whole number above 0, a refused add changes nothing | Files: lib/ration-desk.ts | Done when: all 11 tests from task 3 pass and no earlier test breaks
- [x] 5 (R13): Add the new getPackage name and its input and output to the contract as "Not built yet", and record it in AGENTS.md section 10 | Files: lib/ration-desk.ts, AGENTS.md | Done when: `npx tsc --noEmit` passes and every existing test still passes
- [x] 6 (R13): Write 4 package tests: R13-a to R13-d | Files: tests/02-stock.test.ts | Done when: all 4 run and fail with "Not built yet"
- [x] 7 (R13): Build getPackage: 1 to 4 members small (10/5/2/2/2), 5 or more large (20/10/4/4/4) | Files: lib/ration-desk.ts | Done when: R13-a to R13-d pass
- [x] 8 (R14): Write 7 low stock tests: R14-a to R14-g | Files: tests/02-stock.test.ts | Done when: all 7 run and fail
- [x] 9 (R14): Build getLowStockItems: stock 10 or less, every low item, in ITEMS order | Files: lib/ration-desk.ts | Done when: R14-a to R14-g pass
- [x] 10 (R11, R12, R14): Build the Stock screen: item dropdown with units, quantity, Add, one message area, table of five items, warning for every low item | Files: app/stock/page.tsx | Done when: by hand, adding 10 kg flour shows 10 with a low warning, adding 5 more shows 15 with no warning, a bad quantity shows one message and changes nothing, and all five items show their units
- [x] 11 (R11): Save stock in the browser and show it after a refresh | Files: app/stock/page.tsx | Done when: stock and warnings are still there after F5, and the saved object still has the families key
- [ ] 12 (R11): Add a link to the Stock screen on the home page | Files: app/page.tsx | Done when: the home page opens and the link leads to the stock form
- [ ] Last: run `npm test` and `npm run build`, tick every task and set the spec Status to Done | Done when: both are green and no test was weakened
