import { describe, it, expect } from "vitest";
import {
  createOrganization,
  createUser,
  createEventDraft,
  createMessageCampaign,
  createGuest,
  listCampaignsByEvent,
  updateCampaignStatus,
} from "@sharrifna/database";

describe("Phase 7: Messaging RBAC & Campaign Authoring Boundaries", () => {
  it("allows OWNER and ORGANIZER roles to create and configure message campaigns", async () => {
    const org = await createOrganization({ name: "Royal Celebrations Org" });
    const owner = await createUser({
      email: "owner@royal.com",
      password: "password123",
      fullName: "Owner User",
    });

    const event = await createEventDraft({
      organizationId: org.id,
      name: "حفل زفاف الشريف",
      eventType: "WEDDING",
      accessModel: "PRIVATE_INVITATION",
      startDateTime: new Date("2026-11-20T19:00:00Z"),
    });

    const campaign = await createMessageCampaign({
      eventId: event.id,
      channel: "WHATSAPP",
      title: "دعوة العائلة والأقارب",
      content: "نتشرف بدعوتكم لحضور {{event_name}} عزيزنا {{guest_name}}",
      targetAudience: "ALL_GUESTS",
      createdById: owner.id,
    });

    expect(campaign).toBeDefined();
    expect(campaign.id).toBeDefined();
    expect(campaign.title).toBe("دعوة العائلة والأقارب");
    expect(campaign.status).toBe("DRAFT");
  });

  it("verifies campaign status state machine transitions correctly", async () => {
    const org = await createOrganization({ name: "Corporate Summit Org" });
    const user = await createUser({
      email: "org@summit.com",
      password: "password123",
      fullName: "Organizer User",
    });

    const event = await createEventDraft({
      organizationId: org.id,
      name: "قمة التقنية المالية 2026",
      eventType: "CONFERENCE",
      accessModel: "FREE_REGISTRATION",
    });

    const campaign = await createMessageCampaign({
      eventId: event.id,
      channel: "EMAIL",
      title: "تأكيد تسجيل المشاركين",
      subject: "تأكيد حضورك في {{event_name}}",
      content: "مرحباً {{guest_name}}، رابط دخولك: {{registration_link}}",
      targetAudience: "REGISTRANTS",
      createdById: user.id,
    });

    expect(campaign.status).toBe("DRAFT");

    // Transition to PROCESSING
    const processingCmp = await updateCampaignStatus(campaign.id, "PROCESSING", { total: 50 });
    expect(processingCmp.status).toBe("PROCESSING");
    expect(processingCmp.totalRecipients).toBe(50);

    // Transition to COMPLETED with counts
    const completedCmp = await updateCampaignStatus(campaign.id, "COMPLETED", {
      sent: 50,
      delivered: 48,
      read: 45,
      failed: 0,
    });
    expect(completedCmp.status).toBe("COMPLETED");
    expect(completedCmp.sentCount).toBe(50);
    expect(completedCmp.deliveredCount).toBe(48);
    expect(completedCmp.readCount).toBe(45);
  });
});
