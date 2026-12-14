import { describe, expect, it } from "vitest";
import { ITEMS, createRationDesk, getPackage } from "@/lib/ration-desk";
import type { Item, RationDesk } from "@/lib/ration-desk";

// Feature 2: Stock. One test for every acceptance criterion in
// specs/02-stock/spec.md (R11-a to R15-d, 24 tests), plus one edge case
// for saved data that has no stock key (25 tests).
// These tests fail until lib/ration-desk.ts is built. Do not weaken them.

const SMALL_PACKAGE = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE_PACKAGE = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

/** Adds stock the same way the screen does, and fails loudly if the seed is refused. */
function addAll(desk: RationDesk, amounts: Partial<Record<Item, number>>): void {
  for (const [item, quantity] of Object.entries(amounts)) {
    const result = desk.addStock(item, quantity as number);
    expect(result.ok, `adding ${quantity} of ${item} should be accepted`).toBe(true);
  }
}

describe("R11: five items, and stock starts at 0", () => {
  it("R11-a: a new desk shows flour, rice, sugar, oil and daal each at 0", () => {
    const stock = createRationDesk().getStock();

    expect(stock).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
    expect(Object.keys(stock)).toEqual([...ITEMS]);
  });

  it("R11-b: adding rice does not change flour", () => {
    const desk = createRationDesk();
    addAll(desk, { flour: 5 });

    const result = desk.addStock("rice", 10);

    expect(result.ok).toBe(true);
    expect(desk.getStock().rice).toBe(10);
    expect(desk.getStock().flour).toBe(5);
  });

  it("R11-c: an item outside the five is refused and changes nothing", () => {
    const desk = createRationDesk();
    addAll(desk, { flour: 5 });

    const result = desk.addStock("milk", 10);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/item/i);
    expect(desk.getStock().flour).toBe(5);
    expect(Object.keys(desk.getStock())).toEqual([...ITEMS]);
  });

  it("Saved data with no stock starts every item at 0", () => {
    const desk = createRationDesk({ families: [] });

    expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });
});

describe("R12: a quantity must be a whole number above 0", () => {
  it("R12-a: flour 0 plus 10 is 10", () => {
    const desk = createRationDesk();

    const result = desk.addStock("flour", 10);

    expect(result.ok).toBe(true);
    expect(desk.getStock().flour).toBe(10);
  });

  it("R12-b: rice 5 plus 1 is 6", () => {
    const desk = createRationDesk();
    addAll(desk, { rice: 5 });

    const result = desk.addStock("rice", 1);

    expect(result.ok).toBe(true);
    expect(desk.getStock().rice).toBe(6);
  });

  it("R12-c: rice 5 plus 100 is 105", () => {
    const desk = createRationDesk();
    addAll(desk, { rice: 5 });

    const result = desk.addStock("rice", 100);

    expect(result.ok).toBe(true);
    expect(desk.getStock().rice).toBe(105);
  });

  it("R12-d: adding 0 is refused and rice stays 5", () => {
    const desk = createRationDesk();
    addAll(desk, { rice: 5 });

    const result = desk.addStock("rice", 0);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/quantity/i);
    expect(desk.getStock().rice).toBe(5);
  });

  it("R12-e: adding -3 is refused and rice stays 5", () => {
    const desk = createRationDesk();
    addAll(desk, { rice: 5 });

    const result = desk.addStock("rice", -3);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/quantity/i);
    expect(desk.getStock().rice).toBe(5);
  });

  it("R12-f: adding 2.5 is refused and rice stays 5", () => {
    const desk = createRationDesk();
    addAll(desk, { rice: 5 });

    const result = desk.addStock("rice", 2.5);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/quantity/i);
    expect(desk.getStock().rice).toBe(5);
  });
});

describe("R13: the package depends on the family size", () => {
  it("R13-a: 1 member gets the small package", () => {
    expect(getPackage(1)).toEqual(SMALL_PACKAGE);
  });

  it("R13-b: 4 members get the small package", () => {
    expect(getPackage(4)).toEqual(SMALL_PACKAGE);
  });

  it("R13-c: 5 members get the large package", () => {
    expect(getPackage(5)).toEqual(LARGE_PACKAGE);
  });

  it("R13-d: 20 members get the large package", () => {
    expect(getPackage(20)).toEqual(LARGE_PACKAGE);
  });
});

describe("R14: an item is running low at 10 or less", () => {
  it("R14-a: stock 10 is running low", () => {
    const desk = createRationDesk();
    addAll(desk, { flour: 10, rice: 20, sugar: 20, oil: 20, daal: 20 });

    expect(desk.getLowStockItems()).toEqual(["flour"]);
  });

  it("R14-b: stock 9 is running low", () => {
    const desk = createRationDesk();
    addAll(desk, { flour: 9, rice: 20, sugar: 20, oil: 20, daal: 20 });

    expect(desk.getLowStockItems()).toEqual(["flour"]);
  });

  it("R14-c: stock 11 is not running low", () => {
    const desk = createRationDesk();
    addAll(desk, { flour: 11, rice: 20, sugar: 20, oil: 20, daal: 20 });

    expect(desk.getLowStockItems()).toEqual([]);
    expect(desk.getLowStockItems()).not.toContain("flour");
  });

  it("R14-d: stock 0 is running low", () => {
    const desk = createRationDesk();
    addAll(desk, { rice: 20, sugar: 20, oil: 20, daal: 20 });

    expect(desk.getLowStockItems()).toEqual(["flour"]);
  });

  it("R14-e: oil at 10 litres is running low", () => {
    const desk = createRationDesk();
    addAll(desk, { flour: 20, rice: 20, sugar: 20, oil: 10, daal: 20 });

    expect(desk.getLowStockItems()).toEqual(["oil"]);
  });

  it("R14-f: only the low items are listed, in item order", () => {
    const desk = createRationDesk();
    addAll(desk, { flour: 5, rice: 25, sugar: 10, oil: 11 });

    expect(desk.getLowStockItems()).toEqual(["flour", "sugar", "daal"]);
  });

  it("R14-g: all five items at 10 or less are all listed", () => {
    const desk = createRationDesk();

    expect(desk.getLowStockItems()).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
  });
});

describe("R15: stock is never below 0", () => {
  it("R15-a: a new desk is exactly 0 for every item, never below", () => {
    const stock = createRationDesk().getStock();

    for (const item of ITEMS) {
      expect(stock[item]).toBe(0);
      expect(stock[item]).toBeGreaterThanOrEqual(0);
    }
  });

  it("R15-b: a refused -1 leaves rice at 3", () => {
    const desk = createRationDesk();
    addAll(desk, { rice: 3 });

    expect(desk.addStock("rice", -1).ok).toBe(false);
    expect(desk.getStock().rice).toBe(3);
  });

  it("R15-c: a refused 0 leaves flour at 0", () => {
    const desk = createRationDesk();

    expect(desk.addStock("flour", 0).ok).toBe(false);
    expect(desk.getStock().flour).toBe(0);
  });

  it("R15-d: a refused 2.5 leaves oil at 0", () => {
    const desk = createRationDesk();

    expect(desk.addStock("oil", 2.5).ok).toBe(false);
    expect(desk.getStock().oil).toBe(0);
  });
});
