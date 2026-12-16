/**
 * ZATCA Phase 1 Simplified Tax Invoice QR (TLV Base64) Encoder.
 * Follows Saudi Zakat, Tax and Customs Authority TLV specification:
 *  Tag 1: Seller Name
 *  Tag 2: VAT Registration Number
 *  Tag 3: Invoice Timestamp (ISO-8601)
 *  Tag 4: Invoice Total (including VAT, decimal 2dp)
 *  Tag 5: VAT Total (decimal 2dp)
 */

export interface ZatcaPhase1QrInput {
  sellerName: string;
  vatNumber: string;
  timestampIso: string;
  totalWithVat: string | number;
  vatTotal: string | number;
}

function encodeTlvField(tag: number, value: string): Uint8Array {
  const encoder = new TextEncoder();
  const valueBytes = encoder.encode(value.trim());
  const clamped = valueBytes.length > 255 ? valueBytes.slice(0, 255) : valueBytes;
  const out = new Uint8Array(2 + clamped.length);
  out[0] = tag & 0xff;
  out[1] = clamped.length & 0xff;
  out.set(clamped, 2);
  return out;
}

function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes).toString("base64");
  }
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary);
}

function formatMoney2dp(val: string | number): string {
  const num = typeof val === "number" ? val : Number.parseFloat(String(val));
  return Number.isFinite(num) ? num.toFixed(2) : "0.00";
}

export function buildZatcaTlvQrBase64(input: ZatcaPhase1QrInput): string {
  const parts: Uint8Array[] = [
    encodeTlvField(1, input.sellerName || "INVAILIX"),
    encodeTlvField(2, input.vatNumber || "000000000000000"),
    encodeTlvField(3, input.timestampIso || new Date().toISOString()),
    encodeTlvField(4, formatMoney2dp(input.totalWithVat)),
    encodeTlvField(5, formatMoney2dp(input.vatTotal)),
  ];

  const totalLength = parts.reduce((sum, p) => sum + p.length, 0);
  const combined = new Uint8Array(totalLength);
  let offset = 0;
  for (const part of parts) {
    combined.set(part, offset);
    offset += part.length;
  }

  return bytesToBase64(combined);
}
