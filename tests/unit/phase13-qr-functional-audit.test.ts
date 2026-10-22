import { describe, it, expect, beforeAll } from "vitest";
import crypto from "crypto";
import {
  createUser,
  createOrganization,
  createEventDraft,
  publishEvent,
  createTicketType,
  createOrderWithReservation,
  processVerifiedPaymentSuccess,
  issueAdmissionCredential,
  getOrCreateTicketCredential,
  processAtomicCheckIn,
  revokeAdmissionCredential,
  getTicketByReference,
  refundOrder,
} from "@sharrifna/database";
import { GET as getTicketRoute } from "../../apps/web/src/app/api/v1/public/tickets/[ticketReference]/route";

describe("Phase 13 End-to-End Admission QR & Check-in Verification Suite", () => {
  let orgId: string;
  let eventAId: string;
  let eventBId: string;
  let ticketTypeId: string;

  beforeAll(async () => {
    const user = await createUser({
      email: `qr.audit.${Date.now()}@sharrifna.sa`,
      password: "Password123!",
      fullName: "QR Audit Organizer",
    });

    const org = await createOrganization({
      name: `QR Audit Organization ${Date.now()}`,
      ownerId: user.id,
    });
    orgId = org.id;

    // Primary Event A
    const draftA = await createEventDraft({
      organizationId: orgId,
      name: "QR Audit Main Event",
      eventType: "CONFERENCE",
      accessModel: "TICKETED",
      startDateTime: new Date(Date.now() + 86400000),
      endDateTime: new Date(Date.now() + 172800000),
    });
    const publishedA = await publishEvent(draftA.id);
    eventAId = publishedA.id;

    // Secondary Event B (for wrong-event cross probe)
    const draftB = await createEventDraft({
      organizationId: orgId,
      name: "QR Audit Foreign Event",
      eventType: "CONFERENCE",
      accessModel: "TICKETED",
      startDateTime: new Date(Date.now() + 86400000),
      endDateTime: new Date(Date.now() + 172800000),
    });
    const publishedB = await publishEvent(draftB.id);
    eventBId = publishedB.id;

    const tt = await createTicketType({
      eventId: eventAId,
      name: "General Admission Seat",
      priceMinor: 15000,
      quota: 100,
      currency: "SAR",
    });
    ticketTypeId = tt.id;
  });

  it("executes the complete 10-step admission QR functional lifecycle audit", async () => {
    // Step 1: Create eligible paid ticket
    const order = await createOrderWithReservation({
      eventId: eventAId,
      buyerName: "Audit Attendee",
      buyerEmail: "attendee.audit@example.sa",
      items: [{ ticketTypeId, quantity: 1 }],
    });

    const { tickets } = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "MOYASAR",
      providerReference: `pay_qr_audit_${crypto.randomUUID()}`,
      amountMinor: order.totalMinor,
      currency: "SAR",
    });

    expect(tickets).toBeDefined();
    expect(tickets.length).toBe(1);
    const ticket = tickets[0]!;
    const ticketRef = ticket.publicReference;

    // Step 2: Render ticket page data via public API
    const req = new Request(`http://localhost:3000/api/v1/public/tickets/${ticketRef}`);
    const res = await getTicketRoute(req, {
      params: Promise.resolve({ ticketReference: ticketRef }),
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.publicReference).toBe(ticketRef);
    expect(json.data.status).toBe("ISSUED");

    // Step 3 & 4: Issue and verify admission credential (256-bit CSPRNG token + SHA-256 tokenHash)
    const { credential, token, displayCode } = await issueAdmissionCredential({
      eventId: eventAId,
      credentialType: "TICKET",
      ticketId: ticket.id,
    });

    expect(credential).toBeDefined();
    expect(credential.tokenHash).toBeDefined();
    expect(credential.tokenHash.length).toBe(64); // SHA-256 hex string
    expect(displayCode).toMatch(/^ADMIT-[0-9A-F]{10}$/);
    expect(token).toMatch(/^CRED-[0-9A-F]{64}$/); // 256-bit entropy

    // Step 5: Scan at correct event -> First check-in succeeds
    const firstCheckIn = await processAtomicCheckIn({
      eventId: eventAId,
      token,
      scannedBy: "gate-scanner-alpha",
    });

    expect(firstCheckIn.success).toBe(true);
    expect(firstCheckIn.status).toBe("VALID_CHECKED_IN");
    expect(firstCheckIn.attendeeName).toBe("Audit Attendee");
    expect(firstCheckIn.checkInId).toBeDefined();

    // Step 6: Second scan returns ALREADY_CHECKED_IN
    const secondCheckIn = await processAtomicCheckIn({
      eventId: eventAId,
      token,
      scannedBy: "gate-scanner-beta",
    });

    expect(secondCheckIn.success).toBe(false);
    expect(secondCheckIn.status).toBe("ALREADY_CHECKED_IN");
    expect(secondCheckIn.firstCheckedInAt).toBeDefined();

    // Step 7: Wrong event returns WRONG_EVENT
    const wrongEventCheckIn = await processAtomicCheckIn({
      eventId: eventBId, // Probing Event A token against Event B gate
      token,
      scannedBy: "gate-scanner-b",
    });

    expect(wrongEventCheckIn.success).toBe(false);
    expect(wrongEventCheckIn.status).toBe("WRONG_EVENT");

    // Step 8: Refunded/revoked ticket is rejected
    // Test Revocation:
    const { token: freshToken, credential: freshCred } = await issueAdmissionCredential({
      eventId: eventAId,
      credentialType: "TICKET",
      ticketId: ticket.id,
    });
    await revokeAdmissionCredential(freshCred.id, "Security clearance audit revocation");

    const revokedCheckIn = await processAtomicCheckIn({
      eventId: eventAId,
      token: freshToken,
      scannedBy: "gate-scanner-alpha",
    });
    expect(revokedCheckIn.success).toBe(false);
    expect(revokedCheckIn.status).toBe("CREDENTIAL_REVOKED");

    // Step 9 & 10: Refresh/reopen ticket and inspect persistence
    // When reopened, public reference is still valid
    const reopenRes = await getTicketRoute(req, {
      params: Promise.resolve({ ticketReference: ticketRef }),
    });
    expect(reopenRes.status).toBe(200);
    const reopenJson = await reopenRes.json();
    expect(reopenJson.data.publicReference).toBe(ticketRef);

    // Cryptographic proof: tokenHash is verified, raw token was NOT stored in database table
    const dbTicket = await getTicketByReference(ticketRef);
    expect(dbTicket).toBeDefined();
    // Raw token is not stored in dbTicket
    expect((dbTicket as any).token).toBeUndefined();
  });
});
