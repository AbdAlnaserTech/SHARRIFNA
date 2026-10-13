import { describe, it, expect } from "vitest";
import { parseAndValidateGuestRows } from "@sharrifna/database";

describe("Phase 3 CSV/XLSX Guest Parsing & Normalization Unit Tests", () => {
  const existingGuests = [
    { name: "فهد العتيبي", mobile: "+966501112233", email: "fahad@example.com" },
  ];

  it("normalizes Arabic and English columns and strips whitespaces", () => {
    const rawRows = [
      {
        الاسم: "سارة الأحمد ",
        الجوال: "+966509998877 ",
        البريد: " SARAH@EXAMPLE.COM ",
        المرافقين: "2",
        المجموعة: "VIP Guests",
      },
      {
        name: "Omar Khaled",
        phone: "+966551234567",
        email: "omar@company.org",
        companions: 0,
        group: "Friends",
      },
    ];

    const result = parseAndValidateGuestRows(rawRows, existingGuests);

    expect(result.totalRows).toBe(2);
    expect(result.validRows).toHaveLength(2);
    expect(result.invalidRows).toHaveLength(0);

    const first = result.validRows[0]!;
    expect(first.name).toBe("سارة الأحمد");
    expect(first.mobile).toBe("+966509998877");
    expect(first.email).toBe("sarah@example.com");
    expect(first.companionsAllowed).toBe(2);
    expect(first.groupName).toBe("VIP Guests");

    const second = result.validRows[1]!;
    expect(second.name).toBe("Omar Khaled");
    expect(second.companionsAllowed).toBe(0);
  });

  it("catches invalid rows with missing or short names", () => {
    const rawRows = [
      { name: "A", mobile: "+966500000001" }, // Name too short (<2 chars)
      { name: "", mobile: "+966500000002" }, // Missing name
    ];

    const result = parseAndValidateGuestRows(rawRows, existingGuests);
    expect(result.validRows).toHaveLength(0);
    expect(result.invalidRows).toHaveLength(2);
    expect(result.invalidRows[0]!.issues[0]).toContain("Name is required");
  });

  it("flags duplicate warnings against existing guest contacts", () => {
    const rawRows = [
      { name: "فهد مكرر", mobile: "+966501112233", email: "diff@example.com" },
      { name: "ضيف جديد", mobile: "+966507777777", email: "fahad@example.com" },
    ];

    const result = parseAndValidateGuestRows(rawRows, existingGuests);
    expect(result.validRows).toHaveLength(2);
    expect(result.duplicateWarnings).toHaveLength(2);
    expect(result.duplicateWarnings[0]!.contact).toBe("+966501112233");
    expect(result.duplicateWarnings[1]!.contact).toBe("fahad@example.com");
  });
});
