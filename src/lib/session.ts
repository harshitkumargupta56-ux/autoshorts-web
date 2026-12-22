import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { signToken, verifyToken } from "./crypto";
import { getCreatorById, isSupabaseConfigured, type CreatorRecord } from "./store";

const COOKIE_NAME = "autoshorts_session";

interface SessionPayload {
  creatorId: string;
  email?: string;
  name?: string;
  exp: number;
}

export function createSessionCookieValue(
  creatorId: string,
  meta?: { email?: string; name?: string }
): string {
  const exp = Date.now() + 30 * 24 * 60 * 60 * 1000;
  return signToken({
    creatorId,
    ...(meta?.email ? { email: meta.email } : {}),
    ...(meta?.name ? { name: meta.name } : {}),
    exp,
  });
}

export function attachSessionCookie(
  res: NextResponse,
  creatorId: string,
  meta?: { email?: string; name?: string }
): NextResponse {
  res.cookies.set(COOKIE_NAME, createSessionCookieValue(creatorId, meta), {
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
  const existing = await getCreatorById(payload.creatorId);
  if (existing) return existing;

  // Fallback across ephemeral serverless instances when Supabase is not configured yet.
  if (!isSupabaseConfigured() && payload.email) {
    return {
      id: payload.creatorId,
      email: payload.email,
      name: payload.name || payload.email.split("@")[0],
      password_hash: null,
      gemini_api_key_enc: null,
      instagram_token_enc: null,
      instagram_user_id: null,
      created_at: new Date().toISOString(),
    };
  }
  return null;
}
