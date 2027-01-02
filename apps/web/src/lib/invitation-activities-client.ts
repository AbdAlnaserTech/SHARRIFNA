import type {
  ActivityStatusValue,
  CreateInvitationActivityInput,
  OrbitCollectiveSummary,
  SharedActivityModuleKey,
} from "@sharrifna/shared";

export interface InvitationActivityDTO {
  id: string;
  moduleKey: SharedActivityModuleKey;
  uniqueSlotKey: string | null;
  authorName: string | null;
  status: ActivityStatusValue;
  payloadJson: Record<string, unknown>;
  createdAt: string;
}

export interface ActivitySubmitResult {
  persisted: boolean;
  reason?: "PREVIEW_MODE" | "CONFLICT" | "MIGRATION_PENDING" | "UNAUTHORIZED" | "ERROR";
  item?: InvitationActivityDTO;
  orbitSummary?: OrbitCollectiveSummary;
  message?: string;
}

export async function fetchInvitationActivities(
  invitationToken: string | null | undefined,
  moduleKey?: SharedActivityModuleKey
): Promise<{
  persisted: boolean;
  items: InvitationActivityDTO[];
  orbitSummary?: OrbitCollectiveSummary;
  reason?: string;
}> {
  if (!invitationToken) {
    return { persisted: false, items: [], reason: "PREVIEW_MODE" };
  }

  const query = moduleKey ? `?moduleKey=${encodeURIComponent(moduleKey)}` : "";
  try {
    const res = await fetch(
      `/api/v1/public/invitations/${encodeURIComponent(invitationToken)}/activities${query}`,
      { method: "GET", cache: "no-store" }
    );
    if (!res.ok) {
      return {
        persisted: false,
        items: [],
        reason: res.status === 503 ? "MIGRATION_PENDING" : `HTTP_${res.status}`,
      };
    }
    const json = await res.json();
    return {
      persisted: true,
      items: Array.isArray(json?.data?.items) ? json.data.items : [],
      orbitSummary: json?.data?.orbitSummary,
    };
  } catch {
    return { persisted: false, items: [], reason: "NETWORK_ERROR" };
  }
}

export async function submitInvitationActivity(
  invitationToken: string | null | undefined,
  input: CreateInvitationActivityInput
): Promise<ActivitySubmitResult> {
  if (!invitationToken) {
    return { persisted: false, reason: "PREVIEW_MODE" };
  }

  try {
    const res = await fetch(
      `/api/v1/public/invitations/${encodeURIComponent(invitationToken)}/activities`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }
    );
    const json = await res.json().catch(() => null);
    if (res.status === 409) {
      return {
        persisted: false,
        reason: "CONFLICT",
        message: json?.error?.message || "This slot is already reserved.",
      };
    }
    if (res.status === 503) {
      return {
        persisted: false,
        reason: "MIGRATION_PENDING",
        message: json?.error?.message,
      };
    }
    if (!res.ok) {
      return {
        persisted: false,
        reason: "ERROR",
        message: json?.error?.message || "Failed to persist activity.",
      };
    }
    return {
      persisted: true,
      item: json?.data?.item,
      orbitSummary: json?.data?.orbitSummary,
    };
  } catch {
    return { persisted: false, reason: "ERROR", message: "Network error." };
  }
}
