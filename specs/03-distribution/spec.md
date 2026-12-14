# Spec: Distribution day

- Feature: 03 Distribution
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
On distribution day a volunteer types a family's CNIC, and the desk decides whether that family may
collect ration today. Only eligible families may, only once a calendar month, and only when the stock
covers the whole package for the family's size. Every ration gets a slip number as proof, and the
stock goes down by the package. Refused families are told why in plain words, and nothing changes.

## 2. User stories
- As a volunteer, I want the desk to refuse review and not-eligible families, so that ration goes only to families that qualify.
- As a volunteer, I want an unknown CNIC refused, so that no ration leaves the store for someone who is not registered.
- As a volunteer, I want a family served only once a month, so that nobody collects twice.
- As a volunteer, I want the package for the family's size, so that a large family gets enough.
- As a volunteer, I want the whole ration refused when stock is short, so that the stock numbers stay true and no family gets half a package.
- As a volunteer, I want a slip number for every ration, so that the family has proof and the desk can check later.
- As a supervisor, I want the stock to show the truth after each ration, so that I know what is left.

## 3. Rules
- R16: Only eligible families get ration. A review family and a not-eligible family are refused with a
  clear message, and nothing changes: no ration is recorded, no slip is made and no stock leaves.
- R17: A CNIC that is not registered is refused with a clear message, and nothing changes. The CNIC
  typed on this screen is matched as registered, spaces around it ignored.
- R18: A family gets ration only once in a calendar month. The month is taken from the date typed with
  the ration (2026-12-14 belongs to December 2026), so 2026-12-01 and 2026-12-31 are the same month and
  2027-01-01 is a new month. A family that already got ration in that month is refused, and nothing
  changes. The date must be a real calendar date written as 4 digits, dash, 2 digits, dash, 2 digits
  (2026-12-14); anything else is refused with a clear message before any other check.
- R19: The family gets the package for its size from R13: small (1 to 4 members) 10 flour, 5 rice,
  2 sugar, 2 oil, 2 daal; large (5 or more members) 20 flour, 10 rice, 4 sugar, 4 oil, 4 daal. If any
  item in that package is more than the stock, the ration is refused, the message names the short
  items in the fixed item order (flour, rice, sugar, oil, daal), and nothing changes. Exactly enough
  stock is enough.
- R20: A ration that is given reduces the stock by the whole package, item by item, and never below 0.
  Every item in the package goes down; no other number changes.
- R21: Every ration that is given gets a slip number. It is the month written as YYYY-MM, a dash, then
  the number of rations already given in that month plus one, written with 3 digits (001). The first
  ration of December 2026 is 2026-12-001, the next is 2026-12-002, and each month starts again at 001.
  A refused ration gets no slip and does not use up a number. The number grows past 999 if needed.
- Check order: the desk looks at the date first, then whether the CNIC is registered, then the family's
  status, then whether the family already got ration this month, and last the stock. The volunteer sees
  one clear message for the first problem only, so the same input always gives the same message.

## 4. Acceptance criteria
- R16-a: Given an eligible family (4 members, income 20000, 5000 per person) and stock of 100 kg flour, 50 kg rice, 20 kg sugar, 20 litres oil and 20 kg daal, when the volunteer gives ration on 2026-12-14, then it is accepted.
- R16-b: Given a review family (3 members, income 30000, 10000 per person, just above 8000 and up to 12000), when the volunteer gives ration with plenty of stock, then it is refused with "This family is on review. A supervisor must check it first.", stock stays the same and no slip is made.
- R16-c: Given a not-eligible family (3 members, income 40000, 13333.33 per person, above 12000), when the volunteer gives ration, then it is refused with "This family is not eligible for ration.", stock stays the same and no slip is made.
- R17-a: Given CNIC 42101-9999999-9 is not registered, when the volunteer gives ration with plenty of stock, then it is refused with "This CNIC is not registered.", stock stays the same and no slip is made.
- R18-a: Given the eligible family got ration on 2026-12-05, when the volunteer gives ration again on 2026-12-20, then it is refused with "This family already got ration this month.", the first slip 2026-12-001 stays, and stock does not change again.
- R18-b: Given the family got ration on 2026-12-01, when the volunteer gives ration on 2026-12-31 (the first and last day of the same month), then it is refused because it is the same month.
- R18-c: Given the family got ration on 2026-12-31, when the volunteer gives ration on 2027-01-01 (the first day of the next month), then it is accepted with slip 2027-01-001.
- R18-d: Given a family was refused on 2026-12-10 because the stock was short, when stock is added and the same family comes back on 2026-12-10, then the ration is accepted (the refusal did not use up the month).
- R18-e: Given the date "2026-02-30" (not a real date), when the volunteer gives ration, then it is refused with "Date must be a real date like 2026-12-14.", stock stays the same and no slip is made.
- R18-f: Given the date "14-12-2026" (wrong order), when the volunteer gives ration, then it is refused with the date message.
- R19-a: Given a 4-member family and stock exactly 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil and 2 kg daal, when the volunteer gives ration, then it is accepted with the small package and every item ends at 0 (exactly enough is enough).
- R19-b: Given a 4-member family and flour 9 kg (one below the small package) with plenty of the other items, when the volunteer gives ration, then it is refused with "Not enough stock: flour.", flour stays 9 kg and no slip is made.
- R19-c: Given a 4-member family and flour 11 kg (one above the small package) with the other items exactly enough, when the volunteer gives ration, then it is accepted and flour is left at 1 kg.
- R19-d: Given a 5-member family and stock 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil and 2 kg daal (a small amount), when the volunteer gives ration, then it is refused with "Not enough stock: flour, rice, sugar, oil, daal." in that order, and every item stays as it was.
- R19-e: Given a 5-member family and stock 20 kg flour, 10 kg rice, 3 kg sugar, 4 litres oil and 4 kg daal, when the volunteer gives ration, then it is refused with "Not enough stock: sugar." and every item stays as it was.
- R19-f: Given a 4-member family (the top of the small range) and stock 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil and 4 kg daal, when the volunteer gives ration, then the small package is given and the stock is left at 10/5/2/2/2.
- R19-g: Given a 5-member family (the first large family) and stock 19 kg flour (one below the large package) with 10 kg rice, 4 kg sugar, 4 litres oil and 4 kg daal, when the volunteer gives ration, then it is refused with "Not enough stock: flour." and flour stays 19 kg.
- R20-a: Given stock 100 kg flour, 50 kg rice, 20 kg sugar, 20 litres oil and 20 kg daal, when a 4-member family is given ration, then the stock becomes 90/45/18/18/18 (the small package taken from every item).
- R20-b: Given stock 50 kg flour, 30 kg rice, 10 kg sugar, 10 litres oil and 10 kg daal, when a 5-member family is given ration, then the stock becomes 30/20/6/6/6 (the large package taken from every item).
- R20-c: Given a 4-member family and stock exactly 10/5/2/2/2, when the volunteer gives ration, then every item is exactly 0 and no item is below 0.
- R21-a: Given no ration was given in December 2026, when the first ration of that month is given on 2026-12-02, then its slip number is 2026-12-001.
- R21-b: Given a ration already has slip 2026-12-001 in December 2026, when the next ration is given on 2026-12-03, then its slip number is 2026-12-002.
- R21-c: Given December 2026 has rations 2026-12-001 and 2026-12-002, when the first ration of January 2027 is given on 2027-01-01, then its slip number is 2027-01-001 (the month starts again at 001).
- R21-d: Given December 2026 has 2026-12-001, when a review family is refused and then an eligible family is given ration, then the eligible family gets 2026-12-002 (the refusal used no number).
- R21-e: Given December 2026 already has 001 and 002 and January 2027 has 001, when a ration dated 2026-12-20 is given later, then its slip number is 2026-12-003 (the number follows the ration's month, not the order typed).

## 5. Edge cases
- Two different eligible families on the same day get two slips (…-001, …-002) and the stock goes down twice.
- A refused ration of any kind (unknown CNIC, review, not eligible, twice in a month, short stock, bad date) records nothing, makes no slip and changes no stock; the family can try again.
- Stock exactly enough is accepted, one short is refused, one above leaves exactly 1.
- Stock may end at exactly 0 after a ration; it must never be below 0.
- After a ration the low-stock warning (R14) is worked out again; items at 10 or less show as low, including items the ration brought down.
- The family size at registration decides the package; a 4-member family is small and a 5-member family is large, even when the stock would allow the other package.
- A CNIC typed with spaces around it, for example " 42101-1234567-1 ", is still found; a CNIC typed without dashes or in another form is not registered and is refused.
- Only the first problem is reported, in the fixed order: date, registered CNIC, status, once a month, stock. For example an unregistered CNIC with the date "2026-02-30" shows the date message.
- A date with one digit for the month or day, such as 2026-1-5, is refused because the date must be written as 2026-01-05.
- 2028-02-29 (a real leap day) is accepted; 2027-02-29 (not a real day) is refused.
- A date far in the past or future is accepted if it is a real date, for example 2030-01-01.
- A ration in a new month does not change or delete earlier slips; the December slip stays after a January ration.
- The family's masked CNIC may be shown where a name is needed, but the full CNIC is never shown on any screen or in any message.
- The 1000th ration of a month would make a 4-digit number (for example 2026-12-1000); nothing breaks.

## 6. Not included
- A supervisor approving review families or changing a status.
- Half a package, fewer items, or swapping one item for another.
- Cancelling, editing, reprinting or returning a ration or a slip.
- Printing slips, SMS, WhatsApp messages and paper registers.
- The monthly report and CSV download (Feature 4).
- Deleting or editing families (not in this version).
- Deciding the order in which families come to the desk.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What does a slip number look like? | The month (YYYY-MM), a dash, then the ration's number in that month with 3 digits: 2026-12-001, then 2026-12-002. Each month starts again at 001. |
| Which month does a ration belong to? | The calendar month of the date typed with the ration. 2026-12-01 and 2026-12-31 are the same month; 2027-01-01 is a new month. |
| Which dates are allowed? | Any real calendar date, past, today or future, written like 2026-12-14. 2026-02-30 and 14-12-2026 are refused. |
| What happens when stock is short? | Refuse and name the short items in the fixed item order (flour, rice, sugar, oil, daal). Change nothing; the family can collect later in the same month once stock arrives. |
| If more than one thing is wrong, what is shown? | One clear message for the first problem only, in this order: date, registered CNIC, eligible status, once a month, stock. |

## 8. Change log
- v1 (2026-12-13): first version
