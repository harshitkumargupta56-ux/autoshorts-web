import { NextResponse } from "next/server";
import { decryptSecret, encryptSecret, maskSecret } from "@/lib/crypto";
import { getSessionCreator } from "@/lib/session";
import { updateCreatorKeys } from "@/lib/store";

export async function GET() {
  const creator = await getSessionCreator();
  if (!creator) {
    return NextResponse.json({ creator: null }, { status: 200 });
  }
  const geminiRaw = decryptSecret(creator.gemini_api_key_enc);
  const igRaw = decryptSecret(creator.instagram_token_enc);
  return NextResponse.json({
    creator: {
      id: creator.id,
      email: creator.email,
      name: creator.name,
      hasGeminiKey: Boolean(geminiRaw),
      geminiKeyMask: maskSecret(geminiRaw),
      hasInstagram: Boolean(igRaw && creator.instagram_user_id),
      instagramUserId: creator.instagram_user_id,
    },
  });
}

export async function PATCH(req: Request) {
  const creator = await getSessionCreator();
  if (!creator) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      geminiApiKey?: string;
      instagramAccessToken?: string;
      instagramUserId?: string;
    };

    const patch: Record<string, string | null> = {};

    if (typeof body.name === "string" && body.name.trim()) {
      patch.name = body.name.trim();
    }

    if (typeof body.geminiApiKey === "string") {
      const key = body.geminiApiKey.trim();
      if (key) {
        const testRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`
        );
        if (!testRes.ok) {
          return NextResponse.json(
            {
              error:
                "That Gemini API key could not be verified. Please double-check you copied the full key from Google AI Studio.",
            },
            { status: 400 }
          );
        }
        patch.gemini_api_key_enc = encryptSecret(key);
      }
    }

    if (typeof body.instagramAccessToken === "string") {
      const igTok = body.instagramAccessToken.trim();
      patch.instagram_token_enc = igTok ? encryptSecret(igTok) : null;
    }

    if (typeof body.instagramUserId === "string") {
      patch.instagram_user_id = body.instagramUserId.trim() || null;
    }

    const updated = await updateCreatorKeys(creator.id, patch);
    const geminiRaw = decryptSecret(updated.gemini_api_key_enc);
    const igRaw = decryptSecret(updated.instagram_token_enc);

    return NextResponse.json({
      ok: true,
      creator: {
        id: updated.id,
        email: updated.email,
        name: updated.name,
        hasGeminiKey: Boolean(geminiRaw),
        geminiKeyMask: maskSecret(geminiRaw),
        hasInstagram: Boolean(igRaw && updated.instagram_user_id),
        instagramUserId: updated.instagram_user_id,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save settings" },
      { status: 500 }
    );
  }
}
