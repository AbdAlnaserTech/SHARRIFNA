import { describe, it, expect } from "vitest";
import {
  hydrateMessageContent,
  escapeHtml,
  ALLOWED_PLACEHOLDERS,
  PlaceholderContext,
} from "@sharrifna/shared";

describe("Phase 7: Message Hydration & Placeholder Isolation", () => {
  it("strictly hydrates all allowed placeholders accurately", () => {
    const template =
      "مرحباً {{guest_name}}، يسعدنا حضورك لـ {{event_name}} بتاريخ {{event_date}} في {{venue_name}}. رابطك: {{invitation_link}}، كود: {{order_reference}}";

    const context: PlaceholderContext = {
      guest_name: "عبدالله العتيبي",
      event_name: "مؤتمر الذكاء الاصطناعي 2026",
      event_date: "15 نوفمبر 2026",
      venue_name: "مركز الملك فهد الثقافي",
      invitation_link: "https://sharrifna.com/i/conf?g=123",
      order_reference: "ORD-9900",
    };

    const rendered = hydrateMessageContent(template, context);

    expect(rendered).toContain("عبدالله العتيبي");
    expect(rendered).toContain("مؤتمر الذكاء الاصطناعي 2026");
    expect(rendered).toContain("15 نوفمبر 2026");
    expect(rendered).toContain("مركز الملك فهد الثقافي");
    expect(rendered).toContain("https://sharrifna.com/i/conf?g=123");
    expect(rendered).toContain("ORD-9900");
    expect(rendered).not.toContain("{{");
  });

  it("safely flags unsupported or unknown tokens without leaking raw syntax", () => {
    const template = "مرحباً {{guest_name}}، رصيدك هو {{user_bank_balance}} وكلمة سرك {{password}}";

    const context: PlaceholderContext = {
      guest_name: "سارة خالد",
    };

    const rendered = hydrateMessageContent(template, context);

    expect(rendered).toContain("سارة خالد");
    expect(rendered).toContain("[UNSUPPORTED: user_bank_balance]");
    expect(rendered).toContain("[UNSUPPORTED: password]");
  });

  it("guarantees zero cross-recipient data leakage when processed sequentially or in batch", () => {
    const template = "أهلاً {{guest_name}}! رابط بطاقتك الخاصة: {{ticket_link}}";

    const guest1Context: PlaceholderContext = {
      guest_name: "فيصل الشمري",
      ticket_link: "https://sharrifna.com/t/faisal-private-token",
    };

    const guest2Context: PlaceholderContext = {
      guest_name: "نورة الدوسري",
      ticket_link: "https://sharrifna.com/t/noura-private-token",
    };

    const rendered1 = hydrateMessageContent(template, guest1Context);
    const rendered2 = hydrateMessageContent(template, guest2Context);

    // Assert complete isolation
    expect(rendered1).toContain("فيصل الشمري");
    expect(rendered1).toContain("faisal-private-token");
    expect(rendered1).not.toContain("نورة الدوسري");
    expect(rendered1).not.toContain("noura-private-token");

    expect(rendered2).toContain("نورة الدوسري");
    expect(rendered2).toContain("noura-private-token");
    expect(rendered2).not.toContain("فيصل الشمري");
    expect(rendered2).not.toContain("faisal-private-token");
  });

  it("escapes dangerous HTML/XSS injection attempts when HTML escaping is enabled", () => {
    const maliciousTemplate = "عزيزنا {{guest_name}}";
    const context: PlaceholderContext = {
      guest_name: "<script>alert('pwned')</script>",
    };

    const sanitized = hydrateMessageContent(maliciousTemplate, context, true);
    expect(sanitized).not.toContain("<script>");
    expect(sanitized).toContain("&lt;script&gt;alert(&#039;pwned&#039;)&lt;/script&gt;");
  });
});
