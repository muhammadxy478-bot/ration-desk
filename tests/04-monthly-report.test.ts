import { describe, expect, it } from "vitest";
import { AREAS, ITEMS, createRationDesk } from "@/lib/ration-desk";
import type { Area, FamilyInput, Item, RationDesk, Status } from "@/lib/ration-desk";

// Feature 4: Monthly report. One test for every acceptance criterion in
// specs/04-monthly-report/spec.md (R22-a to R26-d, 28 tests), named with its id.
// These tests fail until getMonthlyReport and getMonthlyReportCsv are built.
// Do not weaken them.

const PLENTY: Record<Item, number> = { flour: 500, rice: 250, sugar: 100, oil: 100, daal: 100 };
const NO_AREAS: Record<Area, number> = {
  "Naya Nazimabad": 0,
  Orangi: 0,
  Korangi: 0,
  Lyari: 0,
  Malir: 0,
};
const NO_ITEMS: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
const SMALL: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE: Record<Item, number> = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

const AYESHA: FamilyInput = {
  name: "Ayesha Bibi",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 20000,
};

const FATIMA: FamilyInput = {
  name: "Fatima Noor",
  cnic: "42101-2222222-2",
  phone: "03111234567",
  area: "Korangi",
  members: 2,
  income: 10000,
};

const HINA: FamilyInput = {
  name: "Hina Raza",
  cnic: "42101-6666666-6",
  phone: "03211234567",
  area: "Orangi",
  members: 3,
  income: 15000,
};

const IMRAN: FamilyInput = {
  name: "Imran Ali",
  cnic: "42101-3333333-3",
  phone: "03331234567",
  area: "Orangi",
  members: 1,
  income: 5000,
};

const ZAINAB: FamilyInput = {
  name: "Zainab Yusuf",
  cnic: "42101-4444444-4",
  phone: "03441234567",
  area: "Malir",
  members: 5,
  income: 30000,
};

const KAMRAN: FamilyInput = {
  name: "Kamran Shah",
  cnic: "42101-5555555-5",
  phone: "03551234567",
  area: "Lyari",
  members: 3,
  income: 15000,
};

const YUSUF: FamilyInput = {
  name: "Yusuf Ahmed",
  cnic: "42101-7777777-7",
  phone: "03661234567",
  area: "Naya Nazimabad",
  members: 2,
  income: 8000,
};

const NADIA: FamilyInput = {
  name: "Nadia Khan",
  cnic: "42101-8888888-8",
  phone: "03771234567",
  area: "Naya Nazimabad",
  members: 6,
  income: 30000,
};

const BILAL_REVIEW: FamilyInput = {
  name: "Bilal Khan",
  cnic: "42201-7654321-3",
  phone: "03881234567",
  area: "Lyari",
  members: 3,
  income: 30000,
};

const SANA_NOT_ELIGIBLE: FamilyInput = {
  name: "Sana Malik",
  cnic: "42301-1111111-1",
  phone: "03991234567",
  area: "Malir",
  members: 3,
  income: 40000,
};

const COMMA_NAME: FamilyInput = {
  name: "Ayesha, Bibi",
  cnic: "42101-1212121-2",
  phone: "03009999999",
  area: "Orangi",
  members: 4,
  income: 16000,
};

/** Registers a family and fails loudly if the desk gives it another status. */
function addFamily(desk: RationDesk, input: FamilyInput, status: Status = "eligible"): void {
  const result = desk.registerFamily(input);
  expect(result.ok, `registering ${input.name} should be accepted`).toBe(true);
  expect(desk.getFamily(input.cnic)?.status, `${input.name} should be ${status}`).toBe(status);
}

/** Adds plenty of every item and fails loudly if a quantity is refused. */
function fillStock(desk: RationDesk): void {
  for (const item of ITEMS) {
    const result = desk.addStock(item, PLENTY[item]);
    expect(result.ok, `adding ${PLENTY[item]} of ${item} should be accepted`).toBe(true);
  }
}

/** A distribution that must be accepted; fails with the desk's message. */
function give(desk: RationDesk, cnic: string, date: string): void {
  const result = desk.distribute(cnic, date);
  expect(result.ok, result.ok ? "" : result.error).toBe(true);
}

describe("R22: how many families got ration in a month", () => {
  it("R22-a: an empty month reports all zeros", () => {
    const desk = createRationDesk();

    const report = desk.getMonthlyReport("2026-12");

    expect(report.familiesServed).toBe(0);
    expect(report.byArea).toEqual(NO_AREAS);
    expect(report.stockUsed).toEqual(NO_ITEMS);
    expect(report.notServed).toEqual([]);
  });

  it("R22-b: one ration is one family served", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk);
    give(desk, AYESHA.cnic, "2026-12-14");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.familiesServed).toBe(1);
  });

  it("R22-c: three December rations are three families", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, FATIMA);
    addFamily(desk, KAMRAN);
    fillStock(desk);
    give(desk, AYESHA.cnic, "2026-12-02");
    give(desk, FATIMA.cnic, "2026-12-03");
    give(desk, KAMRAN.cnic, "2026-12-31");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.familiesServed).toBe(3);
  });

  it("R22-d: only the month on the ration date counts", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, FATIMA);
    addFamily(desk, KAMRAN);
    addFamily(desk, ZAINAB);
    fillStock(desk);
    give(desk, AYESHA.cnic, "2026-11-30");
    give(desk, FATIMA.cnic, "2026-12-01");
    give(desk, KAMRAN.cnic, "2026-12-31");
    give(desk, ZAINAB.cnic, "2027-01-01");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.familiesServed).toBe(2);
  });

  it("R22-e: November and December each report one", () => {
    const desk = createRationDesk();
    addFamily(desk, FATIMA);
    addFamily(desk, IMRAN);
    fillStock(desk);
    give(desk, FATIMA.cnic, "2026-11-20");
    give(desk, IMRAN.cnic, "2026-12-20");

    const november = desk.getMonthlyReport("2026-11");
    const december = desk.getMonthlyReport("2026-12");

    expect(november.familiesServed).toBe(1);
    expect(december.familiesServed).toBe(1);
  });

  it("R22-f: 2026-13 gives an empty report", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk);
    give(desk, AYESHA.cnic, "2026-12-14");

    const report = desk.getMonthlyReport("2026-13");

    expect(report.familiesServed).toBe(0);
    expect(report.byArea).toEqual(NO_AREAS);
    expect(report.stockUsed).toEqual(NO_ITEMS);
    expect(report.notServed).toEqual([]);
  });

  it("R22-g: 2026-1 gives an empty report", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk);
    give(desk, AYESHA.cnic, "2026-12-14");

    const report = desk.getMonthlyReport("2026-1");

    expect(report.familiesServed).toBe(0);
    expect(report.byArea).toEqual(NO_AREAS);
    expect(report.stockUsed).toEqual(NO_ITEMS);
    expect(report.notServed).toEqual([]);
  });

  it("R22-h: a report changes nothing", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, FATIMA);
    fillStock(desk);
    give(desk, AYESHA.cnic, "2026-12-02");

    const before = JSON.stringify(desk.getData());
    desk.getMonthlyReport("2026-12");
    desk.getMonthlyReport("2026-13");
    const after = JSON.stringify(desk.getData());

    expect(after).toBe(before);
  });
});

describe("R23: how many families got ration in each area", () => {
  it("R23-a: two Orangi and one Korangi count in their areas", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, HINA);
    addFamily(desk, FATIMA);
    fillStock(desk);
    give(desk, AYESHA.cnic, "2026-12-01");
    give(desk, HINA.cnic, "2026-12-02");
    give(desk, FATIMA.cnic, "2026-12-03");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.familiesServed).toBe(3);
    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 2,
      Korangi: 1,
      Lyari: 0,
      Malir: 0,
    });
  });

  it("R23-b: one family in each area gives one everywhere", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, FATIMA);
    addFamily(desk, KAMRAN);
    addFamily(desk, ZAINAB);
    addFamily(desk, YUSUF);
    fillStock(desk);
    give(desk, AYESHA.cnic, "2026-12-01");
    give(desk, FATIMA.cnic, "2026-12-02");
    give(desk, KAMRAN.cnic, "2026-12-03");
    give(desk, ZAINAB.cnic, "2026-12-04");
    give(desk, YUSUF.cnic, "2026-12-05");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.byArea).toEqual({
      "Naya Nazimabad": 1,
      Orangi: 1,
      Korangi: 1,
      Lyari: 1,
      Malir: 1,
    });
  });

  it("R23-c: the five areas add up to families served", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, HINA);
    addFamily(desk, FATIMA);
    addFamily(desk, ZAINAB);
    fillStock(desk);
    give(desk, AYESHA.cnic, "2026-12-01");
    give(desk, HINA.cnic, "2026-12-02");
    give(desk, FATIMA.cnic, "2026-12-03");
    give(desk, ZAINAB.cnic, "2026-12-04");

    const report = desk.getMonthlyReport("2026-12");
    const areasTotal = Object.values(report.byArea).reduce((sum, count) => sum + count, 0);

    expect(report.familiesServed).toBe(4);
    expect(areasTotal).toBe(report.familiesServed);
    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 2,
      Korangi: 1,
      Lyari: 0,
      Malir: 1,
    });
  });

  it("R23-d: a December ration is not in the November report", () => {
    const desk = createRationDesk();
    addFamily(desk, KAMRAN);
    fillStock(desk);
    give(desk, KAMRAN.cnic, "2026-12-20");

    const report = desk.getMonthlyReport("2026-11");

    expect(report.familiesServed).toBe(0);
    expect(report.byArea.Lyari).toBe(0);
  });
});

describe("R24: how much of each item was used in a month", () => {
  it("R24-a: a small package uses 10/5/2/2/2", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk);
    give(desk, AYESHA.cnic, "2026-12-14");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.stockUsed).toEqual(SMALL);
  });

  it("R24-b: a large package uses 20/10/4/4/4", () => {
    const desk = createRationDesk();
    addFamily(desk, ZAINAB);
    fillStock(desk);
    give(desk, ZAINAB.cnic, "2026-12-14");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.stockUsed).toEqual(LARGE);
  });

  it("R24-c: two small and one large use 40/20/8/8/8", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, FATIMA);
    addFamily(desk, ZAINAB);
    fillStock(desk);
    give(desk, AYESHA.cnic, "2026-12-02");
    give(desk, FATIMA.cnic, "2026-12-03");
    give(desk, ZAINAB.cnic, "2026-12-04");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.stockUsed).toEqual({ flour: 40, rice: 20, sugar: 8, oil: 8, daal: 8 });
  });

  it("R24-d: December and January keep separate totals", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, ZAINAB);
    fillStock(desk);
    give(desk, AYESHA.cnic, "2026-12-14");
    give(desk, ZAINAB.cnic, "2027-01-05");

    const december = desk.getMonthlyReport("2026-12");
    const january = desk.getMonthlyReport("2027-01");

    expect(december.stockUsed).toEqual(SMALL);
    expect(january.stockUsed).toEqual(LARGE);
    expect(december.stockUsed.flour).toBe(10);
    expect(january.stockUsed.flour).toBe(20);
  });

  it("R24-e: 3 members use the small package", () => {
    const desk = createRationDesk();
    addFamily(desk, HINA);
    fillStock(desk);
    give(desk, HINA.cnic, "2026-12-14");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.stockUsed).toEqual(SMALL);
  });

  it("R24-f: 6 members use the large package", () => {
    const desk = createRationDesk();
    addFamily(desk, NADIA);
    fillStock(desk);
    give(desk, NADIA.cnic, "2026-12-14");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.stockUsed).toEqual(LARGE);
  });
});

describe("R25: eligible families that did not get ration", () => {
  it("R25-a: only the eligible family that missed the month is listed", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, FATIMA);
    addFamily(desk, BILAL_REVIEW, "review");
    addFamily(desk, SANA_NOT_ELIGIBLE, "not_eligible");
    fillStock(desk);
    give(desk, AYESHA.cnic, "2026-12-14");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual([FATIMA.cnic]);
  });

  it("R25-b: the list follows registration order", () => {
    const desk = createRationDesk();
    addFamily(desk, FATIMA);
    addFamily(desk, IMRAN);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual([FATIMA.cnic, IMRAN.cnic]);
  });

  it("R25-c: nothing is listed when everyone was served", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, FATIMA);
    fillStock(desk);
    give(desk, AYESHA.cnic, "2026-12-02");
    give(desk, FATIMA.cnic, "2026-12-03");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual([]);
  });

  it("R25-d: review and not-eligible families are never listed", () => {
    const desk = createRationDesk();
    addFamily(desk, BILAL_REVIEW, "review");
    addFamily(desk, SANA_NOT_ELIGIBLE, "not_eligible");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.familiesServed).toBe(0);
    expect(report.notServed).toEqual([]);
  });

  it("R25-e: a November ration is listed only for December", () => {
    const desk = createRationDesk();
    addFamily(desk, FATIMA);
    fillStock(desk);
    give(desk, FATIMA.cnic, "2026-11-20");

    const november = desk.getMonthlyReport("2026-11");
    const december = desk.getMonthlyReport("2026-12");

    expect(november.notServed).not.toContain(FATIMA.cnic);
    expect(december.notServed).toEqual([FATIMA.cnic]);
  });

  it("R25-f: the CSV shows name, masked CNIC and area", () => {
    const desk = createRationDesk();
    addFamily(desk, FATIMA);

    const csv = desk.getMonthlyReportCsv("2026-12");

    expect(csv.text).toContain("Fatima Noor (42101-*******-2)");
    expect(csv.text).toContain("Korangi");
    expect(csv.text).not.toContain(FATIMA.cnic);
  });
});

describe("R26: download the report as a CSV", () => {
  it("R26-a: the CSV has the header, summary and all rows", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, FATIMA);
    addFamily(desk, IMRAN);
    fillStock(desk);
    give(desk, AYESHA.cnic, "2026-12-02");
    give(desk, FATIMA.cnic, "2026-12-03");

    const csv = desk.getMonthlyReportCsv("2026-12");
    const rows = csv.text.split("\n");

    expect(csv.filename).toBe("ration-report-2026-12.csv");
    expect(rows[0]).toBe("Section,Item,Value");
    expect(rows.filter((row) => row.startsWith("Summary,"))).toEqual([
      "Summary,Families served,2",
    ]);
    expect(rows.filter((row) => row.startsWith("By area,"))).toHaveLength(5);
    expect(rows.filter((row) => row.startsWith("Stock used,"))).toHaveLength(5);
    const notServedRows = rows.filter((row) => row.startsWith("Not served,"));
    expect(notServedRows).toHaveLength(1);
    expect(notServedRows[0]).toBe("Not served,Imran Ali (42101-*******-3),Orangi");
  });

  it("R26-b: an empty month writes zeros and no Not served rows", () => {
    const desk = createRationDesk();

    const csv = desk.getMonthlyReportCsv("2026-12");
    const rows = csv.text.split("\n");

    expect(rows[0]).toBe("Section,Item,Value");
    expect(rows.filter((row) => row.startsWith("Summary,"))).toEqual([
      "Summary,Families served,0",
    ]);
    const areaRows = rows.filter((row) => row.startsWith("By area,"));
    expect(areaRows).toHaveLength(5);
    for (const row of areaRows) expect(row.endsWith(",0")).toBe(true);
    const stockRows = rows.filter((row) => row.startsWith("Stock used,"));
    expect(stockRows).toHaveLength(5);
    for (const row of stockRows) expect(row.endsWith(",0")).toBe(true);
    expect(rows.some((row) => row.startsWith("Not served,"))).toBe(false);
    expect(rows).toHaveLength(12);
  });

  it("R26-c: a comma in a name is quoted in one cell", () => {
    const desk = createRationDesk();
    addFamily(desk, COMMA_NAME);

    const csv = desk.getMonthlyReportCsv("2026-12");
    const notServedRow = csv.text
      .split("\n")
      .find((row) => row.startsWith("Not served,"));

    expect(notServedRow).toBe('Not served,"Ayesha, Bibi (42101-*******-2)",Orangi');
  });

  it("R26-d: the CSV contains no full CNIC", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, FATIMA);
    fillStock(desk);
    give(desk, AYESHA.cnic, "2026-12-02");

    const csv = desk.getMonthlyReportCsv("2026-12");

    expect(csv.text).toContain("42101-*******-2");
    expect(csv.text).not.toContain(FATIMA.cnic);
    expect(csv.text).not.toMatch(/\d{5}-\d{7}-\d/);
  });
});
