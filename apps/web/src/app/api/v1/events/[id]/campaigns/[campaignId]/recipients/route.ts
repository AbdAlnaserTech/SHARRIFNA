import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSession,
  getEventById,
  getCampaignById,
  getCampaignRecipients,
} from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string; campaignId: string }>;
}

function maskContact(contact: string): string {
  if (contact.includes("@")) {
    const parts = contact.split("@");
    const user = parts[0] || "";
    const domain = parts[1] || "";
    if (user.length <= 2) return `${user[0] || "*"}***@${domain}`;
    return `${user.substring(0, 2)}***${user[user.length - 1]}@${domain}`;
  }
  // Phone number masking
  if (contact.length > 7) {
    const start = contact.substring(0, 4);
    const end = contact.substring(contact.length - 3);
    return `${start} •••• ${end}`;
  }
  return contact.replace(/.(?=.{2})/g, "•");
}

export async function GET(request: Request, { params }: RouteParams) {
  const { id, campaignId } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
  }

  const event = await getEventById(id);
  if (!event) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Event not found"), { status: 404 });
  }

  try {
    requireEventAccess(
      {
        user: { id: session.userId, email: "", fullName: "", isVerified: true },
        organizationId: session.organizationId,
        role: session.role as any,
      },
      event.organizationId
    );
  } catch (err: any) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
  }

  const campaign = await getCampaignById(campaignId);
  if (!campaign || campaign.eventId !== id) {
    return NextResponse.json(createErrorResponse("NOT_FOUND", "Campaign not found"), { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get("limit") || "100", 10);
  const offset = parseInt(searchParams.get("offset") || "0", 10);

  const rawRecipients = await getCampaignRecipients(campaignId, limit, offset);

  // Mask sensitive destination addresses in the response
  const sanitizedRecipients = rawRecipients.map((r: any) => ({
    ...r,
    destination: maskContact(r.destination),
  }));

  return NextResponse.json(createSuccessResponse(sanitizedRecipients));
}
