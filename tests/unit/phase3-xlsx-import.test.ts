import { describe, it, expect } from "vitest";
import { parseAndValidateGuestRows, parseXlsxWorkbookBuffer } from "@sharrifna/database";
import * as XLSX from "xlsx";

describe("Phase 3 Comprehensive XLSX & CSV Import Test Suite", () => {
  const existingGuests = [
    { name: "فهد العتيبي", mobile: "+966501112233", email: "fahad@example.com" },
  ];

  // Helper to construct in-memory XLSX buffer from data rows
  function createXlsxBuffer(sheetData: any[][]): Buffer {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(sheetData);
    XLSX.utils.book_append_sheet(wb, ws, "Guests");
    return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  }

  it("1. Parses real XLSX workbook with Arabic headers correctly", () => {
    const sheetData = [
      ["الاسم", "الجوال", "البريد الإلكتروني", "المرافقين", "المجموعة", "نوع الدخول"],
      ["عبد الرحمن السالم", "+966509988776", "salem@example.com", 3, "عائلة العريس", "VIP"],
      ["منى الشمري", "+966551122334", "muna@example.com", 1, "صديقات العروس", "GENERAL"],
    ];
    const buffer = createXlsxBuffer(sheetData);

    const result = parseXlsxWorkbookBuffer(buffer, existingGuests);

    expect(result.totalRows).toBe(2);
    expect(result.validRows).toHaveLength(2);
    expect(result.invalidRows).toHaveLength(0);

    const first = result.validRows[0]!;
    expect(first.name).toBe("عبد الرحمن السالم");
    expect(first.mobile).toBe("+966509988776");
    expect(first.email).toBe("salem@example.com");
    expect(first.companionsAllowed).toBe(3);
    expect(first.groupName).toBe("عائلة العريس");
    expect(first.accessType).toBe("VIP");

    const second = result.validRows[1]!;
    expect(second.name).toBe("منى الشمري");
    expect(second.accessType).toBe("GENERAL");
  });

  it("2. Parses real XLSX workbook with English headers correctly", () => {
    const sheetData = [
      ["name", "mobile", "email", "companions", "group", "accessType"],
      ["John Doe", "+14155552671", "john.doe@tech.org", 2, "Speakers", "VIP"],
      ["Jane Smith", "+14155552672", "jane@design.io", 0, "Attendees", "GENERAL"],
    ];
    const buffer = createXlsxBuffer(sheetData);

    const result = parseXlsxWorkbookBuffer(buffer, existingGuests);

    expect(result.totalRows).toBe(2);
    expect(result.validRows).toHaveLength(2);
    expect(result.validRows[0]!.name).toBe("John Doe");
    expect(result.validRows[0]!.companionsAllowed).toBe(2);
    expect(result.validRows[0]!.accessType).toBe("VIP");
  });

  it("3. Handles empty workbook sheets gracefully", () => {
    const buffer = createXlsxBuffer([]);
    const result = parseXlsxWorkbookBuffer(buffer, existingGuests);

    expect(result.totalRows).toBe(0);
    expect(result.validRows).toHaveLength(0);
    expect(result.invalidRows).toHaveLength(0);
  });

  it("4. Rejects corrupted or invalid workbook buffers safely", () => {
    const corruptedBuffer = Buffer.from("this-is-not-a-valid-xlsx-zip-file-stream");

    expect(() => {
      parseXlsxWorkbookBuffer(corruptedBuffer, existingGuests);
    }).toThrow("INVALID_XLSX");
  });

  it("5. Detects duplicates against existing guests in XLSX import", () => {
    const sheetData = [
      ["name", "mobile", "email", "companions"],
      ["Duplicate Phone", "+966501112233", "different@example.com", 0], // Duplicate phone with existing guest
      ["Duplicate Email", "+966509999999", "fahad@example.com", 1],     // Duplicate email with existing guest
      ["Unique Guest", "+966508888888", "unique@example.com", 0],
    ];
    const buffer = createXlsxBuffer(sheetData);

    const result = parseXlsxWorkbookBuffer(buffer, existingGuests);

    expect(result.totalRows).toBe(3);
    expect(result.validRows).toHaveLength(3);
    expect(result.duplicateWarnings).toHaveLength(2);
    expect(result.duplicateWarnings[0]!.contact).toBe("+966501112233");
    expect(result.duplicateWarnings[1]!.contact).toBe("fahad@example.com");
  });

  it("6. Reliably processes large datasets of 1,000 XLSX rows with high performance", () => {
    const largeSheetData: any[][] = [
      ["name", "mobile", "email", "companions", "group", "accessType"],
    ];

    for (let i = 1; i <= 1000; i++) {
      largeSheetData.push([
        `الضيف الكريم ${i}`,
        `+96650${String(i).padStart(7, "0")}`,
        `guest_${i}@sharrifna-benchmark.sa`,
        i % 4, // 0 to 3 companions
        i % 2 === 0 ? "VIP Family" : "General Friends",
        i % 10 === 0 ? "VIP" : "GENERAL",
      ]);
    }

    const startMs = Date.now();
    const buffer = createXlsxBuffer(largeSheetData);
    const result = parseXlsxWorkbookBuffer(buffer, existingGuests);
    const durationMs = Date.now() - startMs;

    expect(result.totalRows).toBe(1000);
    expect(result.validRows).toHaveLength(1000);
    expect(result.invalidRows).toHaveLength(0);
    expect(result.validRows[0]!.name).toBe("الضيف الكريم 1");
    expect(result.validRows[999]!.name).toBe("الضيف الكريم 1000");
    // Ensure processing 1,000 rows executes under 2 seconds
    expect(durationMs).toBeLessThan(2000);
  });
});
