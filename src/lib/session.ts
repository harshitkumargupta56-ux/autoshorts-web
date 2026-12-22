import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { signToken, verifyToken } from "./crypto";
import { getCreatorById, type CreatorRecord } from "./store";

const COOKIE_NAME = "autoshorts_session";

interface SessionPayload {
  creatorId: string;
  exp: number;
}

export function createSessionCookieValue(creatorId: string): string {
  const exp = Date.now() + 30 * 24 * 60 * 60 * 1000;
  return signToken({ creatorId, exp });
}

export function attachSessionCookie(res: NextResponse, creatorId: string): NextResponse {
  res.cookies.set(COOKIE_NAME, createSessionCookieValue(creatorId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
  return res;
}

export function clearSessionCookie(res: NextResponse): NextResponse {
  res.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}

export async function getSessionCreator(): Promise<CreatorRecord | null> {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  const payload = verifyToken<SessionPayload>(raw);
  if (!payload || !payload.creatorId || payload.exp < Date.now()) {
    return null;
  }
  return getCreatorById(payload.creatorId);
}
