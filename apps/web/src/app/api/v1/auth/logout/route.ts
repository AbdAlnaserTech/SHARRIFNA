import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession, deleteSession } from "@sharrifna/database";
import { createSuccessResponse } from "@sharrifna/shared";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get("sharrifna_session")?.value;

  if (token) {
    deleteSession(token);
  }

  const response = NextResponse.json(createSuccessResponse({ loggedOut: true }));
  response.cookies.delete("sharrifna_session");

  return response;
}
