import { NextResponse } from "next/server";
import { getPlatformTaxProfile } from "@sharrifna/database";
import { buildDefaultTaxProfile, createSuccessResponse } from "@sharrifna/shared";

/**
 * GET /api/v1/settings/tax
 * Public read-only endpoint exposing the active tax registration status
 * (toggled by Platform Super Admin when the company officially registers for VAT).
 */
export async function GET() {
  const taxProfile = await getPlatformTaxProfile().catch(() => buildDefaultTaxProfile());
  return NextResponse.json(createSuccessResponse(taxProfile));
}
