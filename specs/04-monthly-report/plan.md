# Plan: Monthly report

- Spec: specs/04-monthly-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Build the report from what Features 1–3 already save: the family list and the ration list, where every
ration carries its date, CNIC and package. `getMonthlyReport(month)` checks the month is a real
`YYYY-MM`, then walks the registered families: a family is served when it has a ration whose date starts
with that month, so families served, families per area and the not-served list all come from the same
walk; stock used adds the stored packages of the month's rations. `getMonthlyReportCsv(month)` turns the
same report into the file name and CSV text, masking every CNIC. The `/report` screen asks for a month,
shows the figures and the masked not-served list, and downloads the CSV; it only reads saved data.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | getMonthlyReport (R22–R25), new getMonthlyReportCsv (R26), month check, stock and area totals, CSV quoting and masking |
| tests/04-monthly-report.test.ts | new | 28 tests: exactly one for every acceptance criterion R22-a to R26-d |
| app/report/page.tsx | new | month box, Show report, the figures, masked not-served list, Download CSV |
| app/page.tsx | changed | link to the Monthly report screen |
| AGENTS.md | changed | record getMonthlyReportCsv in section 10 as a new contract name |

`getMonthlyReport(month): MonthlyReport` already exists in the contract and is still "Not built yet".
`getMonthlyReportCsv` is the only new name, added to the contract as "Not built yet" before its tests,
the same way `getPackage` was added in Feature 2.

## 3. Data
No new saved keys. The report reads the `families`, `stock` and `rations` keys from Features 1–3;
`getData()` is unchanged and the report screen never saves.

```
{ families: [ { name: "Ayesha Bibi", cnic: "42101-1234567-1", area: "Orangi", members: 4, ..., status: "eligible" },
              { name: "Fatima Noor", cnic: "42101-2222222-2", area: "Korangi", members: 2, ..., status: "eligible" },
              { name: "Imran Ali",   cnic: "42101-3333333-3", area: "Orangi", members: 1, ..., status: "eligible" } ],
  stock: { flour: 70, rice: 35, sugar: 14, oil: 14, daal: 14 },
  rations: [
    { slip: "2026-12-001", date: "2026-12-02", cnic: "42101-1234567-1", package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } },
    { slip: "2026-12-002", date: "2026-12-03", cnic: "42101-2222222-2", package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } }
  ] }
```

The report returned for `"2026-12"` is a new object every time, with all five areas and all five items:

```
{ familiesServed: 2,
  byArea: { "Naya Nazimabad": 0, Orangi: 1, Korangi: 1, Lyari: 0, Malir: 0 },
  stockUsed: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
  notServed: [ "42101-3333333-3" ] }
```

`notServed` keeps the real CNIC so the screen and CSV can find the name and area; the full CNIC is
never shown. The CSV for the same month is:

```
Section,Item,Value
Summary,Families served,2
By area,Naya Nazimabad,0
By area,Orangi,1
By area,Korangi,1
By area,Lyari,0
By area,Malir,0
Stock used,Flour (kg),20
Stock used,Rice (kg),10
Stock used,Sugar (kg),4
Stock used,Oil (litres),4
Stock used,Daal (kg),4
Not served,Imran Ali (42101-*******-3),Orangi
```

with the file name `ration-report-2026-12.csv`. Rows are joined with `\n` and there is no trailing
newline. A field containing a comma, a double quote or a newline is wrapped in double quotes and its
own double quotes are doubled, so `Ayesha, Bibi` becomes `"Ayesha, Bibi"`. Stock item labels are
`Flour (kg)`, `Rice (kg)`, `Sugar (kg)`, `Oil (litres)`, `Daal (kg)`. Section names are exactly
`Summary`, `By area`, `Stock used`, `Not served`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| getMonthlyReport(month) | month text like "2026-12" | `MonthlyReport` with familiesServed, byArea, stockUsed, notServed | R22–R25 |
| getMonthlyReportCsv(month) | month text like "2026-12" | `{ filename: string; text: string }` | R25, R26 |
| maskCnic(cnic) | CNIC text | masked text like "42101-*******-1" (already built) | R25, R26 |
| createRationDesk(saved?) | saved object or nothing | a desk with its own families, stock and rations | R22–R25 read only |
| getData() | none | the saved object, unchanged by a report | R22-h |

`getMonthlyReport` walks the families and rations, in this order:
1. `month = month.trim()`. A month that is not exactly 4 digits, a dash and a two-digit month 01–12
   (`2026-13`, `2026-1`, blank, "December 2026") returns an empty report: 0 families served, every area
   0, every item 0, no families listed. A report never throws and never changes anything.
2. For every family in registration order, it finds whether that family has a ration with
   `ration.date.slice(0, 7) === month`. If yes, families served goes up by 1 and that family's area goes
   up by 1; if no and the family is `eligible`, its CNIC is added to `notServed`. Review and
   not-eligible families are never listed.
3. For every ration whose date is in the month, it adds the ration's stored `package` numbers to
   `stockUsed`. The stored package is the truth of what was given; the report never re-runs
   `getPackage` on the family's current size.
4. It returns fresh objects built from `AREAS` and `ITEMS`, so a caller cannot change the desk's data.

`getMonthlyReportCsv(month)` asks `getMonthlyReport` for the figures, then writes the rows in the fixed
order: header, one Summary row, five By area rows in `AREAS` order, five Stock used rows in `ITEMS`
order, then one Not served row per CNIC in `notServed` order. For a not-served CNIC it looks up the
family with `getFamily`, writes `"Name (masked CNIC)"` in Item and the area in Value, and never writes
the full CNIC. An invalid month mirrors the empty report (all zeros, no not-served rows); the screen
refuses such a month before asking for a CSV.

## 5. Screens
Route `/report`. A month box (text, hint "Like 2026-12.", starting at the current month worked out in the
page, never in the rules), a **Show report** button and one message area. A month that is not
`YYYY-MM` with a real month number shows `Month must be a real month like 2026-12.` and no figures.
Otherwise the page shows:
- `Families served: 2`.
- A **By area** table with all five areas and their counts, 0 included.
- A **Stock used** table with all five items, their unit and the amount, 0 included.
- A **Not served** list in registration order, each line `Name — masked CNIC — area` (for example
  `Imran Ali — 42101-*******-3 — Orangi`), or `Every eligible family got ration this month.`
- A **Download CSV** button that writes `getMonthlyReportCsv(month).text` as a download named
  `ration-report-2026-12.csv`.

The page loads the saved object under the shared key `ration-desk`, calls `createRationDesk(saved)` and
only reads: it never saves, so opening a report changes nothing. The full CNIC is never on the screen;
the list uses `maskCnic()`.

## 6. Test plan
All tests live in `tests/04-monthly-report.test.ts`. The spec has 28 acceptance criteria (R22-a to
R26-d); each has exactly one test with its id in the name. R25-f is checked through the CSV, so its test
is written with the R26 batch but still counts as R25-f's test.

| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a an empty month reports all zeros | R22-a | tests/04-monthly-report.test.ts |
| R22-b one ration is one family served | R22-b | tests/04-monthly-report.test.ts |
| R22-c three December rations are three families | R22-c | tests/04-monthly-report.test.ts |
| R22-d only the month on the ration date counts | R22-d | tests/04-monthly-report.test.ts |
| R22-e November and December each report one | R22-e | tests/04-monthly-report.test.ts |
| R22-f 2026-13 gives an empty report | R22-f | tests/04-monthly-report.test.ts |
| R22-g 2026-1 gives an empty report | R22-g | tests/04-monthly-report.test.ts |
| R22-h a report changes nothing | R22-h | tests/04-monthly-report.test.ts |
| R23-a two Orangi and one Korangi count in their areas | R23-a | tests/04-monthly-report.test.ts |
| R23-b one family in each area gives one everywhere | R23-b | tests/04-monthly-report.test.ts |
| R23-c the five areas add up to families served | R23-c | tests/04-monthly-report.test.ts |
| R23-d a December ration is not in the November report | R23-d | tests/04-monthly-report.test.ts |
| R24-a a small package uses 10/5/2/2/2 | R24-a | tests/04-monthly-report.test.ts |
| R24-b a large package uses 20/10/4/4/4 | R24-b | tests/04-monthly-report.test.ts |
| R24-c two small and one large use 40/20/8/8/8 | R24-c | tests/04-monthly-report.test.ts |
| R24-d December and January keep separate totals | R24-d | tests/04-monthly-report.test.ts |
| R24-e 3 members use the small package | R24-e | tests/04-monthly-report.test.ts |
| R24-f 6 members use the large package | R24-f | tests/04-monthly-report.test.ts |
| R25-a only the eligible family that missed the month is listed | R25-a | tests/04-monthly-report.test.ts |
| R25-b the list follows registration order | R25-b | tests/04-monthly-report.test.ts |
| R25-c nothing is listed when everyone was served | R25-c | tests/04-monthly-report.test.ts |
| R25-d review and not-eligible families are never listed | R25-d | tests/04-monthly-report.test.ts |
| R25-e a November ration is listed only for December | R25-e | tests/04-monthly-report.test.ts |
| R25-f the CSV shows name, masked CNIC and area | R25-f | tests/04-monthly-report.test.ts |
| R26-a the CSV has the header, summary and all rows | R26-a | tests/04-monthly-report.test.ts |
| R26-b an empty month writes zeros and no Not served rows | R26-b | tests/04-monthly-report.test.ts |
| R26-c a comma in a name is quoted in one cell | R26-c | tests/04-monthly-report.test.ts |
| R26-d the CSV contains no full CNIC | R26-d | tests/04-monthly-report.test.ts |

Each test seeds its data through the real rules (`registerFamily`, `addStock`, `distribute`), never by
writing saved data behind their backs. Accepted distributions check the slip so a stub cannot pass.

## 7. Risks
- The spec has 28 criteria, not more. Every one gets exactly one test; R25-f is tested through the CSV
  because the report data keeps the real CNIC and masking is the display step.
- `getMonthlyReportCsv` is a new contract name. It must not change any existing name or shape, and it is
  recorded in AGENTS.md section 10 in the same task that adds the stub.
- There is no new storage, but old saved data has no `rations` key (Feature 2 data). It must be read as
  no rations: every month reports 0 served and every currently eligible family as not served.
- Families served, by area and not served must come from one walk over the families, or the five area
  numbers can disagree with families served (R23-c). Rations for a CNIC with no family would otherwise
  inflate the count.
- Stock used must sum the ration's stored `package`, not `getPackage(family.members)`: the stored number
  is what actually left the store.
- Area order must come from the exported `AREAS`; a hard-coded different order breaks R23-a and the CSV
  row order. Item order likewise comes from `ITEMS`.
- Month matching is `date.slice(0, 7) === month`, not a date parse; a timezone or `Date` step could move
  a ration into the wrong month.
- An invalid month and a valid month with no rations both return an empty report, so the screen cannot
  tell them apart from the figures. The page checks the `YYYY-MM` shape first and shows the message; the
  rules still return zeros so nothing crashes.
- The CSV must mask with `maskCnic()` and quote fields containing a comma. Tests R25-f, R26-c and R26-d
  check that no full CNIC escapes and that a comma stays one cell.
- The report is read-only. It must return new objects and the page must never call `setItem`; R22-h
  compares `getData()` before and after, and the hand check refreshes the screen.
- There is no UI test library, so the report screen, the invalid-month message, the not-served list and
  the downloaded file name are checked by hand in the browser; the figures are tested on
  `getMonthlyReport` and the CSV on `getMonthlyReportCsv`.
- The screen's default month comes from the browser clock in the page only. The rules never read the
  clock, so a report is always for the month asked for.
