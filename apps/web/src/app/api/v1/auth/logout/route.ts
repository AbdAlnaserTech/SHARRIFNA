import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { deleteSession } from "@sharrifna/database";
import { createSuccessResponse } from "@sharrifna/shared";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  let token = cookieStore.get("sharrifna_session")?.value;

  if (!token) {
    const authHeader = request.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7).trim();
    }
  }

  if (token) {
    deleteSession(token);
  }

  const response = NextResponse.json(createSuccessResponse({ loggedOut: true }));
  response.cookies.delete("sharrifna_session");

  return response;
}
