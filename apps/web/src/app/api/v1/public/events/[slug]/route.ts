import { NextResponse } from "next/server";
import { getEventBySlug, getInvitationByEvent } from "@sharrifna/database";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

const ROYAL_WEDDING_SHOWCASE_SLUG = "invailix-royal-wedding";

/**
 * Deterministic read-only showcase payload for the flagship live demo route
 * (`/e/invailix-royal-wedding`) when PostgreSQL and memoryStore have no record.
 */
function buildRoyalWeddingShowcasePayload() {
  const showcaseEventId = "showcase_invailix_royal_wedding";
  const sectionConfig = [
    { key: "hero", visible: true, order: 1 },
    { key: "countdown", visible: true, order: 2 },
    { key: "message", visible: true, order: 3 },
    { key: "details", visible: true, order: 4 },
    { key: "calendar", visible: true, order: 5 },
    { key: "schedule", visible: true, order: 6 },
    { key: "hosts", visible: true, order: 7 },
    { key: "dressCode", visible: true, order: 8 },
    { key: "location", visible: true, order: 9 },
    { key: "notes", visible: true, order: 10 },
    { key: "cta", visible: true, order: 11 },
  ];

  return {
    id: showcaseEventId,
    name: "حفل زفاف فيصل ونورة",
    slug: ROYAL_WEDDING_SHOWCASE_SLUG,
    eventType: "WEDDING",
    accessModel: "PRIVATE_INVITATION",
    shortDescription:
      "في ليلةٍ تزدان بالورود والفرح، تتشرف عائلتا آل فهد وآل منصور بدعوتكم لمشاركتنا البهجة والسرور.",
    description:
      "أمسية زفاف ملكية في قاعة الخزامى الكبرى بالرياض، تتضمن استقبال الضيوف ومراسم الزفة الملكية ومأدبة العشاء الفاخرة.",
    startDateTime: "2027-05-29T19:30:00.000Z",
    endDateTime: "2027-05-29T23:59:00.000Z",
    timezone: "Asia/Riyadh",
    venueName: "قاعة الخزامى الكبرى — فندق الريتز كارلتون",
    address: "طريق مكة المكرمة، الهدا، الرياض",
    venueAddress: "طريق مكة المكرمة، الهدا، الرياض",
    coverImage: "/images/cinema/princess_palace_arch.webp",
    registrationEnabled: false,
    registrationCapacity: null,
    registrationOpenAt: null,
    registrationCloseAt: null,
    ticketingEnabled: false,
    isReadOnlyShowcase: true,
    brand: {
      primaryColor: "#BC9368",
      secondaryColor: "#252322",
      accentColor: "#D5B490",
      backgroundColor: "#1B1917",
      textColor: "#FBF8F3",
      headingFont: "Amiri",
      bodyFont: "Tajawal",
      borderRadiusPreset: "rounded-2xl",
      visualStyle: "ROYAL_GOLD",
      logoUrl: null,
    },
    schedules: [
      {
        id: "sched_showcase_1",
        title: "استقبال الضيوف والقهوة السعودية",
        startTime: "07:30 م",
        time: "07:30 م",
        description: "الترحيب وتقديم القهوة السعودية والبخور الملكي في البهو الرئيسي",
      },
      {
        id: "sched_showcase_2",
        title: "مراسم الزفة الملكية ودخول العروسين",
        startTime: "09:30 م",
        time: "09:30 م",
        description: "دخول العروسين على أنغام الزفة التراثية وتلقي التهاني",
      },
      {
        id: "sched_showcase_3",
        title: "مأدبة العشاء الفاخرة",
        startTime: "10:45 م",
        time: "10:45 م",
        description: "مأدبة عشاء احتفالية فاخرة على شرف الحضور الكرام",
      },
    ],
    organization: {
      id: "org_invailix_showcase",
      name: "INVAILIX Royal Showcase",
      logoUrl: null,
    },
    invitation: {
      id: "inv_showcase_invailix_royal_wedding",
      eventId: showcaseEventId,
      templateId: "tpl_silk-ribbon",
      templateSlug: "silk-ribbon",
      headline: "حفل زفاف فيصل & نورة",
      subheadline: "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم»",
      body: "بقلوب تغمرها البهجة والسرور، تتشرف عائلتا آل فهد وآل منصور الكريمتان بدعوة سعادتكم لحضور حفل زفاف نجليهما فيصل ونورة، وتناول مأدبة العشاء في قاعة الخزامى الكبرى بفندق الريتز كارلتون بالرياض.",
      status: "PUBLISHED",
      version: 1,
      isReadOnlyShowcase: true,
      template: {
        id: "tpl_silk-ribbon",
        slug: "silk-ribbon",
        nameAr: "شريط الحرير",
        nameEn: "Silk Ribbon",
        category: "حفلات الزفاف الملكية",
        openerVariant: "SILK_CURTAINS",
        animationProfile: "ELEGANT",
        coverSvg: "/branding/wedding_templates/theme_cover_silk.svg",
        artSvg: "/branding/wedding_templates/theme_art_silk_ribbon.svg",
      },
      layoutConfig: {
        openerVariant: "SILK_CURTAINS",
        weddingDetails: {
          groomName: "فيصل",
          brideName: "نورة",
          hostsText: "عائلة آل فهد وعائلة آل منصور الكرام",
          couplePhotoUrl: null,
        },
      },
      styleConfig: {
        animationPreset: "ELEGANT",
      },
      sectionConfig,
    },
  };
}

export async function GET(request: Request, { params }: RouteParams) {
  const { slug } = await params;

  if (!slug) {
    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", "Event slug is required"), { status: 400 });
  }

  const normalizedSlug = slug.trim().toLowerCase();

  // Find published event by slug from PostgreSQL or memoryStore first
  let event: any = null;
  try {
    event = await getEventBySlug(slug);
  } catch (err) {
    if (normalizedSlug !== ROYAL_WEDDING_SHOWCASE_SLUG) {
      throw err;
    }
  }

  // Offline/local preview fallback strictly when neither DB nor memoryStore has the showcase slug
  if (!event && normalizedSlug === ROYAL_WEDDING_SHOWCASE_SLUG) {
    return NextResponse.json(createSuccessResponse(buildRoyalWeddingShowcasePayload()));
  }

  // Security Gate: Draft and Archived events must NOT be publicly accessible
  if (!event || event.status !== "PUBLISHED") {
    return NextResponse.json(
      createErrorResponse("NOT_FOUND", "Event is not publicly accessible or does not exist"),
      { status: 404 }
    );
  }

  // Public safe payload (strictly isolated from unpublished drafts)
  const invitation = await getInvitationByEvent(event.id, { publicView: true });

  const publicSafeEvent = {
    id: event.id,
    name: event.name,
    slug: event.slug,
    eventType: event.eventType,
    accessModel: event.accessModel,
    shortDescription: event.shortDescription,
    description: event.description,
    startDateTime: event.startDateTime,
    endDateTime: event.endDateTime,
    timezone: event.timezone,
    venueName: event.venueName,
    address: event.address,
    coverImage: event.coverImage,
    registrationEnabled: event.registrationEnabled,
    registrationCapacity: event.registrationCapacity,
    registrationOpenAt: event.registrationOpenAt,
    registrationCloseAt: event.registrationCloseAt,
    ticketingEnabled: event.ticketingEnabled,
    brand: event.brand,
    schedules: event.schedules,
    organization: event.organization,
    invitation: invitation,
  };

  return NextResponse.json(createSuccessResponse(publicSafeEvent));
}
