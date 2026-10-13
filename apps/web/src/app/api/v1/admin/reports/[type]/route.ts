import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSession,
  getAdminCommerceReport,
  getAdminMessagingReport,
  getAdminAIReport,
} from "@sharrifna/database";
import { requirePlatformAdmin } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ type: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { type } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Invalid session"), { status: 401 });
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
      "ANALYST"
    );

    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format"); // "json" | "csv"

    let reportData: any = null;

    if (type === "commerce") {
      reportData = await getAdminCommerceReport();
      if (format === "csv") {
        const headers = ["Order Reference", "Customer Name", "Customer Email", "Amount SAR", "Event", "Date"];
        const rows = reportData.orders.map((o: any) => [
          o.orderReference,
          `"${o.customerName}"`,
          o.customerEmail,
          (o.totalAmountMinor / 100).toFixed(2),
          `"${o.eventTitle}"`,
          new Date(o.createdAt).toISOString(),
        ]);
        const csvContent = [headers.join(","), ...rows.map((r: any) => r.join(","))].join("\n");
        return new Response(csvContent, {
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="commerce-report-${Date.now()}.csv"`,
          },
        });
      }
    } else if (type === "messaging") {
      reportData = await getAdminMessagingReport();
    } else if (type === "ai") {
      reportData = await getAdminAIReport();
    } else if (type === "organizations") {
      const { getAdminOrganizationsReport } = await import("@sharrifna/database");
      reportData = await getAdminOrganizationsReport();
    } else if (type === "events") {
      const { getAdminEventsReport } = await import("@sharrifna/database");
      reportData = await getAdminEventsReport();
    } else {
      return NextResponse.json(createErrorResponse("NOT_FOUND", `Unknown report type: ${type}`), { status: 404 });
    }

    return NextResponse.json(createSuccessResponse(reportData));
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Platform Admin")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    return NextResponse.json(createErrorResponse("INTERNAL_SERVER_ERROR", err.message), { status: 500 });
  }
}
