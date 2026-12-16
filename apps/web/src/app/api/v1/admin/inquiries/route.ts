import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import {
  getSession,
  listContactInquiries,
  updateContactInquiryStatus,
} from "@sharrifna/database";
import { requirePlatformAdmin } from "@sharrifna/auth";
import { createErrorResponse, createSuccessResponse } from "@sharrifna/shared";

const UpdateInquirySchema = z.object({
  id: z.string().min(4),
  status: z.enum(["NEW", "IN_REVIEW", "QUOTED", "CLOSED"]),
  adminNotes: z.string().max(1000).optional().nullable(),
});

async function requireAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;
  if (!token) {
    return { error: NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 }) };
  }

  const session = getSession(token);
  if (!session) {
    return { error: NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 }) };
  }

  try {
    requirePlatformAdmin(
      {
        user: {
          id: session.userId,
          email: "",
          fullName: "",
          isVerified: true,
          platformRole: (session as any).platformRole,
        },
        platformRole: (session as any).platformRole,
      },
      "SUPPORT"
    );
  } catch (err: any) {
    return { error: NextResponse.json(createErrorResponse("FORBIDDEN", err?.message || "Forbidden"), { status: 403 }) };
  }

  return { session };
}

export async function GET() {
  const auth = await requireAdminSession();
  if ("error" in auth && auth.error) return auth.error;

  try {
    const inquiries = await listContactInquiries(100);
    return NextResponse.json(createSuccessResponse({ inquiries }));
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err?.message || "Failed to load inquiries"),
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminSession();
  if ("error" in auth && auth.error) return auth.error;

  try {
    const raw = await request.json().catch(() => null);
    const parsed = UpdateInquirySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Invalid inquiry update payload"),
        { status: 400 }
      );
    }

    const updated = await updateContactInquiryStatus({
      id: parsed.data.id,
      status: parsed.data.status,
      adminNotes: parsed.data.adminNotes,
      adminUserId: auth.session.userId,
    });

    if (!updated) {
      return NextResponse.json(createErrorResponse("NOT_FOUND", "Inquiry not found"), { status: 404 });
    }

    return NextResponse.json(createSuccessResponse({ inquiry: updated }));
  } catch (err: any) {
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", err?.message || "Failed to update inquiry"),
      { status: 500 }
    );
  }
}
