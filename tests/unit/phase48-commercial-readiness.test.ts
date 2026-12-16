import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import {
  buildZatcaTlvQrBase64,
  S3StorageProvider,
} from "@sharrifna/shared";
import {
  createContactInquiry,
  createEmailVerificationToken,
  consumeEmailVerificationToken,
  createUser,
  getPersistedBusinessCircleWorkspace,
  listContactInquiries,
  memoryStore,
  savePersistedBusinessCircleWorkspace,
  updateContactInquiryStatus,
} from "@sharrifna/database";
import { hashToken } from "@sharrifna/auth";
import { POST as postContact } from "../../apps/web/src/app/api/v1/public/contact/route";
import { POST as postVerifyEmail } from "../../apps/web/src/app/api/v1/auth/verify-email/route";

describe("Phase 48: Commercial Launch Infrastructure (ZATCA QR, Persistence, Contact API, Email Verify, R2 Upload)", () => {
  beforeEach(() => {
    memoryStore.platformSettings.clear();
    memoryStore.users.clear();
  });

  it("1. Encodes ZATCA Phase 1 TLV Base64 QR payload across all 5 tags accurately", () => {
    const encoded = buildZatcaTlvQrBase64({
      sellerName: "INVAILIX",
      vatNumber: "310000000000003",
      timestampIso: "2027-01-15T12:00:00Z",
      totalWithVat: 918.85,
      vatTotal: 119.85,
    });

    expect(encoded).toBeTruthy();
    const buf = Buffer.from(encoded, "base64");

    // Parse TLV tags back from binary buffer
    let offset = 0;
    const parsedTags: Record<number, string> = {};
    while (offset < buf.length) {
      const tag = buf[offset]!;
      const len = buf[offset + 1]!;
      const val = buf.subarray(offset + 2, offset + 2 + len).toString("utf8");
      parsedTags[tag] = val;
      offset += 2 + len;
    }

    expect(parsedTags[1]).toBe("INVAILIX");
    expect(parsedTags[2]).toBe("310000000000003");
    expect(parsedTags[3]).toBe("2027-01-15T12:00:00Z");
    expect(parsedTags[4]).toBe("918.85");
    expect(parsedTags[5]).toBe("119.85");
  });

  it("2. Isolates persisted Business Circle workspaces cleanly per organizationId", async () => {
    await savePersistedBusinessCircleWorkspace({
      organizationId: "org_alpha",
      workspace: { organizationName: "شركة ألفا القابضة", planTier: "CIRCLE_STARTER" },
    });
    await savePersistedBusinessCircleWorkspace({
      organizationId: "org_beta",
      workspace: { organizationName: "شركة بيتا المتقدمة", planTier: "CIRCLE_GROWTH" },
    });

    const alpha = await getPersistedBusinessCircleWorkspace<{ organizationName: string; planTier: string }>("org_alpha");
    const beta = await getPersistedBusinessCircleWorkspace<{ organizationName: string; planTier: string }>("org_beta");

    expect(alpha?.organizationName).toBe("شركة ألفا القابضة");
    expect(alpha?.planTier).toBe("CIRCLE_STARTER");
    expect(beta?.organizationName).toBe("شركة بيتا المتقدمة");
    expect(beta?.planTier).toBe("CIRCLE_GROWTH");
  });

  it("3. Persists public contact & Circle Enterprise quote inquiries via API & lists them for admin", async () => {
    const res = await postContact(
      new Request("http://localhost:3000/api/v1/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "سلطان الغامدي",
          email: "sultan@alghamdigroup.sa",
          phone: "0500001111",
          sector: "CORPORATE",
          subject: "طلب عرض سعر — باقة Circle Enterprise",
          message: "نحتاج باقة سنوية لتنظيم 18 مؤتمراً تنفيذياً خلال السنة القادمة.",
          planCode: "CIRCLE_ENTERPRISE",
        }),
      })
    );
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.inquiry.kind).toBe("ENTERPRISE_QUOTE");
    expect(json.data.inquiry.status).toBe("NEW");

    const listed = await listContactInquiries(20);
    expect(listed.length).toBeGreaterThanOrEqual(1);
    expect(listed[0]?.email).toBe("sultan@alghamdigroup.sa");

    const updated = await updateContactInquiryStatus({
      id: json.data.inquiry.id,
      status: "QUOTED",
      adminNotes: "Sent formal commercial proposal",
      adminUserId: "usr_admin",
    });
    expect(updated?.status).toBe("QUOTED");
  });

  it("4. Issues and verifies email verification tokens cleanly via API", async () => {
    const user = await createUser({
      email: "verify.client@invailix.sa",
      fullName: "نورة القحطاني",
      password: "Password123!",
    });

    const rawToken = "verify_token_sample_998877665544332211";
    const tokenHash = hashToken(rawToken);
    await createEmailVerificationToken(user.id, tokenHash, new Date(Date.now() + 3600 * 1000));

    const verifyRes = await postVerifyEmail(
      new Request("http://localhost:3000/api/v1/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: rawToken }),
      })
    );
    expect(verifyRes.status).toBe(200);
    const verifyJson = await verifyRes.json();
    expect(verifyJson.data.verified).toBe(true);

    // Reusing the same token must fail safely
    const replayCheck = await consumeEmailVerificationToken(tokenHash);
    expect(replayCheck.verified).toBe(false);
    expect(replayCheck.reason).toBe("ALREADY_USED");
  });

  it("5. Wires S3StorageProvider.uploadObjectBuffer, Moyasar live checkout, universal jsQR, and SEO sitemap", () => {
    const provider = new S3StorageProvider({
      endpoint: "https://r2.cloudflarestorage.com",
      region: "auto",
      accessKeyId: "test_key",
      secretAccessKey: "test_secret",
      publicCdnUrl: "https://cdn.invailix.com",
    });
    expect(typeof provider.uploadObjectBuffer).toBe("function");

    const webDir = path.resolve(process.cwd(), "apps/web/src");
    expect(fs.existsSync(path.join(webDir, "app/sitemap.ts"))).toBe(true);
    expect(fs.existsSync(path.join(webDir, "app/api/v1/checkout/moyasar/route.ts"))).toBe(true);
    expect(fs.existsSync(path.join(webDir, "app/api/v1/admin/providers/route.ts"))).toBe(true);

    const gateScanner = fs.readFileSync(path.join(webDir, "components/GateScanner.tsx"), "utf8");
    expect(gateScanner).toContain("jsQR");

    const webhookSrc = fs.readFileSync(
      path.join(webDir, "app/api/v1/webhooks/payments/[provider]/route.ts"),
      "utf8"
    );
    expect(webhookSrc).toContain("getSubscriptionInvoiceByReference");
    expect(webhookSrc).toContain("authoritativePayment.live");
  });
});
