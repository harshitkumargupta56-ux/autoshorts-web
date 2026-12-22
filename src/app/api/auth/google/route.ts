import crypto from "crypto";
import { NextResponse } from "next/server";
import { signToken } from "@/lib/crypto";
import { getSessionCreator } from "@/lib/session";

export async function GET(req: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const url = new URL(req.url);
  const origin = process.env.NEXT_PUBLIC_APP_URL || url.origin;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${origin}/wizard?error=google_oauth_not_configured`);
  }

  const presetId = url.searchParams.get("preset") || "tech_hindi";
  const channelId = url.searchParams.get("channelId") || "";
  const creator = await getSessionCreator();

  const state = signToken({
    nonce: crypto.randomBytes(12).toString("hex"),
    creatorId: creator?.id || null,
    presetId,
    channelId,
    exp: Date.now() + 15 * 60 * 1000,
  });

  const redirectUri = `${origin.replace(/\/$/, "")}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    scope: [
      "openid",
      "email",
      "profile",
      "https://www.googleapis.com/auth/youtube.upload",
      "https://www.googleapis.com/auth/youtube.readonly",
    ].join(" "),
    state,
  });

  return NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}
