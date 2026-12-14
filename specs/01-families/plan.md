# Plan: Register families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Put every check in `lib/ration-desk.ts` as small pure helpers, wired together inside `createRationDesk`.
Registering collects every problem first, then either saves the family with its status or returns one
message listing all problems (R10). Status comes from exact `income / members`, compared with 8000 and
12000, never rounded (R8). `maskCnic` is a pure string function; the page uses it everywhere a CNIC
appears (R9). The screen is a form plus a list, and it saves `getData()` in the browser. Tests are
written one rule group at a time, before the code for that group.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | createRationDesk: validation, duplicate check, status, save and read; maskCnic |
| tests/01-families.test.ts | new | 46 tests, one for every acceptance criterion R1-a to R10-c |
| app/families/page.tsx | new | register form, one message area, list of families with masked CNIC and status |
| app/page.tsx | changed | link to the Families screen |

## 3. Data
Only families for this feature; later features add their own keys to the same object.
```
{ families: [
    { name: "Ayesha Bibi", cnic: "42101-1234567-1", phone: "03001234567",
      area: "Orangi", members: 4, income: 20000, status: "eligible" }
  ] }
```
`createRationDesk()` with no data starts with an empty list. `createRationDesk(saved)` continues from
the saved object and must not crash if `families` is missing.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| registerFamily(input) | name, cnic, phone, area, members, income | { ok: true, status } or { ok: false, error } | R1–R8, R10 |
| getFamily(cnic) | CNIC text | the saved family, or undefined | R7, R9 |
| getData() | none | the whole saved object | saving in the page |
| maskCnic(cnic) | CNIC text | masked text, e.g. 42101-*******-1 | R9 |
| createRationDesk(saved?) | saved object or nothing | a desk with its own data | R1–R10 |

Checks run in this order and all problems are collected into one message: name, CNIC, phone, area,
members, income, duplicate CNIC. The other desk functions stay "not built yet" until their own feature.

## 5. Screens
Route `/families`. A form: name, CNIC, phone, area (dropdown of the 5 areas), members, income, and a
Register button. One message area above the form: a single message listing every problem, or the result
of the last registration. Below, a table of registered families: name, masked CNIC, area, members,
income and a status badge (eligible / review / not eligible), newest last. Families are written to
localStorage after every successful registration and read back when the page loads.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a saves the family as eligible | R1-a | tests/01-families.test.ts |
| R1-b empty name is refused | R1-b | tests/01-families.test.ts |
| R1-c spaces-only name is refused | R1-c | tests/01-families.test.ts |
| R2-a CNIC 42101-1234567-1 is accepted | R2-a | tests/01-families.test.ts |
| R2-b CNIC without dashes is refused | R2-b | tests/01-families.test.ts |
| R2-c first part with 4 digits is refused | R2-c | tests/01-families.test.ts |
| R2-d first part with 6 digits is refused | R2-d | tests/01-families.test.ts |
| R2-e middle with 6 digits is refused | R2-e | tests/01-families.test.ts |
| R2-f middle with 8 digits is refused | R2-f | tests/01-families.test.ts |
| R2-g two digits at the end are refused | R2-g | tests/01-families.test.ts |
| R2-h a letter in the CNIC is refused | R2-h | tests/01-families.test.ts |
| R3-a 11-digit phone starting 03 is accepted | R3-a | tests/01-families.test.ts |
| R3-b 10-digit phone is refused | R3-b | tests/01-families.test.ts |
| R3-c 12-digit phone is refused | R3-c | tests/01-families.test.ts |
| R3-d phone starting 04 is refused | R3-d | tests/01-families.test.ts |
| R3-e phone with a letter is refused | R3-e | tests/01-families.test.ts |
| R4-a each of the 5 areas is accepted | R4-a | tests/01-families.test.ts |
| R4-b area outside the list is refused | R4-b | tests/01-families.test.ts |
| R4-c area with wrong case is refused | R4-c | tests/01-families.test.ts |
| R4-d area with an extra space is accepted | R4-d | tests/01-families.test.ts |
| R5-a 1 member is accepted | R5-a | tests/01-families.test.ts |
| R5-b 20 members are accepted | R5-b | tests/01-families.test.ts |
| R5-c 0 members is refused | R5-c | tests/01-families.test.ts |
| R5-d 21 members is refused | R5-d | tests/01-families.test.ts |
| R5-e 2.5 members is refused | R5-e | tests/01-families.test.ts |
| R6-a income 0 is accepted as eligible | R6-a | tests/01-families.test.ts |
| R6-b income 160000 is accepted | R6-b | tests/01-families.test.ts |
| R6-c income 25000.5 is refused | R6-c | tests/01-families.test.ts |
| R6-d income -500 is refused | R6-d | tests/01-families.test.ts |
| R7-a the same CNIC twice is refused | R7-a | tests/01-families.test.ts |
| R7-b same name, new CNIC is accepted | R7-b | tests/01-families.test.ts |
| R8-a 8000 per person is eligible | R8-a | tests/01-families.test.ts |
| R8-b 7999 per person is eligible | R8-b | tests/01-families.test.ts |
| R8-c 8001 per person is review | R8-c | tests/01-families.test.ts |
| R8-d 12000 per person is review | R8-d | tests/01-families.test.ts |
| R8-e 11999 per person is review | R8-e | tests/01-families.test.ts |
| R8-f 12001 per person is not eligible | R8-f | tests/01-families.test.ts |
| R8-g 8000.33 per person is review, not rounded | R8-g | tests/01-families.test.ts |
| R8-h 12000.4 per person is not eligible, not rounded | R8-h | tests/01-families.test.ts |
| R8-i 20 members on 8000 per person is eligible | R8-i | tests/01-families.test.ts |
| R9-a a family row shows the masked CNIC | R9-a | tests/01-families.test.ts (plus a browser check) |
| R9-b the duplicate message shows the masked CNIC | R9-b | tests/01-families.test.ts |
| R9-c masking keeps 5 and 1 digits, hides 7 | R9-c | tests/01-families.test.ts |
| R10-a a bad phone saves nothing | R10-a | tests/01-families.test.ts |
| R10-b the same CNIC works after a refusal | R10-b | tests/01-families.test.ts |
| R10-c two problems give one message and save nothing | R10-c | tests/01-families.test.ts |

## 7. Risks
- No UI test library is installed, so R9-a is checked by a test on the masked text plus a manual browser
  check. Adding a library needs the client's permission first.
- R1-a and R6-a need the status, so those two tests stay red until the status task is done. That is
  expected; do not weaken them.
- Exact division: compare the plain division result, never Math.round. 24001 / 3 is 8000.33 and must
  stay review; 120004 / 10 is 12000.4 and must stay not eligible.
- The list must be filled after the page loads, or the saved data and the first screen disagree.
- Saved data is `unknown`: a desk restored from an old or broken object must still open.
- One message with every problem needs a fixed field order, or the message text is hard to test.
