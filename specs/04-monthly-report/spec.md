# Spec: Monthly report

- Feature: 04 Monthly report
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
At the end of the month nobody knows how many families the desk helped, which areas were covered,
how much ration left the store, or which eligible families missed out. This feature makes one report
for one month: families served, families served in each area, ration used per item, and the eligible
families that did not get ration. A volunteer can download the same report as a CSV for the record.

## 2. User stories
- As a volunteer, I want the number of families served in a month, so that the desk can tell how many it helped.
- As a supervisor, I want the families served in each area, so that I can see which areas were covered.
- As a supervisor, I want how much of each item was used, so that I can check the store and plan buying.
- As a volunteer, I want the eligible families that did not get ration, so that they can be followed up next month.
- As a volunteer, I want to download the report as a CSV, so that the desk has a file to keep and share.
- As a volunteer, I want only masked CNICs in the report, so that a family's identity is protected.

## 3. Rules
- R22: The report is made for one month, written as 4 digits, a dash, then 2 digits (2026-12). A ration
  belongs to the month of the date typed with it: 2026-12-14 is December 2026, even if the ration was
  entered later. Families served is how many families got ration in that month (R18 makes it once per
  family); a month with no rations shows 0. A month that is not a real month (2026-13, 2026-1, a blank)
  is refused by the screen with a clear message, and the report data for it comes back empty: 0 families
  served, every area 0, every item 0 and no families listed. Making a report changes nothing.
- R23: For each of the five areas, the report shows how many families served that month live in that
  area, including every area with 0, in the fixed order Naya Nazimabad, Orangi, Korangi, Lyari, Malir.
  A family counts in the area written when it was registered. The five area numbers add up to families
  served in R22.
- R24: For each of the five items, the report shows how much was used in that month: the sum of the
  packages of every ration in the month, in kg for flour, rice, sugar and daal, and in litres for oil.
  An item nobody used shows 0. A small package adds flour 10, rice 5, sugar 2, oil 2, daal 2; a large
  package adds 20, 10, 4, 4, 4.
- R25: The report lists every eligible family that did not get ration in that month, in the order the
  families were registered. Review and not-eligible families are never listed. A family served in
  another month is still listed for a month it missed. If every eligible family was served, the list is
  empty. On the screen and in the CSV each family shows its name, masked CNIC (42101-*******-1) and
  area; the report data keeps the CNIC so the name and area can be found, but the full CNIC is never
  shown or downloaded.
- R26: The report can be downloaded as a CSV file named like ration-report-2026-12.csv. It has a header
  row Section,Item,Value and the same figures as the screen: a Summary row for families served, five By
  area rows in the fixed area order, five Stock used rows (item with its unit) and one Not served row
  for each family ("Name (masked CNIC)" in Item, area in Value). A month with no families not served
  has no Not served rows. A value containing a comma is wrapped in quotes, so Excel reads it as one
  cell. No full CNIC ever appears in the file.

## 4. Acceptance criteria
- R22-a: Given a new desk with no families and no rations, when the report for 2026-12 is made, then families served is 0, every area is 0, every item is 0 and the not-served list is empty.
- R22-b: Given eligible Ayesha Bibi got ration on 2026-12-14, when the report for 2026-12 is made, then families served is 1.
- R22-c: Given three eligible families got ration on 2026-12-02, 2026-12-03 and 2026-12-31, when the report for 2026-12 is made, then families served is 3.
- R22-d: Given eligible families got ration on 2026-11-30, 2026-12-01, 2026-12-31 and 2027-01-01, when the report for 2026-12 is made, then families served is 2 (only the two December rations).
- R22-e: Given eligible Fatima Noor got ration on 2026-11-20 and eligible Imran Ali got ration on 2026-12-20, when the reports for 2026-11 and 2026-12 are made, then each report has families served 1.
- R22-f: Given some rations, when the report for "2026-13" is made, then families served is 0, every area is 0, every item is 0 and the not-served list is empty.
- R22-g: Given some rations, when the report for "2026-1" is made, then it is empty in the same way (the month needs two digits).
- R22-h: Given families, stock and rations, when a report is made, then the family list, the stock and the rations are exactly as they were (a report changes nothing).
- R23-a: Given Ayesha Bibi and Hina Raza (both eligible, Orangi) and Fatima Noor (eligible, Korangi) got ration in 2026-12, when the report for 2026-12 is made, then by area is Naya Nazimabad 0, Orangi 2, Korangi 1, Lyari 0 and Malir 0 (the fixed order).
- R23-b: Given one eligible family in each of the five areas got ration in 2026-12, when the report is made, then each of the five areas shows 1.
- R23-c: Given four families served in 2026-12 from Orangi (2), Korangi (1) and Malir (1), when the report is made, then the five area counts add up to 4, the families served.
- R23-d: Given eligible Fatima Noor (Lyari) got ration only on 2026-12-20, when the report for 2026-11 is made, then families served is 0 and Lyari is 0.
- R24-a: Given a 4-member family got a small package in 2026-12, when the report is made, then stock used is flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg.
- R24-b: Given a 5-member family got a large package in 2026-12, when the report is made, then stock used is flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres and daal 4 kg.
- R24-c: Given two small packages and one large package were given in 2026-12, when the report is made, then stock used is flour 40 kg, rice 20 kg, sugar 8 kg, oil 8 litres and daal 8 kg.
- R24-d: Given one small package was given in December 2026 and one large package in January 2027, when each month is reported, then December used flour 10 kg and January used flour 20 kg (each month keeps its own total).
- R24-e: Given a 3-member family got a small package in 2026-12, when the report is made, then stock used is flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg (3 members is just below the 4/5 boundary).
- R24-f: Given a 6-member family got a large package in 2026-12, when the report is made, then stock used is flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres and daal 4 kg (6 members is just above it).
- R25-a: Given Ayesha Bibi (eligible) got ration in 2026-12, Fatima Noor (eligible) did not, Bilal Khan is review and Sana Malik is not eligible, when the report for 2026-12 is made, then the not-served list holds only Fatima Noor's CNIC 42101-2222222-2.
- R25-b: Given eligible Fatima Noor was registered before eligible Imran Ali and neither got ration in 2026-12, when the report for 2026-12 is made, then the list is Fatima's CNIC 42101-2222222-2, then Imran's CNIC 42101-3333333-3 (registration order).
- R25-c: Given every eligible family got ration in 2026-12, when the report for 2026-12 is made, then the not-served list is empty.
- R25-d: Given only review Bilal Khan and not-eligible Sana Malik are registered and no ration was given, when the report for 2026-12 is made, then the not-served list is empty (they are never listed).
- R25-e: Given eligible Fatima Noor got ration on 2026-11-20 and not in December, when the reports for 2026-11 and 2026-12 are made, then she is not listed for November and she is listed for December.
- R25-f: Given Fatima Noor did not get ration and her CNIC is 42101-2222222-2, when the screen or the CSV shows her, then it shows Fatima Noor, her area and 42101-*******-2, never the full CNIC.
- R26-a: Given two families served and one not served in 2026-12, when the CSV is downloaded, then the file is ration-report-2026-12.csv, the first row is Section,Item,Value, there is one Summary row with 2, five By area rows, five Stock used rows and one Not served row.
- R26-b: Given a new desk with no families and no rations, when the December 2026 CSV is downloaded, then the Summary row is 0, every area row is 0, every stock row is 0 and there are no Not served rows.
- R26-c: Given a not-served family named "Ayesha, Bibi", when the CSV is downloaded, then the name in that row is wrapped in quotes so Excel reads "Ayesha, Bibi" as one cell.
- R26-d: Given any month with families not served, when the CSV is downloaded, then every CNIC in it is masked like 42101-*******-1 and the file contains no full CNIC.

## 5. Edge cases
- Saved data from before this feature has no rations, so every month reports 0 families served and every currently eligible family as not served.
- There is no registration date on a family. For an old month, every family that is eligible now is checked, even if it was registered later (client's answer).
- A family can get ration only once a month (R18), so no family is counted twice; the report relies on that.
- Making the report never changes the saved data: no stock, no rations, no families, no slips.
- The five areas are always Naya Nazimabad, Orangi, Korangi, Lyari, Malir in that order, and the five items are always flour, rice, sugar, oil, daal in that order, with 0 where nothing happened.
- A month far in the past or future (2020-01, 2030-12) is reported like any real month.
- A backdated ration is counted in the month written on it, not in the month it was entered.
- A blank month, 2026-13, 2026-00, 2026-1 and "December 2026" are not real months: the screen refuses them with a clear message and the report data comes back empty.
- An empty not-served list means the CSV has no Not served rows, not a blank row.
- A name or area with a comma (for example Ayesha, Bibi) is quoted in the CSV; a normal name with a full stop is not.
- The masked CNIC keeps the first 5 digits and the last digit only (42101-*******-2); a value that is not a CNIC is shown as *****, so no other text escapes masking.
- The report is read-only, so two volunteers can open it without changing any saved number.
- The CSV holds the same figures as the screen for the same month; it is never a different set of numbers.

## 6. Not included
- Reports for a year, a quarter, a custom date range, or several months compared side by side.
- Charts, graphs or printed pages.
- Changing, cancelling or deleting a ration after the month is over.
- Emailing the report, sending it on WhatsApp, or uploading it anywhere.
- A registration date on families, so a past month is judged with today's eligible families (client's answer).
- Per-family ration history or a receipt for one family.
- Deciding whether a review family should get ration.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Which month does a ration belong to? | The month of the ration date, for example 2026-12-14 is December 2026, even if it is entered later. |
| What happens for a month that is not real, like 2026-13? | The screen refuses it with a clear message and shows no figures. The report data comes back empty (0 everywhere, no families listed) so nothing crashes. |
| Should a family registered later appear in an old month? | Yes. No registration date is stored, so every eligible family without ration in that month is listed. |
| How is the CSV laid out? | Three columns Section,Item,Value: Summary | Families served, five By area rows, five Stock used rows, then Not served rows with "Name (masked CNIC)" and the area. |
| How is a family that did not get ration shown? | Name, masked CNIC and area, for example Ayesha Bibi — 42101-*******-1 — Orangi, on the screen and in the CSV. The full CNIC is never shown. |

## 8. Change log
- v1 (2026-12-14): first version
