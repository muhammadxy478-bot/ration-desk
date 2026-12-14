# Plan: Distribution day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Build `distribute(cnic, date)` inside `lib/ration-desk.ts`: check the date, find the family, refuse a
review or not-eligible family, refuse a second ration in the same month, compare the whole package
with the stock, then take the stock off, make the slip and record the ration. Rations live in a new
`rations` key next to `families` and `stock` in the saved object, so the once-a-month check and the
slip counter survive a refresh and Feature 4 can read them. The screen is a small form (CNIC, date,
Give ration) with one message area, the slip and package after success, and the five-item stock table.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | distribute (R16–R21), restore rations from saved data, slip counter, real-date check |
| tests/03-distribution.test.ts | new | 29 tests: one for every acceptance criterion (25) plus 4 edge tests |
| app/distribution/page.tsx | new | CNIC and date form, one message area, slip and package, stock table with low marks |
| app/page.tsx | changed | link to the Distribution screen |

The contract already has `distribute(cnic, date): Result<{ slip; package }>`, so no name or shape changes
and AGENTS.md section 10 stays as it is.

## 3. Data
Add one key to the saved object; `families` and `stock` from Features 1 and 2 stay as they are.
```
{ families: [ ... ],
  stock: { flour: 12, rice: 5, sugar: 0, oil: 10, daal: 2 },
  rations: [
    { slip: "2026-12-001", date: "2026-12-14", cnic: "42101-1234567-1",
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } }
  ] }
```
`createRationDesk()` with no data starts with `rations: []`. Saved data restores the list: `readRations`
keeps only entries that have text slip, date and cnic and a whole package of 0 or more for the five
items; a missing or broken list means `[]`. The package is stored with the ration so Feature 4 can add
up what was used without re-deciding the package, and the slip stays as the proof it was.

Slips are not stored in a counter; the next number is one more than the rations already recorded in
that month (`date.slice(0, 7)` equals the month), written with 3 digits. Restoring rations therefore
restores the counter, and a month that has no rations starts at 001.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| distribute(cnic, date) | CNIC text, date like "2026-12-14" | `{ ok: true, slip, package }` or `{ ok: false, error }` | R16–R21 |
| createRationDesk(saved?) | saved object or nothing | a desk with its own families, stock, rations | R18, R21 |
| getData() | none | the whole saved object, now with rations | saving in the page |
| getPackage(members) | member count | the small or large package (already built) | R19 |

`distribute` checks in the fixed order from the spec, and returns at the first problem:
1. the date is real: exactly `YYYY-MM-DD` and an existing calendar day (checked with UTC parts, so no
   timezone shifts) — else "Date must be a real date like 2026-12-14.";
2. `findFamily(cnic.trim())` finds the family — else "This CNIC is not registered.";
3. status is `eligible` — review gets "This family is on review. A supervisor must check it first.";
   not eligible gets "This family is not eligible for ration.";
4. no recorded ration for that cnic in that month — else "This family already got ration this month.";
5. `ITEMS.filter((item) => stock[item] < pkg[item])` is empty — else
   "Not enough stock: flour, rice." with the short items in `ITEMS` order.

Only after all five checks does it change anything: subtract each package number from the stock, make
the slip, push the ration and return the slip and a copy of the package. A refusal returns before any
change, so stock, rations and slip numbers stay exactly as they were.

## 5. Screens
Route `/distribution`. A form with a CNIC box, a date box that starts at today's date (worked out in
the page, never in the rules) and a **Give ration** button. One message area above the form shows the
single error message, or on success: "Gave the small package to Ayesha Bibi. Slip 2026-12-001." with
the five package numbers and units. Below it, the same five-item stock table as the Stock screen:
name, unit, stock, and "Running low" / "OK" for every item at 10 or less, with the low warning line.
The page loads the saved object, calls `createRationDesk(saved)`, and saves `getData()` after every
accepted ration. No full CNIC is shown: the messages use the family name, never the CNIC.

## 6. Test plan
All tests live in `tests/03-distribution.test.ts`. The spec has 25 acceptance criteria; each has
exactly one test, plus 4 edge tests from section 5 of the spec.

| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a an eligible family gets ration | R16-a | tests/03-distribution.test.ts |
| R16-b a review family is refused | R16-b | tests/03-distribution.test.ts |
| R16-c a not-eligible family is refused | R16-c | tests/03-distribution.test.ts |
| R17-a an unregistered CNIC is refused | R17-a | tests/03-distribution.test.ts |
| R18-a a second ration in the same month is refused | R18-a | tests/03-distribution.test.ts |
| R18-b the 1st and the 31st are the same month | R18-b | tests/03-distribution.test.ts |
| R18-c 31 December then 1 January is accepted | R18-c | tests/03-distribution.test.ts |
| R18-d a refused short stock does not use up the month | R18-d | tests/03-distribution.test.ts |
| R18-e 2026-02-30 is refused | R18-e | tests/03-distribution.test.ts |
| R18-f 14-12-2026 is refused | R18-f | tests/03-distribution.test.ts |
| R19-a exactly enough stock is accepted | R19-a | tests/03-distribution.test.ts |
| R19-b flour 9 is refused | R19-b | tests/03-distribution.test.ts |
| R19-c flour 11 leaves 1 | R19-c | tests/03-distribution.test.ts |
| R19-d all five short items are named in order | R19-d | tests/03-distribution.test.ts |
| R19-e sugar 3 is refused and sugar is named | R19-e | tests/03-distribution.test.ts |
| R19-f 4 members take the small package from large stock | R19-f | tests/03-distribution.test.ts |
| R19-g 5 members need 20 flour | R19-g | tests/03-distribution.test.ts |
| R20-a the small package comes off every item | R20-a | tests/03-distribution.test.ts |
| R20-b the large package comes off every item | R20-b | tests/03-distribution.test.ts |
| R20-c the stock can end at exactly 0 | R20-c | tests/03-distribution.test.ts |
| R21-a the first slip is 2026-12-001 | R21-a | tests/03-distribution.test.ts |
| R21-b the next slip is 2026-12-002 | R21-b | tests/03-distribution.test.ts |
| R21-c January starts again at 2027-01-001 | R21-c | tests/03-distribution.test.ts |
| R21-d a refusal uses no number | R21-d | tests/03-distribution.test.ts |
| R21-e a backdated ration continues its own month | R21-e | tests/03-distribution.test.ts |
| Edge: spaces around a registered CNIC are ignored | R17 edge | tests/03-distribution.test.ts |
| Edge: 2028-02-29 is real and 2027-02-29 is not | R18 edge | tests/03-distribution.test.ts |
| Edge: 2026-1-5 is refused | R18 edge | tests/03-distribution.test.ts |
| Edge: two families on one day get 001 and 002 | R20, R21 edge | tests/03-distribution.test.ts |

## 7. Risks
- The check order is easy to get wrong, and a hidden test will see a different message. The tests cover
  each refusal alone and the edge test for 2026-1-5 with an unregistered CNIC checks "date first".
- Date checking can shift by a day if local time is used. `isRealDate` compares UTC parts only.
- The once-a-month check must compare the month `date.slice(0, 7)`, not the whole date, or 1 December
  and 31 December would both be allowed.
- A partial `distribute` that returns `ok` early would let accepted tests pass for the wrong reason, so
  every accepted test, including R16-a, also checks the slip and the stock change.
- The slip counter comes from the saved rations. If old saved data has no `rations` key the desk starts
  with none, and the next slip is 001; the page saves the whole object so families and stock are kept.
- Short-stock detection must use `stock[item] < pkg[item]` and list items in `ITEMS` order, or the
  message order breaks the test.
- The Distribution page shares the storage key `ration-desk` with the Stock page. Feature 1 task 23
  (families refresh) must use the same key or the screens will overwrite each other.
- There is no UI test library, so the screen, the slip and the refusal messages are checked by hand
  in the browser; the rules are tested on `distribute`.
