# Plan: Stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep the stock in the same saved desk object as the families, as a whole number per item that starts
at 0. Build small pure helpers in `lib/ration-desk.ts`: one checks and adds stock, one returns a copy
of the five counts, one lists the low items, and one gives the package for a family size (R13, used by
Feature 3 later). Every function validates first and changes nothing when it refuses. The screen is a
small form (item, quantity, Add) with one message area and a table of the five items with a low warning;
it reads and saves the whole object in the browser, so the families from Feature 1 stay in place.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | stock inside the desk: addStock, getStock, getLowStockItems, getPackage; restore stock from saved data |
| tests/02-stock.test.ts | new | 24 tests, one for every acceptance criterion R11-a to R15-d, plus 1 edge-case test for saved data with no stock |
| app/stock/page.tsx | new | add-stock form, one message area, table of the five items with units and low warnings |
| app/page.tsx | changed | link to the Stock screen |
| AGENTS.md | changed | record getPackage in section 10 as a new contract name |

## 3. Data
Add one key to the saved object; the families key from Feature 1 stays as it is.
```
{ families: [ ... ],
  stock: { flour: 12, rice: 5, sugar: 0, oil: 10, daal: 2 } }
```
`createRationDesk()` with no data starts every item at 0. `createRationDesk(saved)` continues from the
saved object: a missing `stock` key, a missing item, or a saved number that is not a whole number of 0
or more is read as 0, so the desk opens on 0 and never shows below 0 (R11, R15). The screen saves the
whole object, so adding stock never drops the families.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| addStock(item, quantity) | item text, quantity number | `{ ok: true }` or `{ ok: false, error }` | R11, R12, R15 |
| getStock() | none | `Record<Item, number>`, all five items, a copy | R11, R14 |
| getLowStockItems() | none | `Item[]`, every item with stock 10 or less, in ITEMS order | R14 |
| getPackage(members) | member count | `Record<Item, number>` for one package | R13 |
| createRationDesk(saved?) | saved object or nothing | a desk with its own stock, defaults 0 | R11, R15 |
| getData() | none | the whole saved object, now with stock | saving in the page |

`addStock` checks, in this order: the item is one of the five in `ITEMS`, then the quantity is a whole
number above 0. It collects both problems only if the item is valid; either way a refusal returns one
clear message and leaves every count as it was. Messages stay short and testable by word, for example
"Quantity must be a whole number above 0." and "Item must be one of: flour, rice, sugar, oil, daal."

`getPackage` is the only new exported name. Small is 1 to 4 members, large is 5 or more; it assumes a
member count that registration already allows (1 to 20), so it does not add its own refusal rule.
`distribute` (Feature 3) will call it and is still "Not built yet" in this feature.

## 5. Screens
Route `/stock`. A form with an item dropdown (the five items, each with its unit: flour kg, rice kg,
sugar kg, oil litres, daal kg), a quantity box and an Add button. One message area above the form: the
single error message, or "Added 10 kg of flour. Flour is now 12 kg." Below, a warning line listing every
low item from `getLowStockItems()` in the fixed order, then a table of all five items with name, unit,
stock and a "Running low" mark when stock is 10 or less. The page loads the saved object, calls
`createRationDesk(saved)`, and saves `getData()` after every successful add.

## 6. Test plan
All tests live in `tests/02-stock.test.ts`. The spec has 24 acceptance criteria (R11-a to R15-d); each
has exactly one test.

| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a a new desk shows five items at 0 | R11-a | tests/02-stock.test.ts |
| R11-b adding rice leaves flour alone | R11-b | tests/02-stock.test.ts |
| R11-c an item outside the five is refused | R11-c | tests/02-stock.test.ts |
| R12-a flour 0 plus 10 is 10 | R12-a | tests/02-stock.test.ts |
| R12-b rice 5 plus 1 is 6 | R12-b | tests/02-stock.test.ts |
| R12-c rice 5 plus 100 is 105 | R12-c | tests/02-stock.test.ts |
| R12-d adding 0 is refused and changes nothing | R12-d | tests/02-stock.test.ts |
| R12-e adding -3 is refused and changes nothing | R12-e | tests/02-stock.test.ts |
| R12-f adding 2.5 is refused and changes nothing | R12-f | tests/02-stock.test.ts |
| R13-a 1 member gets the small package | R13-a | tests/02-stock.test.ts |
| R13-b 4 members get the small package | R13-b | tests/02-stock.test.ts |
| R13-c 5 members get the large package | R13-c | tests/02-stock.test.ts |
| R13-d 20 members get the large package | R13-d | tests/02-stock.test.ts |
| R14-a stock 10 is low | R14-a | tests/02-stock.test.ts |
| R14-b stock 9 is low | R14-b | tests/02-stock.test.ts |
| R14-c stock 11 is not low | R14-c | tests/02-stock.test.ts |
| R14-d stock 0 is low | R14-d | tests/02-stock.test.ts |
| R14-e oil 10 litres is low | R14-e | tests/02-stock.test.ts |
| R14-f only low items are listed, in item order | R14-f | tests/02-stock.test.ts |
| R14-g all five low are all listed | R14-g | tests/02-stock.test.ts |
| R15-a a new desk is exactly 0, never below | R15-a | tests/02-stock.test.ts |
| R15-b refused -1 leaves rice at 3 | R15-b | tests/02-stock.test.ts |
| R15-c refused 0 leaves flour at 0 | R15-c | tests/02-stock.test.ts |
| R15-d refused 2.5 leaves oil at 0 | R15-d | tests/02-stock.test.ts |

## 7. Risks
- The spec has 24 criteria, not 27. All 24 get a test; no criterion is added or dropped here.
- `getPackage` is a new contract name. It must not change any existing name or shape, and it is
  recorded in AGENTS.md section 10 in the same task that adds it.
- R15 can only be checked here as "never below 0" and "a refusal changes nothing". The real removal
  of stock and its refusal belong to Feature 3 (R19).
- Old saved data has no `stock` key. Restoring must default every item to 0 without crashing, and the
  stock page must save the whole object so it never erases families.
- The 10/11 boundary is easy to get wrong; tests must sit on 9, 10 and 11, and both 0 and a high
  number. The low list order follows `ITEMS` so tests can compare the array exactly.
- Units are only labels on the screen (kg, litres); stock numbers have no unit in the saved data.
- There is no UI test library, so the screen's table and warnings are checked by hand in the browser;
  R14 is tested on `getLowStockItems()`, not on the page.
- `getStock()` must return a copy, or a caller could change the desk's stock by accident.
