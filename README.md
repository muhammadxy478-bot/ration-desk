# Ration Desk

A simple web app for a welfare desk in Karachi. Volunteers register families, add the ration stock
that arrives, give out the monthly ration package and download a report of the month. A supervisor
checks the "review" cases. It replaces a paper register and WhatsApp, and answers three questions:
who got ration, what stock is left, and how many families we served this month.

The people who use it are volunteers and one supervisor, not technical staff, so every screen is
plain and every message is short and clear. Only made-up names, CNICs and phone numbers belong in
this project.

**Live app:** (Vercel link, to be added)

## Features

Built in four steps, one feature at a time. Every rule lives in `lib/ration-desk.ts`, and each rule
has tests.

### Feature 1: Families (R1–R10)

Register a family once and keep the register clean.

- R1: The name of the head of the family is required.
- R2: The CNIC is written as 5 digits, dash, 7 digits, dash, 1 digit, and shown only as
  `42101-*******-1`.
- R3: The phone is 11 digits and starts with `03`, like `03001234567`.
- R4: The area is one of Naya Nazimabad, Orangi, Korangi, Lyari, Malir.
- R5: Family members is a whole number from 1 to 20.
- R6: Monthly income of the whole family is a whole number of rupees.
- R7: The same CNIC cannot be registered twice.
- R8: The status comes from income per person: up to Rs 8,000 **eligible**, up to Rs 12,000
  **review** (a supervisor checks), more than Rs 12,000 **not eligible**.
- R9: The full CNIC is never shown; only the masked form `42101-*******-1`.
- R10: If any detail is wrong, nothing is saved and a clear message says what to fix.

### Feature 2: Stock (R11–R15)

Know how much ration is in the store before distribution day.

- R11: Five items only — flour (kg), rice (kg), sugar (kg), oil (litres), daal (kg) — each starting at 0.
- R12: Adding stock needs a whole number above 0; anything else is refused and changes nothing.
- R13: Each family gets one package by size: 1–4 members (small) 10 flour, 5 rice, 2 sugar, 2 oil,
  2 daal; 5 or more members (large) 20 flour, 10 rice, 4 sugar, 4 oil, 4 daal.
- R14: An item is running low at 10 or less, and the screen warns about every low item.
- R15: Stock can never go below 0.

### Feature 3: Distribution day (R16–R21)

Give ration to a family and record it.

- R16: Only eligible families get ration; review and not-eligible families are refused with a clear
  message and nothing changes.
- R17: An unregistered CNIC is refused and nothing changes.
- R18: A family gets ration only once in a calendar month, taken from the date typed with the ration
  (`2026-12-14` is December 2026). The date must be a real date written `YYYY-MM-DD`.
- R19: The family gets the package for its size; if any item is short, the ration is refused, the
  message names the short items, and nothing changes.
- R20: Giving ration reduces the stock by the whole package.
- R21: Every ration gets a slip number like `2026-12-001`; refused rations get none.

### Feature 4: Monthly report (R22–R26)

See the month's work and keep a copy.

- R22: How many families got ration in a month.
- R23: How many families got ration in each area, with every area shown even at 0.
- R24: How much of each item was used in that month.
- R25: Which eligible families did not get ration in that month.
- R26: Download the same report as a CSV file (`ration-report-YYYY-MM.csv`).

## How to run the app

```
npm install
npm run dev
```

Then open http://localhost:3000. The screens are Families, Stock, Distribution and Monthly report.

## How to run the tests

```
npm test
```

## How to check the build

```
npm run build
```

To serve that build: `npm start`, then open http://localhost:3000.

## Made by

Your name, roll no. SMIT BootCamp 8.0
