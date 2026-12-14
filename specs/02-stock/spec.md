# Spec: Stock

- Feature: 02 Stock
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The desk keeps its ration in a store, but nobody knows how much is left until the bags run out on
distribution day. This feature lets a volunteer add stock when it arrives, shows how much of each
item is left, warns about items that are running low, and keeps every stock number at 0 or more.
Feature 3 (Distribution) takes ration out of this stock.

## 2. User stories
- As a volunteer, I want to add the stock that arrives, so that the desk knows how much ration we have.
- As a volunteer, I want to see how much of each item is left, so that I can tell what is missing.
- As a volunteer, I want a clear warning when an item is running low, so that we can buy it before distribution day.
- As a volunteer, I want a wrong quantity refused with a clear message, so that the stock numbers stay true.

## 3. Rules
- R11: The desk keeps exactly five items: flour (kg), rice (kg), sugar (kg), oil (litres) and daal (kg).
  Stock for every item starts at 0. A volunteer cannot add a sixth item.
- R12: A volunteer adds stock when it arrives. The quantity must be a whole number above 0 (1, 2, 5...).
  0, negative numbers and decimals like 2.5 are refused, and the stock stays exactly as it was.
- R13: Each family gets one package, chosen by the number of family members (the package is handed out in
  Feature 3; the sizes are defined here):

  | Package | Family size | Flour | Rice | Sugar | Oil | Daal |
  |---|---|---|---|---|---|---|
  | Small | 1 to 4 members | 10 | 5 | 2 | 2 | 2 |
  | Large | 5 or more members | 20 | 10 | 4 | 4 | 4 |

- R14: An item is running low when its stock is 10 or less (<= 10), in kg or litres. The screen shows a
  warning for every low item. A stock of 11 or more is not low.
- R15: Stock can never be below 0. In this feature stock only goes up from 0, so a refused add leaves the
  stock exactly as it was. Taking stock out belongs to Feature 3, which must refuse before stock would go
  below 0.

## 4. Acceptance criteria
- R11-a: Given a new desk, when the volunteer opens the stock screen, then flour, rice, sugar, oil and daal each show 0, and oil is shown in litres while the other four are shown in kg.
- R11-b: Given flour is 5 and rice is 0, when the volunteer adds 10 kg of rice, then rice is 10 and flour stays 5 (each item is kept apart).
- R11-c: Given the five items, when a volunteer tries to add stock to "milk", then it is refused with a clear message and every item stays as it was.
- R12-a: Given flour is 0, when the volunteer adds 10 kg, then flour is 10.
- R12-b: Given rice is 5, when the volunteer adds 1 kg, then rice is 6 (the smallest quantity accepted).
- R12-c: Given rice is 5, when the volunteer adds 100 kg, then rice is 105 (there is no upper limit).
- R12-d: Given rice is 5, when the volunteer adds 0, then it is refused with a clear message and rice stays 5.
- R12-e: Given rice is 5, when the volunteer adds -3, then it is refused with a clear message and rice stays 5.
- R12-f: Given rice is 5, when the volunteer adds 2.5, then it is refused with a clear message and rice stays 5.
- R13-a: Given a family with 1 member, when its package is chosen, then it is Small: flour 10, rice 5, sugar 2, oil 2, daal 2.
- R13-b: Given a family with 4 members, when its package is chosen, then it is Small (4 is the top of the small range).
- R13-c: Given a family with 5 members, when its package is chosen, then it is Large: flour 20, rice 10, sugar 4, oil 4, daal 4 (5 is the first large family).
- R13-d: Given a family with 20 members, when its package is chosen, then it is Large.
- R14-a: Given flour is 10, when low stock is checked, then flour is shown as running low (10 is at the limit).
- R14-b: Given flour is 9, when low stock is checked, then flour is shown as running low (9 is just below the limit).
- R14-c: Given flour is 11, when low stock is checked, then flour is not shown as running low (11 is just above the limit).
- R14-d: Given flour is 0, when low stock is checked, then flour is shown as running low.
- R14-e: Given oil is 10 litres, when low stock is checked, then oil is shown as running low (the limit applies to litres as well as kg).
- R14-f: Given flour 5, rice 25, sugar 10, oil 11 and daal 0, when low stock is checked, then the warning lists flour, sugar and daal only, in the fixed item order (flour, rice, sugar, oil, daal).
- R14-g: Given all five items are 10 or less, when low stock is checked, then all five items are shown as running low.
- R15-a: Given a new desk, when the volunteer opens the stock screen, then every item is exactly 0 and no item shows a number below 0.
- R15-b: Given rice is 3, when the volunteer adds -1 and it is refused, then rice stays 3 (the stock never goes below 0).
- R15-c: Given flour is 0, when the volunteer adds 0 and it is refused, then flour stays 0.
- R15-d: Given oil is 0, when the volunteer adds 2.5 and it is refused, then oil stays 0.

## 5. Edge cases
- A refused quantity (0, negative, decimal) changes nothing and uses up nothing; the same quantity can be added correctly afterwards.
- A quantity that is not a number at all (for example text or a blank box) is refused with the same clear message.
- A very large whole number (for example 999999) is accepted; there is no maximum.
- Stock starts at 0, so on a new desk all five items are shown as running low until stock arrives.
- Adding stock to one item never changes any other item.
- The five items and their units are fixed. A name outside the five is refused; it never creates a new item.
- The low-stock warning lists every low item, in the fixed item order: flour, rice, sugar, oil, daal.
- Spare stock is not a problem: 11 or more is not low, however high it goes.

## 6. Not included
- Taking stock out and handing out packages (Feature 3).
- Changing the five items, their units, or the package sizes.
- A maximum stock level, expiry dates, suppliers, batches or stock counts.
- The monthly report of how much stock was used (Feature 4).
- Printing, SMS or WhatsApp warnings.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| From what number is an item running low? | 10 or less (<= 10), in kg or litres, for every item. 11 or more is not low. |
| Which numbers can be added to stock? | Only positive whole numbers (1, 2, 5...). 0, negative numbers and decimals like 2.5 are refused and the stock does not change. |

## 8. Change log
- v1 (2026-12-13): first version
