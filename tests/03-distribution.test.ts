import { describe, expect, it } from "vitest";
import { ITEMS, createRationDesk } from "@/lib/ration-desk";
import type { FamilyInput, Item, RationDesk } from "@/lib/ration-desk";

// Feature 3: Distribution day. One test for every acceptance criterion in
// specs/03-distribution/spec.md (R16-a to R21-e, 25 tests), plus the 4 edge
// tests from the tasks. These tests fail until distribute is built.
// Do not weaken them.

const SMALL = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };
const PLENTY = { flour: 100, rice: 50, sugar: 20, oil: 20, daal: 20 };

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

const IMRAN: FamilyInput = {
  name: "Imran Ali",
  cnic: "42101-3333333-3",
  phone: "03211234567",
  area: "Lyari",
  members: 1,
  income: 5000,
};

const ZAINAB: FamilyInput = {
  name: "Zainab Yusuf",
  cnic: "42101-4444444-4",
  phone: "03331234567",
  area: "Malir",
  members: 5,
  income: 30000,
};

const KAMRAN: FamilyInput = {
  name: "Kamran Shah",
  cnic: "42101-5555555-5",
  phone: "03441234567",
  area: "Naya Nazimabad",
  members: 3,
  income: 15000,
};

const BILAL_REVIEW: FamilyInput = {
  name: "Bilal Khan",
  cnic: "42201-7654321-3",
  phone: "03551234567",
  area: "Lyari",
  members: 3,
  income: 30000,
};

const SANA_NOT_ELIGIBLE: FamilyInput = {
  name: "Sana Malik",
  cnic: "42301-1111111-1",
  phone: "03661234567",
  area: "Malir",
  members: 3,
  income: 40000,
};

/** Registers a family and fails loudly if registration refuses it. */
function addFamily(desk: RationDesk, input: FamilyInput): void {
  const result = desk.registerFamily(input);
  expect(result.ok, `registering ${input.name} should be accepted`).toBe(true);
}

/** Adds stock, in item order, and fails loudly if a quantity is refused. */
function fillStock(desk: RationDesk, amounts: Partial<Record<Item, number>>): void {
  for (const item of ITEMS) {
    const quantity = amounts[item];
    if (quantity === undefined) continue;
    const result = desk.addStock(item, quantity);
    expect(result.ok, `adding ${quantity} of ${item} should be accepted`).toBe(true);
  }
}

function stockOf(desk: RationDesk): Record<Item, number> {
  return desk.getStock();
}

/** A distribution that must be accepted; returns the slip and package. */
function expectGiven(result: ReturnType<RationDesk["distribute"]>) {
  expect(result.ok, result.ok ? "" : result.error).toBe(true);
  if (!result.ok) throw new Error(`distribution should be accepted, but was refused: ${result.error}`);
  return result;
}

/** A distribution that must be refused; returns the error message. */
function expectRefused(result: ReturnType<RationDesk["distribute"]>): string {
  expect(result.ok).toBe(false);
  if (result.ok) throw new Error(`distribution should be refused, but it was accepted with slip ${result.slip}`);
  return result.error;
}

describe("R16: only eligible families get ration", () => {
  it("R16-a: an eligible family gets ration", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk, PLENTY);

    const result = expectGiven(desk.distribute("42101-1234567-1", "2026-12-14"));

    expect(result.slip).toBe("2026-12-001");
    expect(result.package).toEqual(SMALL);
    expect(stockOf(desk)).toEqual({ flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 });
  });

  it("R16-b: a review family is refused", () => {
    const desk = createRationDesk();
    addFamily(desk, BILAL_REVIEW);
    fillStock(desk, PLENTY);

    const error = expectRefused(desk.distribute("42201-7654321-3", "2026-12-14"));

    expect(error).toMatch(/review/i);
    expect(error).toMatch(/supervisor/i);
    expect(stockOf(desk)).toEqual(PLENTY);
  });

  it("R16-c: a not-eligible family is refused", () => {
    const desk = createRationDesk();
    addFamily(desk, SANA_NOT_ELIGIBLE);
    fillStock(desk, PLENTY);

    const error = expectRefused(desk.distribute("42301-1111111-1", "2026-12-14"));

    expect(error).toMatch(/not eligible/i);
    expect(stockOf(desk)).toEqual(PLENTY);
  });
});

describe("R17: the CNIC must be registered", () => {
  it("R17-a: an unregistered CNIC is refused", () => {
    const desk = createRationDesk();
    fillStock(desk, PLENTY);

    const error = expectRefused(desk.distribute("42101-9999999-9", "2026-12-14"));

    expect(error).toMatch(/not registered/i);
    expect(stockOf(desk)).toEqual(PLENTY);
  });
});

describe("R18: once a calendar month, and the date must be real", () => {
  it("R18-a: a second ration in the same month is refused", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk, PLENTY);
    const first = expectGiven(desk.distribute("42101-1234567-1", "2026-12-05"));
    expect(first.slip).toBe("2026-12-001");

    const error = expectRefused(desk.distribute("42101-1234567-1", "2026-12-20"));

    expect(error).toMatch(/already got ration/i);
    expect(stockOf(desk)).toEqual({ flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 });
  });

  it("R18-b: the 1st and the 31st are the same month", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk, PLENTY);
    expectGiven(desk.distribute("42101-1234567-1", "2026-12-01"));

    const error = expectRefused(desk.distribute("42101-1234567-1", "2026-12-31"));

    expect(error).toMatch(/already got ration/i);
    expect(stockOf(desk).flour).toBe(90);
  });

  it("R18-c: 31 December then 1 January is accepted", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk, PLENTY);

    const december = expectGiven(desk.distribute("42101-1234567-1", "2026-12-31"));
    const january = expectGiven(desk.distribute("42101-1234567-1", "2027-01-01"));

    expect(december.slip).toBe("2026-12-001");
    expect(january.slip).toBe("2027-01-001");
    expect(stockOf(desk)).toEqual({ flour: 80, rice: 40, sugar: 16, oil: 16, daal: 16 });
  });

  it("R18-d: a refused short stock does not use up the month", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk, { flour: 9, rice: 50, sugar: 20, oil: 20, daal: 20 });

    expectRefused(desk.distribute("42101-1234567-1", "2026-12-10"));
    fillStock(desk, { flour: 1 });

    const result = expectGiven(desk.distribute("42101-1234567-1", "2026-12-10"));

    expect(result.slip).toBe("2026-12-001");
    expect(stockOf(desk).flour).toBe(0);
  });

  it("R18-e: 2026-02-30 is refused", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk, PLENTY);

    const error = expectRefused(desk.distribute("42101-1234567-1", "2026-02-30"));

    expect(error).toMatch(/date/i);
    expect(error).toMatch(/real/i);
    expect(stockOf(desk)).toEqual(PLENTY);
  });

  it("R18-f: 14-12-2026 is refused", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk, PLENTY);

    const error = expectRefused(desk.distribute("42101-1234567-1", "14-12-2026"));

    expect(error).toMatch(/date/i);
    expect(stockOf(desk)).toEqual(PLENTY);
  });
});

describe("R19: the whole package must fit the stock", () => {
  it("R19-a: exactly enough stock is accepted", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk, SMALL);

    const result = expectGiven(desk.distribute("42101-1234567-1", "2026-12-14"));

    expect(result.package).toEqual(SMALL);
    expect(stockOf(desk)).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R19-b: flour 9 is refused", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk, { flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 });

    const error = expectRefused(desk.distribute("42101-1234567-1", "2026-12-14"));

    expect(error).toMatch(/not enough stock/i);
    expect(error).toMatch(/flour/i);
    expect(stockOf(desk)).toEqual({ flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 });
  });

  it("R19-c: flour 11 leaves 1", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk, { flour: 11, rice: 5, sugar: 2, oil: 2, daal: 2 });

    expectGiven(desk.distribute("42101-1234567-1", "2026-12-14"));

    expect(stockOf(desk)).toEqual({ flour: 1, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R19-d: all five short items are named in order", () => {
    const desk = createRationDesk();
    addFamily(desk, ZAINAB);
    fillStock(desk, SMALL);

    const error = expectRefused(desk.distribute("42101-4444444-4", "2026-12-14"));

    expect(error).toContain("flour, rice, sugar, oil, daal");
    expect(stockOf(desk)).toEqual(SMALL);
  });

  it("R19-e: sugar 3 is refused and sugar is named", () => {
    const desk = createRationDesk();
    addFamily(desk, ZAINAB);
    fillStock(desk, { flour: 20, rice: 10, sugar: 3, oil: 4, daal: 4 });

    const error = expectRefused(desk.distribute("42101-4444444-4", "2026-12-14"));

    expect(error).toMatch(/not enough stock/i);
    expect(error).toMatch(/sugar/i);
    expect(error).not.toMatch(/flour|rice|oil|daal/i);
    expect(stockOf(desk)).toEqual({ flour: 20, rice: 10, sugar: 3, oil: 4, daal: 4 });
  });

  it("R19-f: 4 members take the small package from large stock", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk, LARGE);

    const result = expectGiven(desk.distribute("42101-1234567-1", "2026-12-14"));

    expect(result.package).toEqual(SMALL);
    expect(stockOf(desk)).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
  });

  it("R19-g: 5 members need 20 flour", () => {
    const desk = createRationDesk();
    addFamily(desk, ZAINAB);
    fillStock(desk, { flour: 19, rice: 10, sugar: 4, oil: 4, daal: 4 });

    const error = expectRefused(desk.distribute("42101-4444444-4", "2026-12-14"));

    expect(error).toMatch(/flour/i);
    expect(stockOf(desk).flour).toBe(19);
  });
});

describe("R20: giving ration reduces the stock", () => {
  it("R20-a: the small package comes off every item", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk, PLENTY);

    expectGiven(desk.distribute("42101-1234567-1", "2026-12-14"));

    expect(stockOf(desk)).toEqual({ flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 });
  });

  it("R20-b: the large package comes off every item", () => {
    const desk = createRationDesk();
    addFamily(desk, ZAINAB);
    fillStock(desk, { flour: 50, rice: 30, sugar: 10, oil: 10, daal: 10 });

    expectGiven(desk.distribute("42101-4444444-4", "2026-12-14"));

    expect(stockOf(desk)).toEqual({ flour: 30, rice: 20, sugar: 6, oil: 6, daal: 6 });
  });

  it("R20-c: the stock can end at exactly 0", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk, SMALL);

    expectGiven(desk.distribute("42101-1234567-1", "2026-12-14"));

    const stock = stockOf(desk);
    for (const item of ITEMS) {
      expect(stock[item]).toBe(0);
      expect(stock[item]).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("R21: every ration gets a slip number", () => {
  it("R21-a: the first slip is 2026-12-001", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk, PLENTY);

    const result = expectGiven(desk.distribute("42101-1234567-1", "2026-12-02"));

    expect(result.slip).toBe("2026-12-001");
  });

  it("R21-b: the next slip is 2026-12-002", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, FATIMA);
    fillStock(desk, PLENTY);

    const first = expectGiven(desk.distribute("42101-1234567-1", "2026-12-02"));
    const second = expectGiven(desk.distribute("42101-2222222-2", "2026-12-03"));

    expect(first.slip).toBe("2026-12-001");
    expect(second.slip).toBe("2026-12-002");
  });

  it("R21-c: January starts again at 2027-01-001", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, FATIMA);
    addFamily(desk, KAMRAN);
    fillStock(desk, PLENTY);

    expectGiven(desk.distribute("42101-1234567-1", "2026-12-05"));
    expectGiven(desk.distribute("42101-2222222-2", "2026-12-06"));
    const january = expectGiven(desk.distribute("42101-5555555-5", "2027-01-01"));

    expect(january.slip).toBe("2027-01-001");
  });

  it("R21-d: a refusal uses no number", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, BILAL_REVIEW);
    addFamily(desk, FATIMA);
    fillStock(desk, PLENTY);

    const first = expectGiven(desk.distribute("42101-1234567-1", "2026-12-02"));
    expectRefused(desk.distribute("42201-7654321-3", "2026-12-02"));
    const second = expectGiven(desk.distribute("42101-2222222-2", "2026-12-03"));

    expect(first.slip).toBe("2026-12-001");
    expect(second.slip).toBe("2026-12-002");
  });

  it("R21-e: a backdated ration continues its own month", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, FATIMA);
    addFamily(desk, KAMRAN);
    addFamily(desk, IMRAN);
    fillStock(desk, PLENTY);

    expectGiven(desk.distribute("42101-1234567-1", "2026-12-02"));
    expectGiven(desk.distribute("42101-2222222-2", "2026-12-03"));
    expectGiven(desk.distribute("42101-5555555-5", "2027-01-05"));
    const backdated = expectGiven(desk.distribute("42101-3333333-3", "2026-12-20"));

    expect(backdated.slip).toBe("2026-12-003");
  });
});

describe("Edge cases from the spec", () => {
  it("Edge: spaces around a registered CNIC are ignored", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk, PLENTY);

    const result = expectGiven(desk.distribute(" 42101-1234567-1 ", "2026-12-14"));

    expect(result.slip).toBe("2026-12-001");
  });

  it("Edge: 2028-02-29 is real and 2027-02-29 is not", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, FATIMA);
    fillStock(desk, PLENTY);

    expectGiven(desk.distribute("42101-1234567-1", "2028-02-29"));
    const error = expectRefused(desk.distribute("42101-2222222-2", "2027-02-29"));

    expect(error).toMatch(/real/i);
  });

  it("Edge: 2026-1-5 is refused", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    fillStock(desk, PLENTY);

    const error = expectRefused(desk.distribute("42101-1234567-1", "2026-1-5"));

    expect(error).toMatch(/date/i);
    expect(stockOf(desk)).toEqual(PLENTY);
  });

  it("Edge: two families on one day get 001 and 002", () => {
    const desk = createRationDesk();
    addFamily(desk, AYESHA);
    addFamily(desk, FATIMA);
    fillStock(desk, PLENTY);

    const first = expectGiven(desk.distribute("42101-1234567-1", "2026-12-14"));
    const second = expectGiven(desk.distribute("42101-2222222-2", "2026-12-14"));

    expect(first.slip).toBe("2026-12-001");
    expect(second.slip).toBe("2026-12-002");
    expect(stockOf(desk)).toEqual({ flour: 80, rice: 40, sugar: 16, oil: 16, daal: 16 });
  });
});
