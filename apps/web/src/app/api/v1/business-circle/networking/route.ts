import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  checkDatabaseConnection,
  getSession,
  prisma,
} from "@sharrifna/database";
import {
  CreateNetworkingCardInputSchema,
  buildNetworkingQrPayload,
  computeBusinessCircleUsage,
  computeNetworkingMatches,
  createErrorResponse,
  createSuccessResponse,
  getBusinessCircleStore,
  resolveSessionToken,
  type NetworkingCardProfile,
} from "@sharrifna/shared";

export async function GET(request?: Request) {
  try {
    const store = getBusinessCircleStore();
    let requestedCardId: string | undefined;
    if (request) {
      try {
        const url = new URL(request.url);
        requestedCardId = url.searchParams.get("cardId") || undefined;
      } catch {
        requestedCardId = undefined;
      }
    }

    const activeCardId =
      (requestedCardId &&
      store.networkingCards.some((c) => c.id === requestedCardId)
        ? requestedCardId
        : undefined) ??
      store.activeCardId ??
      store.networkingCards[0]?.id ??
      "";

    const matches = computeNetworkingMatches(
      store.networkingCards,
      activeCardId
    );

    return NextResponse.json(
      createSuccessResponse({
        activeCardId,
        networkingCards: store.networkingCards.map((c) => ({
          ...c,
          interests: [...c.interests],
        })),
        matches,
      })
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : "Failed to load Business Circle networking cards";
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", message),
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json(
        createErrorResponse("VALIDATION_ERROR", "Invalid JSON payload"),
        { status: 400 }
      );
    }

    const parsed = CreateNetworkingCardInputSchema.safeParse(rawBody);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        field: issue.path.join("."),
        issue: issue.message,
      }));
      return NextResponse.json(
        createErrorResponse(
          "VALIDATION_ERROR",
          "Invalid executive networking card input",
          details
        ),
        { status: 400 }
      );
    }

    const store = getBusinessCircleStore();
    const input = parsed.data;
    const cardId = `card-${Date.now()}-${store.networkingCards.length + 1}`;

    const newCard: NetworkingCardProfile = {
      id: cardId,
      fullName: input.fullName,
      jobTitle: input.jobTitle,
      companyName: input.companyName,
      email: input.email,
      phone: input.phone,
      interests: input.interests,
      cardTheme: input.cardTheme,
      qrPayload: buildNetworkingQrPayload(cardId, input.companyName),
      verifiedExecutive: true,
      createdAt: new Date().toISOString(),
    };

    store.networkingCards = [newCard, ...store.networkingCards];
    store.activeCardId = newCard.id;
    store.usage = computeBusinessCircleUsage({
      planCode: store.planTier,
      vipEvents: store.vipEvents,
      networkingCards: store.networkingCards,
      aiCreditsBalance: store.usage.aiCreditsBalance,
    });

    const matches = computeNetworkingMatches(store.networkingCards, newCard.id);

    // Optional AuditLog persistence when authenticated & DB connected
    const token = await resolveSessionToken(request, cookies);
    const session = token ? getSession(token) : null;
    if (session) {
      try {
        const dbConnected = await checkDatabaseConnection();
        if (dbConnected) {
          await prisma.auditLog.create({
            data: {
              organizationId: session.organizationId,
              userId: session.userId,
              action: "BUSINESS_CIRCLE_NETWORKING_CARD_CREATED",
              entityType: "NETWORKING_CARD",
              entityId: newCard.id,
              metadata: {
                fullName: newCard.fullName,
                companyName: newCard.companyName,
                interests: newCard.interests,
              },
            },
          });
        }
      } catch {
        // Non-blocking audit persistence
      }
    }

    return NextResponse.json(
      createSuccessResponse({
        card: newCard,
        activeCardId: newCard.id,
        networkingCards: store.networkingCards.map((c) => ({
          ...c,
          interests: [...c.interests],
        })),
        matches,
      }),
      { status: 201 }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : "Failed to create executive networking card";
    return NextResponse.json(
      createErrorResponse("INTERNAL_SERVER_ERROR", message),
      { status: 500 }
    );
  }
}
