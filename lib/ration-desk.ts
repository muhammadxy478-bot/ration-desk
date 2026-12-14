/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** The CSV of one month's report: the name of the file and its text. */
export type MonthlyReportCsv = { filename: string; text: string };

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getMonthlyReportCsv(month: string): MonthlyReportCsv; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const text = cnic.trim();
  if (!CNIC_PATTERN.test(text)) return "*****";
  return `${text.slice(0, 5)}-*******-${text.slice(14)}`;
}

/** One ration package for a family of this size: 1 to 4 members is small, 5 or more is large. */
export function getPackage(members: number): Record<Item, number> {
  if (members <= 4) return { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
  return { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };
}

/** A CNIC is 5 digits, a dash, 7 digits, a dash, then 1 digit. */
const CNIC_PATTERN = /^\d{5}-\d{7}-\d$/;

/** A phone is 11 digits and starts with 03. */
const PHONE_PATTERN = /^03\d{9}$/;

/** An item is running low when its stock is 10 or less (kg or litres). */
const LOW_STOCK_LIMIT = 10;

/** The date must be a real calendar day written as YYYY-MM-DD. */
function isRealDate(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const year = Number(text.slice(0, 4));
  const month = Number(text.slice(5, 7));
  const day = Number(text.slice(8, 10));
  if (month < 1 || month > 12) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

/** The month of a date: "2026-12-14" becomes "2026-12". */
function monthOf(date: string): string {
  return date.slice(0, 7);
}

/** A month is 4 digits, a dash, then a month number from 01 to 12. */
function isRealMonth(text: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(text);
}

/** A report with nothing in it: every area 0, every item 0, no families listed. */
function emptyReport(): MonthlyReport {
  const byArea = {} as Record<Area, number>;
  for (const area of AREAS) byArea[area] = 0;
  const stockUsed = {} as Record<Item, number>;
  for (const item of ITEMS) stockUsed[item] = 0;
  return { familiesServed: 0, byArea, stockUsed, notServed: [] };
}

/** The stock row label for each item, with its unit. */
const STOCK_LABELS: Record<Item, string> = {
  flour: "Flour (kg)",
  rice: "Rice (kg)",
  sugar: "Sugar (kg)",
  oil: "Oil (litres)",
  daal: "Daal (kg)",
};

/** One CSV field, wrapped in quotes when it contains a comma, a quote or a newline. */
function csvField(value: string | number): string {
  const text = String(value);
  if (!/[",\n\r]/.test(text)) return text;
  return `"${text.replace(/"/g, '""')}"`;
}

/** One CSV row from its fields. */
function csvRow(fields: (string | number)[]): string {
  return fields.map(csvField).join(",");
}

/** One ration that was given: its slip, its day, the family and the package. */
type Ration = {
  slip: string;
  date: string;
  cnic: string;
  package: Record<Item, number>;
};

/** True when a saved entry is a ration this desk can trust. */
function isRation(value: unknown): value is Ration {
  if (typeof value !== "object" || value === null) return false;
  const ration = value as Record<string, unknown>;
  if (typeof ration.slip !== "string" || typeof ration.date !== "string") return false;
  if (typeof ration.cnic !== "string") return false;
  if (typeof ration.package !== "object" || ration.package === null) return false;

  const pack = ration.package as Record<string, unknown>;
  return ITEMS.every(
    (item) => typeof pack[item] === "number" && Number.isInteger(pack[item]) && pack[item] >= 0,
  );
}

/** True when the text is one of the five areas. */
function isArea(value: string): value is Area {
  return (AREAS as readonly string[]).includes(value);
}

/** True when the text is one of the five stock items. */
function isItem(value: string): value is Item {
  return (ITEMS as readonly string[]).includes(value);
}

/** Family members must be a whole number from 1 to 20. */
function isMemberCount(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 20;
}

/** Monthly income must be a whole number of rupees, 0 or more. */
function isIncome(value: number): boolean {
  return Number.isInteger(value) && value >= 0;
}

/** The status comes from income per person, exact and never rounded. */
function statusFor(members: number, income: number): Status {
  const perPerson = income / members;
  if (perPerson <= 8000) return "eligible";
  if (perPerson <= 12000) return "review";
  return "not_eligible";
}

/** Reads the family list from saved data. A missing or broken list means an empty one. */
function readFamilies(saved: unknown): Family[] {
  if (typeof saved !== "object" || saved === null) return [];
  const { families } = saved as { families?: unknown };
  return Array.isArray(families) ? (families as Family[]) : [];
}

/** Reads the stock from saved data. A missing item or a bad number starts at 0. */
function readStock(saved: unknown): Record<Item, number> {
  const savedStock =
    typeof saved === "object" && saved !== null ? (saved as { stock?: unknown }).stock : undefined;
  const counts =
    typeof savedStock === "object" && savedStock !== null
      ? (savedStock as Record<string, unknown>)
      : {};

  const stock = {} as Record<Item, number>;
  for (const item of ITEMS) {
    const value = counts[item];
    stock[item] = typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : 0;
  }
  return stock;
}

/** Reads the rations from saved data. A missing or broken list means none. */
function readRations(saved: unknown): Ration[] {
  const savedRations =
    typeof saved === "object" && saved !== null ? (saved as { rations?: unknown }).rations : undefined;
  if (!Array.isArray(savedRations)) return [];
  return savedRations.filter(isRation).map((ration) => ({
    slip: ration.slip,
    date: ration.date,
    cnic: ration.cnic,
    package: { ...ration.package },
  }));
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const data: Record<string, unknown> =
    typeof saved === "object" && saved !== null ? { ...(saved as Record<string, unknown>) } : {};
  const families = readFamilies(saved);
  data.families = families;
  const stock = readStock(saved);
  data.stock = stock;
  const rations = readRations(saved);
  data.rations = rations;

  function registerFamily(input: FamilyInput): Result<{ status: Status }> {
    const name = input.name.trim();
    const cnic = input.cnic.trim();
    const phone = input.phone.trim();
    const area = input.area.trim();
    const problems: string[] = [];

    if (name === "") problems.push("Name of the head of the family is needed.");
    if (!CNIC_PATTERN.test(cnic)) {
      problems.push("CNIC must be 5 digits, a dash, 7 digits, a dash, then 1 digit.");
    }
    if (!PHONE_PATTERN.test(phone)) {
      problems.push("Phone must be 11 digits and start with 03.");
    }
    if (!isArea(area)) {
      problems.push(`Area must be one of: ${AREAS.join(", ")}.`);
    }
    if (!isMemberCount(input.members)) {
      problems.push("Family members must be a whole number from 1 to 20.");
    }
    if (!isIncome(input.income)) {
      problems.push("Monthly income must be a whole number of rupees, 0 or more.");
    }
    if (findFamily(cnic)) {
      problems.push(`This CNIC is already registered: ${maskCnic(cnic)}.`);
    }

    if (problems.length > 0) return { ok: false, error: problems.join(" ") };

    const family: Family = {
      ...input,
      name,
      cnic,
      phone,
      area,
      status: statusFor(input.members, input.income),
    };
    families.push(family);

    return { ok: true, status: family.status };
  }

  function findFamily(cnic: string): Family | undefined {
    const wanted = cnic.trim();
    return families.find((family) => family.cnic === wanted);
  }

  function getFamily(cnic: string): Family | undefined {
    return findFamily(cnic);
  }

  function getStock(): Record<Item, number> {
    return { ...stock };
  }

  function addStock(item: string, quantity: number): Result {
    if (!isItem(item)) {
      return { ok: false, error: `Item must be one of: ${ITEMS.join(", ")}.` };
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return { ok: false, error: "Quantity must be a whole number above 0." };
    }

    stock[item] += quantity;
    return { ok: true };
  }

  function getLowStockItems(): Item[] {
    return ITEMS.filter((item) => stock[item] <= LOW_STOCK_LIMIT);
  }

  function distribute(
    cnic: string,
    date: string,
  ): Result<{ slip: string; package: Record<Item, number> }> {
    const day = date.trim();
    if (!isRealDate(day)) {
      return { ok: false, error: "Date must be a real date like 2026-12-14." };
    }

    const family = findFamily(cnic);
    if (!family) {
      return { ok: false, error: "This CNIC is not registered." };
    }
    if (family.status === "review") {
      return { ok: false, error: "This family is on review. A supervisor must check it first." };
    }
    if (family.status === "not_eligible") {
      return { ok: false, error: "This family is not eligible for ration." };
    }

    const month = monthOf(day);
    const givenThisMonth = rations.some(
      (ration) => ration.cnic === family.cnic && monthOf(ration.date) === month,
    );
    if (givenThisMonth) {
      return { ok: false, error: "This family already got ration this month." };
    }

    const pack = getPackage(family.members);
    const short = ITEMS.filter((item) => stock[item] < pack[item]);
    if (short.length > 0) {
      return { ok: false, error: `Not enough stock: ${short.join(", ")}.` };
    }

    for (const item of ITEMS) {
      stock[item] -= pack[item];
    }
    const number = rations.filter((ration) => monthOf(ration.date) === month).length + 1;
    const slip = `${month}-${String(number).padStart(3, "0")}`;
    rations.push({ slip, date: day, cnic: family.cnic, package: { ...pack } });

    return { ok: true, slip, package: { ...pack } };
  }

  /** One month's figures. A month that is not real gives an empty report. */
  function getMonthlyReport(month: string): MonthlyReport {
    const wanted = month.trim();
    if (!isRealMonth(wanted)) return emptyReport();

    const report = emptyReport();
    for (const family of families) {
      const served = rations.some(
        (ration) => ration.cnic === family.cnic && monthOf(ration.date) === wanted,
      );
      if (served) {
        report.familiesServed += 1;
        if (isArea(family.area)) report.byArea[family.area] += 1;
      } else if (family.status === "eligible") {
        report.notServed.push(family.cnic);
      }
    }

    for (const ration of rations) {
      if (monthOf(ration.date) !== wanted) continue;
      for (const item of ITEMS) report.stockUsed[item] += ration.package[item];
    }

    return report;
  }

  /** The same figures as a CSV file, with every CNIC masked. */
  function getMonthlyReportCsv(month: string): MonthlyReportCsv {
    const wanted = month.trim();
    const report = getMonthlyReport(wanted);
    const rows: string[] = [csvRow(["Section", "Item", "Value"])];

    rows.push(csvRow(["Summary", "Families served", report.familiesServed]));
    for (const area of AREAS) {
      rows.push(csvRow(["By area", area, report.byArea[area]]));
    }
    for (const item of ITEMS) {
      rows.push(csvRow(["Stock used", STOCK_LABELS[item], report.stockUsed[item]]));
    }
    for (const cnic of report.notServed) {
      const family = findFamily(cnic);
      const label = family ? `${family.name} (${maskCnic(cnic)})` : maskCnic(cnic);
      rows.push(csvRow(["Not served", label, family ? family.area : ""]));
    }

    return { filename: `ration-report-${wanted}.csv`, text: rows.join("\n") };
  }

  function getData(): DeskData {
    return data;
  }

  return {
    registerFamily,
    getFamily,
    addStock,
    getStock,
    getLowStockItems,
    distribute,
    getMonthlyReport,
    getMonthlyReportCsv,
    getData,
  };
}
