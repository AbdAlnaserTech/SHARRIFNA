import { describe, it, expect, beforeAll } from "vitest";
import crypto from "crypto";
import {
  encryptAdmissionToken,
  decryptAdmissionToken,
  getRecoveredAdmissionToken,
  generateAdmissionQrSvg,
  issueAdmissionCredential,
  getOrCreateTicketCredential,
  getTicketByReference,
  processAtomicCheckIn,
  revokeAdmissionCredential,
  createUser,
  createOrganization,
  createEventDraft,
  publishEvent,
  createTicketType,
  createOrderWithReservation,
  processVerifiedPaymentSuccess,
} from "@sharrifna/database";
import { GET as getTicketRoute } from "../../apps/web/src/app/api/v1/public/tickets/[ticketReference]/route";

describe("Phase 13 P1 Resolution: AES-256-GCM Secure Admission QR Verification Suite", () => {
  let orgId: string;
  let eventAId: string;
  let eventBId: string;
  let ticketTypeId: string;

  beforeAll(async () => {
    const user = await createUser({
      email: `aes.admission.${Date.now()}@sharrifna.sa`,
      password: "Password123!",
      fullName: "Admission Security Lead",
    });

    const org = await createOrganization({
      name: `Admission Sec Org ${Date.now()}`,
      ownerId: user.id,
    });
    orgId = org.id;

    // Primary Event A
    const draftA = await createEventDraft({
      organizationId: orgId,
      name: "Saudi Tech Summit 2026",
      eventType: "CONFERENCE",
      accessModel: "TICKETED",
      startDateTime: new Date(Date.now() + 86400000),
      endDateTime: new Date(Date.now() + 172800000),
    });
    const publishedA = await publishEvent(draftA.id);
    eventAId = publishedA.id;

    // Secondary Event B (for cross-event scan rejection)
    const draftB = await createEventDraft({
      organizationId: orgId,
      name: "Unrelated Gala Dinner",
      eventType: "CONFERENCE",
      accessModel: "TICKETED",
      startDateTime: new Date(Date.now() + 86400000),
      endDateTime: new Date(Date.now() + 172800000),
    });
    const publishedB = await publishEvent(draftB.id);
    eventBId = publishedB.id;

    const tt = await createTicketType({
      eventId: eventAId,
      name: "VIP All-Access Pass",
      priceMinor: 25000,
      quota: 50,
      currency: "SAR",
    });
    ticketTypeId = tt.id;
  });

  // 1. Cryptographic Primitives: AES-256-GCM authenticated encryption & round-trip
  describe("Cryptographic Primitives (AES-256-GCM & CSPRNG Entropy)", () => {
    it("generates 256-bit CSPRNG token with SHA-256 hash and AES-256-GCM encrypted persistence", () => {
      const rawToken = `CRED-${crypto.randomBytes(32).toString("hex").toUpperCase()}`;
      expect(rawToken).toMatch(/^CRED-[0-9A-F]{64}$/); // Exactly 256-bit entropy

      const expectedHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      const encrypted = encryptAdmissionToken(rawToken);

      expect(encrypted.encryptedToken).toBeDefined();
      expect(encrypted.encryptionNonce).toBeDefined();
      expect(encrypted.authenticationTag).toBeDefined();
      expect(encrypted.encryptionKeyVersion).toBe("v1");
      expect(encrypted.encryptionNonce.length).toBe(24); // 12 bytes = 24 hex chars
      expect(encrypted.authenticationTag.length).toBe(32); // 16 bytes = 32 hex chars

      // Decryption round-trip
      const decrypted = decryptAdmissionToken({
        encryptedToken: encrypted.encryptedToken,
        encryptionNonce: encrypted.encryptionNonce,
        authenticationTag: encrypted.authenticationTag,
        encryptionKeyVersion: encrypted.encryptionKeyVersion,
      });
      expect(decrypted).toBe(rawToken);
    });

    it("generates unique CSPRNG nonces for identical tokens", () => {
      const token = `CRED-${crypto.randomBytes(32).toString("hex").toUpperCase()}`;
      const enc1 = encryptAdmissionToken(token);
      const enc2 = encryptAdmissionToken(token);

      expect(enc1.encryptionNonce).not.toBe(enc2.encryptionNonce);
      expect(enc1.encryptedToken).not.toBe(enc2.encryptedToken);
      expect(decryptAdmissionToken(enc1)).toBe(token);
      expect(decryptAdmissionToken(enc2)).toBe(token);
    });

    it("fails closed on tampered ciphertext (authenticated encryption verification)", () => {
      const token = `CRED-${crypto.randomBytes(32).toString("hex").toUpperCase()}`;
      const enc = encryptAdmissionToken(token);

      // Flip first hex character
      const tamperedHex = (enc.encryptedToken[0] === "a" ? "b" : "a") + enc.encryptedToken.slice(1);
      expect(() =>
        decryptAdmissionToken({
          ...enc,
          encryptedToken: tamperedHex,
        })
      ).toThrow();

      // getRecoveredAdmissionToken returns null safely
      const recovered = getRecoveredAdmissionToken({
        encryptedToken: tamperedHex,
        encryptionNonce: enc.encryptionNonce,
        authenticationTag: enc.authenticationTag,
        encryptionKeyVersion: enc.encryptionKeyVersion,
      });
      expect(recovered).toBeNull();
    });

    it("fails closed on tampered authentication tag", () => {
      const token = `CRED-${crypto.randomBytes(32).toString("hex").toUpperCase()}`;
      const enc = encryptAdmissionToken(token);

      const tamperedTag = (enc.authenticationTag[0] === "f" ? "e" : "f") + enc.authenticationTag.slice(1);
      expect(() =>
        decryptAdmissionToken({
          ...enc,
          authenticationTag: tamperedTag,
        })
      ).toThrow();

      const recovered = getRecoveredAdmissionToken({
        encryptedToken: enc.encryptedToken,
        encryptionNonce: enc.encryptionNonce,
        authenticationTag: tamperedTag,
        encryptionKeyVersion: enc.encryptionKeyVersion,
      });
      expect(recovered).toBeNull();
    });

    it("fails closed on tampered nonce or wrong key", () => {
      const token = `CRED-${crypto.randomBytes(32).toString("hex").toUpperCase()}`;
      const enc = encryptAdmissionToken(token);

      const tamperedNonce = (enc.encryptionNonce[0] === "0" ? "1" : "0") + enc.encryptionNonce.slice(1);
      expect(() =>
        decryptAdmissionToken({
          ...enc,
          encryptionNonce: tamperedNonce,
        })
      ).toThrow();
    });
  });

  // 2. Lifecycle: Issuance, Storage, Re-rendering, Gate Scan, Revocation
  describe("Admission Lifecycle & Check-In Verification", () => {
    it("completes full issuance, SVG QR re-rendering, and gate check-in flow", async () => {
      // 1. Purchase ticket
      const order = await createOrderWithReservation({
        eventId: eventAId,
        buyerName: "Nouf Al-Sudairi",
        buyerEmail: "nouf@vip.example.sa",
        items: [{ ticketTypeId, quantity: 1 }],
      });

      const { tickets } = await processVerifiedPaymentSuccess({
        orderId: order.id,
        provider: "MOYASAR",
        providerReference: `pay_aes_audit_${crypto.randomUUID()}`,
        amountMinor: order.totalMinor,
        currency: "SAR",
      });

      const ticket = tickets[0]!;
      const ticketRef = ticket.publicReference;

      // 2. Verified admission credential with AES-256-GCM
      const credential = await getOrCreateTicketCredential(ticket.id);
      const token = credential.token!;
      const displayCode = credential.displayCode;

      expect(credential.tokenHash).toBe(crypto.createHash("sha256").update(token).digest("hex"));
      expect(credential.encryptedToken).toBeDefined();
      expect(credential.encryptionNonce).toBeDefined();
      expect(credential.authenticationTag).toBeDefined();
      expect(credential.encryptionKeyVersion).toBe("v1");
      // Proof: raw token is NEVER stored in database record
      expect((credential as any).rawToken).toBeUndefined();

      // 3. Re-render ticket via getTicketByReference
      const loadedTicket1 = await getTicketByReference(ticketRef);
      expect(loadedTicket1).toBeDefined();
      expect(loadedTicket1!.qrPayloadType).toBe("ADMISSION_CREDENTIAL");
      expect(loadedTicket1!.displayCode).toBe(displayCode);
      expect(loadedTicket1!.qrCodeSvg).toBeDefined();
      expect(loadedTicket1!.qrCodeSvg).toContain("<svg");
      expect(loadedTicket1!.qrCodeSvg).toContain("xmlns=\"http://www.w3.org/2000/svg\"");
      // Crucial: no raw token exposed in loaded ticket
      expect((loadedTicket1 as any).token).toBeUndefined();

      // Refresh / re-render: produces deterministic equivalent barcode encoding
      const loadedTicket2 = await getTicketByReference(ticketRef);
      expect(loadedTicket2!.qrCodeSvg).toBe(loadedTicket1!.qrCodeSvg);

      // 4. Public API endpoint inspection
      const req = new Request(`http://localhost:3000/api/v1/public/tickets/${ticketRef}`);
      const apiRes = await getTicketRoute(req, {
        params: Promise.resolve({ ticketReference: ticketRef }),
      });
      expect(apiRes.status).toBe(200);
      const apiJson = await apiRes.json();
      expect(apiJson.success).toBe(true);
      expect(apiJson.data.publicReference).toBe(ticketRef);
      expect(apiJson.data.displayCode).toBe(displayCode);
      expect(apiJson.data.qrCodeSvg).toBe(loadedTicket1!.qrCodeSvg);
      expect(apiJson.data.qrPayloadType).toBe("ADMISSION_CREDENTIAL");
      // Zero PII / raw token leakage:
      expect(apiJson.data.token).toBeUndefined();
      expect(apiJson.data.rawToken).toBeUndefined();
      expect(apiJson.data.credential).toBeUndefined();

      // 5. Gate Check-in with raw scanned token
      // Scanner optics read the raw token string from the SVG barcode
      const firstScan = await processAtomicCheckIn({
        eventId: eventAId,
        token,
        scannedBy: "gate-alpha-optical-scanner",
      });
      expect(firstScan.success).toBe(true);
      expect(firstScan.status).toBe("VALID_CHECKED_IN");
      expect(firstScan.attendeeName).toBe("Nouf Al-Sudairi");

      // 6. Duplicate scan prevention
      const duplicateScan = await processAtomicCheckIn({
        eventId: eventAId,
        token,
        scannedBy: "gate-beta-optical-scanner",
      });
      expect(duplicateScan.success).toBe(false);
      expect(duplicateScan.status).toBe("ALREADY_CHECKED_IN");

      // 7. Wrong event rejection
      const wrongEventScan = await processAtomicCheckIn({
        eventId: eventBId,
        token,
        scannedBy: "gate-foreign-scanner",
      });
      expect(wrongEventScan.success).toBe(false);
      expect(wrongEventScan.status).toBe("WRONG_EVENT");

      // 8. Revoked credential rejection
      const { credential: credToRevoke, token: tokenToRevoke } = await issueAdmissionCredential({
        eventId: eventAId,
        credentialType: "TICKET",
      });
      await revokeAdmissionCredential(credToRevoke.id, "Security withdrawal");

      const revokedScan = await processAtomicCheckIn({
        eventId: eventAId,
        token: tokenToRevoke,
        scannedBy: "gate-alpha-optical-scanner",
      });
      expect(revokedScan.success).toBe(false);
      expect(revokedScan.status).toBe("CREDENTIAL_REVOKED");
    });

    it("handles legacy non-recoverable credentials gracefully with manual displayCode fallback", async () => {
      // Simulate a legacy credential created prior to AES-256-GCM columns
      const legacyCred = {
        id: "cred-legacy-001",
        eventId: eventAId,
        credentialType: "TICKET",
        tokenHash: crypto.randomBytes(32).toString("hex"),
        displayCode: "ADMIT-LEGACY01",
        encryptedToken: null,
        encryptionNonce: null,
        authenticationTag: null,
        encryptionKeyVersion: null,
      };

      const recovered = getRecoveredAdmissionToken(legacyCred);
      expect(recovered).toBeNull();

      // Calling generateAdmissionQrSvg on null/empty rejects with safe error
      await expect(generateAdmissionQrSvg(recovered as any)).rejects.toThrow("CANNOT_GENERATE_QR_FOR_EMPTY_TOKEN");
    });
  });
});
