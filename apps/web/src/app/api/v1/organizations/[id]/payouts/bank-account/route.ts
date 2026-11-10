import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, setOrganizerBankAccount, getOrganizerBankAccount } from "@sharrifna/database";
import { requireOrganizationRole } from "@sharrifna/auth";
import { createSuccessResponse, createErrorResponse } from "@sharrifna/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session || (session.organizationId !== id && (session as any).platformRole !== "SUPER_ADMIN")) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", "Access to this organization is denied"), {
      status: 403,
    });
  }

  const bankAccount = await getOrganizerBankAccount(id);
  if (!bankAccount) {
    return NextResponse.json(createSuccessResponse({ configured: false, bankAccount: null }));
  }

  return NextResponse.json(
    createSuccessResponse({
      configured: true,
      bankAccount: {
        accountHolder: bankAccount.accountHolder,
        ibanMasked: bankAccount.iban.replace(/.(?=.{4})/g, "*"),
        bankName: bankAccount.bankName,
        bankCode: bankAccount.bankCode,
        isVerified: bankAccount.isVerified,
      },
    })
  );
}

export async function POST(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Not authenticated"), { status: 401 });
  }

  const session = getSession(token);
  if (!session || (session.organizationId !== id && (session as any).platformRole !== "SUPER_ADMIN")) {
    return NextResponse.json(createErrorResponse("FORBIDDEN", "Access to this organization is denied"), {
      status: 403,
    });
  }

  try {
    if ((session as any).platformRole !== "SUPER_ADMIN") {
      requireOrganizationRole(
        {
          user: { id: session.userId, email: "", fullName: "", isVerified: true },
          organizationId: session.organizationId,
          role: session.role as any,
        },
        "ORGANIZER"
      );
    }

    const body = await request.json();
    if (!body.iban || !body.accountHolder) {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "iban and accountHolder are required"),
        { status: 400 }
      );
    }

    const bankAccount = await setOrganizerBankAccount({
      organizationId: id,
      accountHolder: body.accountHolder,
      iban: body.iban,
      bankName: body.bankName,
      bankCode: body.bankCode,
      userId: session.userId,
    });

    return NextResponse.json(
      createSuccessResponse({
        success: true,
        bankAccount: {
          accountHolder: bankAccount.accountHolder,
          ibanMasked: bankAccount.iban.replace(/.(?=.{4})/g, "*"),
          bankName: bankAccount.bankName,
          bankCode: bankAccount.bankCode,
          isVerified: bankAccount.isVerified,
        },
      })
    );
  } catch (err: any) {
    if (err.name === "AuthorizationError" || err.message?.includes("Role")) {
      return NextResponse.json(createErrorResponse("FORBIDDEN", err.message), { status: 403 });
    }
    return NextResponse.json(createErrorResponse("VALIDATION_ERROR", err.message), { status: 400 });
  }
}
