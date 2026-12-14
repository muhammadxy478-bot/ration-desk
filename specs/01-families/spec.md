# Spec: Register families

- Feature: 01 Families
- Status: Checked

## 1. Goal
Volunteers at the Karachi welfare desk keep families in a paper register, so the desk cannot tell
who already collected ration or how much help a family needs. This feature lets a volunteer
register a family once, checks the details, works out the family's status (eligible, review or
not eligible) and shows the CNIC safely. A supervisor uses the status to check the hard cases.

## 2. User stories
- As a volunteer, I want to register a family's details, so that the desk has a record of who needs ration.
- As a volunteer, I want wrong details refused with a clear message, so that the register stays clean.
- As a supervisor, I want to see the income-per-person status, so that I know which families need checking.
- As a volunteer, I want to see only a masked CNIC, so that a family's identity is protected.
- As a volunteer, I want the same CNIC refused the second time, so that one family cannot collect twice.

## 3. Rules
- R1: The name of the head of the family is required. A blank name is refused.
- R2: The CNIC must be written exactly as 5 digits, dash, 7 digits, dash, 1 digit (for example 42101-1234567-1).
- R3: The phone must be exactly 11 digits and start with 03 (for example 03001234567).
- R4: The area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir.
- R5: Family members must be a whole number from 1 to 20.
- R6: Monthly income of the whole family must be a whole number of rupees; 0 or more.
- R7: The same CNIC cannot be registered twice.
- R8: The status comes from the income per person (income divided by members, exact, never rounded):
  - up to Rs 8,000 per person: eligible
  - more than Rs 8,000 and up to Rs 12,000: review (a supervisor must check)
  - more than Rs 12,000: not eligible
- R9: The full CNIC is never shown. Only the masked form is shown: 42101-*******-1.
- R10: If any detail is wrong, the family is not saved and a clear message says what to fix.

## 4. Acceptance criteria
- R1-a: Given name "Ayesha Bibi", CNIC 42101-1234567-1, phone 03001234567, area Orangi, 4 members, income 20000, when the volunteer registers, then the family is saved with status eligible (5000 per person).
- R1-b: Given the name is empty, when the volunteer registers, then nothing is saved and the message says the name is needed.
- R1-c: Given the name is only spaces "   ", when the volunteer registers, then nothing is saved and the name message is shown.
- R2-a: Given CNIC 42101-1234567-1, when the volunteer registers, then it is accepted.
- R2-b: Given CNIC 4210112345671 (no dashes), when the volunteer registers, then it is refused with the CNIC message and nothing is saved.
- R2-c: Given CNIC 4210-1234567-1 (4 digits in the first part, one below 5), when registering, then it is refused.
- R2-d: Given CNIC 421012-1234567-1 (6 digits in the first part, one above 5), when registering, then it is refused.
- R2-e: Given CNIC 42101-123456-1 (6 digits in the middle, one below 7), when registering, then it is refused.
- R2-f: Given CNIC 42101-12345678-1 (8 digits in the middle, one above 7), when registering, then it is refused.
- R2-g: Given CNIC 42101-1234567-12 (2 digits at the end, one above 1), when registering, then it is refused.
- R2-h: Given CNIC 4210A-1234567-1 (a letter), when registering, then it is refused.
- R3-a: Given phone 03001234567 (11 digits), when registering, then it is accepted.
- R3-b: Given phone 0300123456 (10 digits, one below 11), when registering, then it is refused.
- R3-c: Given phone 030012345678 (12 digits, one above 11), when registering, then it is refused.
- R3-d: Given phone 04001234567 (starts with 04), when registering, then it is refused.
- R3-e: Given phone 0300123456a (a letter), when registering, then it is refused.
- R4-a: Given area Orangi, when registering, then it is accepted; the same for Naya Nazimabad, Korangi, Lyari and Malir.
- R4-b: Given area "Nazimabad" (not in the list), when registering, then it is refused.
- R4-c: Given area "orangi" (wrong case), when registering, then it is refused.
- R4-d: Given area "Orangi " (extra space), when registering, then it is accepted.
- R5-a: Given 1 member, when registering, then it is accepted (one at the low limit).
- R5-b: Given 20 members, when registering, then it is accepted (one at the high limit).
- R5-c: Given 0 members (one below 1), when registering, then it is refused.
- R5-d: Given 21 members (one above 20), when registering, then it is refused.
- R5-e: Given 2.5 members, when registering, then it is refused.
- R6-a: Given income 0, when registering, then it is accepted and the status is eligible.
- R6-b: Given income 160000, when registering, then it is accepted.
- R6-c: Given income 25000.5, when registering, then it is refused.
- R6-d: Given income -500, when registering, then it is refused.
- R7-a: Given 42101-1234567-1 is already registered, when a second family with that same CNIC is registered, then it is refused with "This CNIC is already registered", the first record stays, and no second record exists.
- R7-b: Given 42101-1234567-1 is registered, when another family named "Ayesha Bibi" with CNIC 42201-7654321-3 is registered, then it is accepted (two families may share a name).
- R8-a: Given 3 members and income 24000 (8000 per person, at the limit), when registering, then the status is eligible.
- R8-b: Given 3 members and income 23997 (7999 per person, just below), when registering, then the status is eligible.
- R8-c: Given 3 members and income 24003 (8001 per person, just above), when registering, then the status is review.
- R8-d: Given 10 members and income 120000 (12000 per person, at the limit), when registering, then the status is review.
- R8-e: Given 10 members and income 119990 (11999 per person, just below), when registering, then the status is review.
- R8-f: Given 3 members and income 36003 (12001 per person, just above), when registering, then the status is not eligible.
- R8-g: Given 3 members and income 24001 (8000.33 per person, no rounding), when registering, then the status is review, not eligible (rounding to 8000 would wrongly say eligible).
- R8-h: Given 10 members and income 120004 (12000.4 per person, no rounding), when registering, then the status is not eligible, not review (rounding down to 12000 would wrongly say review).
- R8-i: Given 20 members and income 160000 (8000 per person), when registering, then the status is eligible.
- R9-a: Given a registered family with CNIC 42101-1234567-1, when its row is shown, then the screen shows 42101-*******-1 and never the full CNIC.
- R9-b: Given CNIC 42101-1234567-1 is already registered, when a duplicate is refused, then the message shows 42101-*******-1, not the full CNIC.
- R9-c: Given the full CNIC 42101-1234567-1, when it is masked, then the first 5 digits and the last digit stay and the 7 middle digits become asterisks.
- R10-a: Given a good family but phone 0300123456 (10 digits), when the volunteer registers, then nothing is saved, the family count does not change, 42101-1234567-1 is not found, and a clear message is shown.
- R10-b: Given a refused attempt, when the same CNIC is registered correctly afterwards, then it is accepted (the refusal left no partial record).
- R10-c: Given a bad phone and 0 members together, when the volunteer registers, then nothing is saved and one message lists every problem found.

## 5. Edge cases
- Spaces before or after the CNIC or phone are trimmed before checking.
- A CNIC typed without dashes is refused, not repaired.
- A family with income 0 and 2 members: 0 per person, status eligible.
- A very large income (for example 999999999) is accepted as a whole number; the status is not eligible.
- Same family name with a different CNIC: accepted.
- A refused attempt never uses up a record; the CNIC can be registered again correctly.
- The area name must match the list exactly, apart from spaces around it: "orangi" is not accepted.

## 6. Not included
- Changing or deleting a family (not in this version).
- Stock, distribution and the monthly report (Features 2, 3 and 4).
- Deciding which review families get ration: Feature 3 refuses ration to every family that is not eligible.
- SMS, WhatsApp messages and printing.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Is income per person rounded before the status is chosen? | No. Exact division. 8000.33 per person is review. |
| Can a "review" family get ration? | No. Only "eligible" families. Feature 3 enforces this. |
| Which numbers are accepted when stock is added? | Only positive whole numbers (1, 2, 5...). 0, negative numbers and decimals like 2.5 are refused. This is used in Feature 2 (Stock). |

## 8. Change log
- v1 (2026-12-13): first version
