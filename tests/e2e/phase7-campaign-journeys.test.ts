import { describe, it, expect } from "vitest";
import {
  createOrganization,
  createUser,
  createEventDraft,
  createGuest,
  createRegistration,
  createOrder,
  createTicketType,
  createTicket,
  createMessageCampaign,
  createMessageRecipientsBatch,
  updateRecipientStatus,
  updateCampaignStatus,
  findRecipientByProviderMessageId,
  recordDeliveryEvent,
  setCommunicationPreference,
  getCommunicationPreference,
} from "@sharrifna/database";
import {
  resolveMessagingProvider,
  hydrateMessageContent,
  canTransitionStatus,
} from "@sharrifna/shared";

describe("Phase 7: End-to-End Campaign Journeys & Delivery Tracking", () => {
  it("Journey A: Wedding WhatsApp Private Invitation Campaign with full delivery & read receipts", async () => {
    const org = await createOrganization({ name: "Wedding Planner Elite" });
    const user = await createUser({
      email: "planner@elite.com",
      password: "password123",
      fullName: "Wedding Host",
    });

    const event = await createEventDraft({
      organizationId: org.id,
      createdById: user.id,
      name: "زفاف آل سعودي وآل فهد",
      eventType: "WEDDING",
      accessModel: "PRIVATE_INVITATION",
      startDateTime: new Date("2026-12-01T19:30:00Z"),
      venueName: "فندق فورسيزونز الرياض",
    });

    // 1. Add Guests
    const g1 = await createGuest({
      eventId: event.id,
      name: "الأمير عبدالعزيز",
      mobile: "+966500001122",
      email: "abdulaziz@example.com",
    });

    const g2 = await createGuest({
      eventId: event.id,
      name: "الدكتور سلطان المنصور",
      mobile: "+966500003344",
      email: "sultan@example.com",
    });

    // 2. Create WhatsApp Campaign
    const campaign = await createMessageCampaign({
      eventId: event.id,
      channel: "WHATSAPP",
      title: "دعوة حفل الزفاف الرسمية",
      content: "مرحباً {{guest_name}}، نتشرف بحضوركم {{event_name}} في {{venue_name}}.\nالدعوة: {{invitation_link}}",
      targetAudience: "ALL_GUESTS",
      createdById: user.id,
    });

    // 3. Compile Recipients & Hydrate
    const recipientsData = [
      {
        guestId: g1.id,
        destination: g1.mobile!,
        recipientName: g1.name,
        renderedContent: hydrateMessageContent(campaign.content, {
          guest_name: g1.name,
          event_name: event.title,
          venue_name: event.venueName || "",
          invitation_link: `https://sharrifna.com/i/${event.id}?guest=${g1.id}`,
        }),
      },
      {
        guestId: g2.id,
        destination: g2.mobile!,
        recipientName: g2.name,
        renderedContent: hydrateMessageContent(campaign.content, {
          guest_name: g2.name,
          event_name: event.title,
          venue_name: event.venueName || "",
          invitation_link: `https://sharrifna.com/i/${event.id}?guest=${g2.id}`,
        }),
      },
    ];

    const recipients = await createMessageRecipientsBatch(campaign.id, recipientsData);
    expect(recipients).toHaveLength(2);

    // 4. Send via Provider
    const waProvider = resolveMessagingProvider("WHATSAPP");
    for (const r of recipients) {
      const res = await waProvider.sendMessage({
        destination: r.destination,
        channel: "WHATSAPP",
        recipientName: r.recipientName,
        content: r.renderedContent,
        campaignId: campaign.id,
        recipientId: r.id,
      });

      expect(res.success).toBe(true);
      expect(res.providerMessageId).toBeDefined();

      await updateRecipientStatus(r.id, {
        status: "SENT",
        providerMessageId: res.providerMessageId,
        sentAt: new Date(),
      });
    }

    // 5. Simulate Webhook Delivery & Read Events
    const r1 = await findRecipientByProviderMessageId(recipients[0].providerMessageId || "");
    expect(r1).toBeDefined();

    // Out-of-order protection test: Simulate DELIVERED then READ
    expect(canTransitionStatus(r1!.status, "DELIVERED")).toBe(true);
    await updateRecipientStatus(r1!.id, { status: "DELIVERED", deliveredAt: new Date() });

    expect(canTransitionStatus("DELIVERED", "READ")).toBe(true);
    await updateRecipientStatus(r1!.id, { status: "READ", readAt: new Date() });

    // Out-of-order rejection: Delayed SENT event arrives after READ
    expect(canTransitionStatus("READ", "SENT")).toBe(false);

    // Finalize Campaign
    const updated = await updateCampaignStatus(campaign.id, "COMPLETED", {
      total: 2,
      sent: 2,
      delivered: 2,
      read: 1,
    });

    expect(updated.status).toBe("COMPLETED");
    expect(updated.sentCount).toBe(2);
  });

  it("Journey B: Respects recipient communication opt-out preference", async () => {
    const org = await createOrganization({ name: "Conference Org" });
    const user = await createUser({
      email: "host@conf.com",
      password: "password123",
      fullName: "Conference Host",
    });

    const event = await createEventDraft({
      organizationId: org.id,
      createdById: user.id,
      name: "قمة الابتكار",
      eventType: "CONFERENCE",
      accessModel: "FREE_REGISTRATION",
    });

    // Guest opts out of SMS channel
    await setCommunicationPreference(event.id, "+966555112233", "SMS", true);

    const pref = await getCommunicationPreference(event.id, "+966555112233", "SMS");
    expect(pref).not.toBeNull();
    expect(pref?.optedOut).toBe(true);

    // Unsubscribed contact on WhatsApp remains opted-in
    const prefWa = await getCommunicationPreference(event.id, "+966555112233", "WHATSAPP");
    expect(prefWa).toBeNull();
  });

  it("Journey C: Partial failure handling when an invalid/unreachable destination is present", async () => {
    const org = await createOrganization({ name: "Exhibition Org" });
    const user = await createUser({
      email: "exhib@org.com",
      password: "password123",
      fullName: "Exhibition Admin",
    });

    const event = await createEventDraft({
      organizationId: org.id,
      createdById: user.id,
      name: "معرض جايتكس الرياض",
      eventType: "EXHIBITION",
      accessModel: "PAID_TICKETS",
    });

    const campaign = await createMessageCampaign({
      eventId: event.id,
      channel: "WHATSAPP",
      title: "تنبيه التذاكر",
      content: "تذكرتك جاهزة: {{ticket_link}}",
      targetAudience: "TICKET_HOLDERS",
      createdById: user.id,
    });

    // Destination with "0000000" triggers intentional mock provider failure
    const recipientsData = [
      {
        destination: "+966599112233", // Valid
        recipientName: "سعد التميمي",
        renderedContent: "تذكرتك جاهزة: https://sharrifna.com/t/123",
      },
      {
        destination: "+966000000000", // Invalid/Unreachable
        recipientName: "رقم خاطئ",
        renderedContent: "تذكرتك جاهزة: https://sharrifna.com/t/456",
      },
    ];

    const recipients = await createMessageRecipientsBatch(campaign.id, recipientsData);
    const provider = resolveMessagingProvider("WHATSAPP");

    let sent = 0;
    let failed = 0;

    for (const r of recipients) {
      const res = await provider.sendMessage({
        destination: r.destination,
        channel: "WHATSAPP",
        recipientName: r.recipientName,
        content: r.renderedContent,
        campaignId: campaign.id,
        recipientId: r.id,
      });

      if (res.success) {
        sent++;
        await updateRecipientStatus(r.id, { status: "SENT", providerMessageId: res.providerMessageId });
      } else {
        failed++;
        await updateRecipientStatus(r.id, {
          status: "FAILED",
          providerMessageId: res.providerMessageId,
          failureReason: res.error,
        });
      }
    }

    expect(sent).toBe(1);
    expect(failed).toBe(1);

    const finalStatus = failed > 0 && sent > 0 ? "PARTIAL_FAILURE" : "COMPLETED";
    const updated = await updateCampaignStatus(campaign.id, finalStatus, {
      total: 2,
      sent,
      failed,
    });

    expect(updated.status).toBe("PARTIAL_FAILURE");
    expect(updated.sentCount).toBe(1);
    expect(updated.failedCount).toBe(1);
  });
});
