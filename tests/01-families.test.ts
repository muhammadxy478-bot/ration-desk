import { describe, expect, it } from "vitest";
import { AREAS, createRationDesk, maskCnic } from "@/lib/ration-desk";
import type { FamilyInput, RationDesk } from "@/lib/ration-desk";

// Feature 1: Families. One test for every acceptance criterion in
// specs/01-families/spec.md (R1-a to R10-c, 46 tests).
// These tests fail until lib/ration-desk.ts is built. Do not weaken them.

const FULL_CNIC = "42101-1234567-1";
const MASKED_CNIC = "42101-*******-1";

function family(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Ayesha Bibi",
    cnic: FULL_CNIC,
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 20000,
    ...overrides,
  };
}

function familyCount(desk: RationDesk): number {
  const data = desk.getData() as { families?: unknown[] };
  return data.families?.length ?? 0;
}

describe("R1: name of the head of the family", () => {
  it("R1-a: saves the family as eligible with 4 members and income 20000", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family());

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("eligible");

    const saved = desk.getFamily(FULL_CNIC);
    expect(saved?.name).toBe("Ayesha Bibi");
    expect(saved?.status).toBe("eligible");
    expect(familyCount(desk)).toBe(1);
  });

  it("R1-b: refuses an empty name and saves nothing", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ name: "" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/name/i);
    expect(familyCount(desk)).toBe(0);
  });

  it("R1-c: refuses a name that is only spaces and saves nothing", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ name: "   " }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/name/i);
    expect(desk.getFamily(FULL_CNIC)).toBeUndefined();
  });
});

describe("R2: CNIC format 42101-1234567-1", () => {
  it("R2-a: accepts 42101-1234567-1", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ name: "Bilal Khan" }));

    expect(result.ok).toBe(true);
    expect(desk.getFamily(FULL_CNIC)?.name).toBe("Bilal Khan");
  });

  it("R2-b: refuses 4210112345671 without dashes and saves nothing", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ cnic: "4210112345671" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/cnic/i);
    expect(familyCount(desk)).toBe(0);
  });

  it("R2-c: refuses a first part with 4 digits (4210-1234567-1)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ cnic: "4210-1234567-1" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/cnic/i);
  });

  it("R2-d: refuses a first part with 6 digits (421012-1234567-1)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ cnic: "421012-1234567-1" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/cnic/i);
  });

  it("R2-e: refuses a middle part with 6 digits (42101-123456-1)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ cnic: "42101-123456-1" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/cnic/i);
  });

  it("R2-f: refuses a middle part with 8 digits (42101-12345678-1)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ cnic: "42101-12345678-1" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/cnic/i);
  });

  it("R2-g: refuses two digits at the end (42101-1234567-12)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ cnic: "42101-1234567-12" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/cnic/i);
  });

  it("R2-h: refuses a letter in the CNIC (4210A-1234567-1)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ cnic: "4210A-1234567-1" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/cnic/i);
  });
});

describe("R3: phone is 11 digits starting with 03", () => {
  it("R3-a: accepts 03001234567", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ phone: "03001234567" }));

    expect(result.ok).toBe(true);
  });

  it("R3-b: refuses a 10-digit phone (0300123456)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ phone: "0300123456" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/phone/i);
  });

  it("R3-c: refuses a 12-digit phone (030012345678)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ phone: "030012345678" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/phone/i);
  });

  it("R3-d: refuses a phone starting with 04 (04001234567)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ phone: "04001234567" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/phone/i);
  });

  it("R3-e: refuses a phone with a letter (0300123456a)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ phone: "0300123456a" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/phone/i);
  });
});

describe("R4: area must be one of the five", () => {
  it("R4-a: accepts each of the five areas", () => {
    const desk = createRationDesk();

    AREAS.forEach((area, index) => {
      const result = desk.registerFamily(
        family({ area, cnic: `4210${index + 1}-1234567-1` }),
      );
      expect(result.ok, `area ${area} should be accepted`).toBe(true);
    });

    expect(familyCount(desk)).toBe(AREAS.length);
  });

  it("R4-b: refuses an area outside the list (Nazimabad)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ area: "Nazimabad" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/area/i);
  });

  it("R4-c: refuses an area with the wrong case (orangi)", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ area: "orangi" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/area/i);
  });

  it("R4-d: accepts an area with an extra space around it (\"Orangi \")", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ area: "Orangi " }));

    expect(result.ok).toBe(true);
  });
});

describe("R5: members is a whole number from 1 to 20", () => {
  it("R5-a: accepts 1 member", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ members: 1 }));

    expect(result.ok).toBe(true);
  });

  it("R5-b: accepts 20 members", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ members: 20 }));

    expect(result.ok).toBe(true);
  });

  it("R5-c: refuses 0 members", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ members: 0 }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/member/i);
  });

  it("R5-d: refuses 21 members", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ members: 21 }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/member/i);
  });

  it("R5-e: refuses 2.5 members", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ members: 2.5 }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/member/i);
  });
});

describe("R6: income is a whole number of 0 or more", () => {
  it("R6-a: accepts income 0 and the status is eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ income: 0 }));

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("eligible");
  });

  it("R6-b: accepts income 160000", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ income: 160000 }));

    expect(result.ok).toBe(true);
  });

  it("R6-c: refuses income 25000.5", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ income: 25000.5 }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/income/i);
  });

  it("R6-d: refuses income -500", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ income: -500 }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/income/i);
  });
});

describe("R7: the same CNIC cannot be registered twice", () => {
  it("R7-a: refuses a second family with the same CNIC and keeps the first", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(family()).ok).toBe(true);

    const result = desk.registerFamily(family({ name: "Bilal Khan" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/already registered/i);
    expect(desk.getFamily(FULL_CNIC)?.name).toBe("Ayesha Bibi");
    expect(familyCount(desk)).toBe(1);
  });

  it("R7-b: accepts the same name with a new CNIC", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(family()).ok).toBe(true);

    const result = desk.registerFamily(
      family({ name: "Ayesha Bibi", cnic: "42201-7654321-3" }),
    );

    expect(result.ok).toBe(true);
    expect(familyCount(desk)).toBe(2);
  });
});

describe("R8: status from exact income per person", () => {
  it("R8-a: 3 members and income 24000 is 8000 each, eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ members: 3, income: 24000 }));

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("eligible");
  });

  it("R8-b: 3 members and income 23997 is 7999 each, eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ members: 3, income: 23997 }));

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("eligible");
  });

  it("R8-c: 3 members and income 24003 is 8001 each, review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ members: 3, income: 24003 }));

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("review");
  });

  it("R8-d: 10 members and income 120000 is 12000 each, review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ members: 10, income: 120000 }));

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("review");
  });

  it("R8-e: 10 members and income 119990 is 11999 each, review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ members: 10, income: 119990 }));

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("review");
  });

  it("R8-f: 3 members and income 36003 is 12001 each, not eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ members: 3, income: 36003 }));

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("not_eligible");
  });

  it("R8-g: 3 members and income 24001 is 8000.33 each, review not rounded", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ members: 3, income: 24001 }));

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("review");
    expect(result.status).not.toBe("eligible");
  });

  it("R8-h: 10 members and income 120004 is 12000.4 each, not eligible not rounded", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ members: 10, income: 120004 }));

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("not_eligible");
    expect(result.status).not.toBe("review");
  });

  it("R8-i: 20 members and income 160000 is 8000 each, eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ members: 20, income: 160000 }));

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("eligible");
  });
});

describe("R9: the full CNIC is never shown", () => {
  it("R9-a: the family row uses the masked CNIC, never the full one", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(family()).ok).toBe(true);

    const saved = desk.getFamily(FULL_CNIC);
    expect(saved).toBeDefined();
    if (!saved) return;

    expect(maskCnic(saved.cnic)).toBe(MASKED_CNIC);
    expect(maskCnic(saved.cnic)).not.toContain("1234567");
  });

  it("R9-b: the duplicate message shows the masked CNIC", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(family()).ok).toBe(true);

    const result = desk.registerFamily(family({ name: "Bilal Khan" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toContain(MASKED_CNIC);
    expect(result.error).not.toContain(FULL_CNIC);
  });

  it("R9-c: masking keeps 5 digits and 1 digit and hides the 7 in the middle", () => {
    expect(maskCnic(FULL_CNIC)).toBe(MASKED_CNIC);
    expect(maskCnic(FULL_CNIC)).toMatch(/^\d{5}-\*{7}-\d$/);
  });
});

describe("R10: a wrong detail saves nothing and shows a clear message", () => {
  it("R10-a: a 10-digit phone saves nothing and shows a message", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ phone: "0300123456" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/phone/i);
    expect(result.error.length).toBeGreaterThan(0);
    expect(familyCount(desk)).toBe(0);
    expect(desk.getFamily(FULL_CNIC)).toBeUndefined();
  });

  it("R10-b: the same CNIC is accepted after a refused attempt", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(family({ phone: "0300123456" })).ok).toBe(false);

    const result = desk.registerFamily(family());

    expect(result.ok).toBe(true);
    expect(desk.getFamily(FULL_CNIC)?.name).toBe("Ayesha Bibi");
  });

  it("R10-c: a bad phone and 0 members give one message listing both problems", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(
      family({ phone: "0300123456", members: 0 }),
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/phone/i);
    expect(result.error).toMatch(/member/i);
    expect(familyCount(desk)).toBe(0);
  });
});
