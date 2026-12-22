import { NextResponse } from "next/server";
import { encryptSecret, verifyToken } from "@/lib/crypto";
import { getPresetById } from "@/lib/presets";
import { attachSessionCookie } from "@/lib/session";
import { createChannel, listChannelsByCreator, updateChannel, upsertCreator } from "@/lib/store";

interface OAuthState {
  creatorId: string | null;
  presetId: string;
  channelId: string;
  exp: number;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const origin = (process.env.NEXT_PUBLIC_APP_URL || url.origin).replace(/\/$/, "");
  const code = url.searchParams.get("code");
  const stateRaw = url.searchParams.get("state");
  const oauthErr = url.searchParams.get("error");

  if (oauthErr) {
    return NextResponse.redirect(`${origin}/wizard?error=${encodeURIComponent(oauthErr)}`);
  }

  const state = verifyToken<OAuthState>(stateRaw);
  if (!code || !state || state.exp < Date.now()) {
    return NextResponse.redirect(`${origin}/wizard?error=invalid_oauth_state`);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID!;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET!;
  const redirectUri = `${origin}/api/auth/google/callback`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text();
    return NextResponse.redirect(
      `${origin}/wizard?error=${encodeURIComponent(`token_exchange_failed: ${errText.slice(0, 100)}`)}`
    );
  }

  const tokenData = (await tokenRes.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
    scope?: string;
  };

  const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const userInfo = userInfoRes.ok
    ? ((await userInfoRes.json()) as { email?: string; name?: string })
    : {};

  if (!userInfo.email) {
    return NextResponse.redirect(`${origin}/wizard?error=missing_google_email`);
  }

  const ytRes = await fetch(
    "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true",
    { headers: { Authorization: `Bearer ${tokenData.access_token}` } }
  );
  const ytJson = ytRes.ok
    ? ((await ytRes.json()) as {
        items?: Array<{ id: string; snippet?: { title?: string } }>;
      })
    : {};
  const ytItem = ytJson.items?.[0];

  const creator = await upsertCreator({
    email: userInfo.email,
    name: userInfo.name || userInfo.email.split("@")[0],
  });

  const googleTokenJson = JSON.stringify({
    token: tokenData.access_token,
    refresh_token: tokenData.refresh_token || "",
    token_uri: "https://oauth2.googleapis.com/token",
    client_id: clientId,
    client_secret: clientSecret,
    scopes: ["https://www.googleapis.com/auth/youtube.upload"],
    universe_domain: "googleapis.com",
    account: userInfo.email,
    expiry: new Date(Date.now() + (tokenData.expires_in || 3600) * 1000).toISOString(),
  });

  const encryptedYtToken = encryptSecret(googleTokenJson);

  if (state.channelId) {
    await updateChannel(state.channelId, creator.id, {
      youtube_channel_id: ytItem?.id || null,
      youtube_channel_title: ytItem?.snippet?.title || userInfo.name || userInfo.email,
      youtube_token_enc: encryptedYtToken,
    });
  } else {
    const existingChannels = await listChannelsByCreator(creator.id);
    const sameYt = ytItem?.id
      ? existingChannels.find((c) => c.youtube_channel_id === ytItem.id)
      : undefined;

    if (sameYt) {
      await updateChannel(sameYt.id, creator.id, {
        youtube_channel_title: ytItem?.snippet?.title || sameYt.youtube_channel_title,
        youtube_token_enc: encryptedYtToken,
      });
    } else {
      const preset = getPresetById(state.presetId);
      await createChannel({
        creator_id: creator.id,
        preset_id: preset.id,
        display_name: ytItem?.snippet?.title || preset.title,
        youtube_channel_id: ytItem?.id || null,
        youtube_channel_title: ytItem?.snippet?.title || userInfo.email,
        youtube_token_enc: encryptedYtToken,
        tts_voice: preset.tts_voice,
        visual_mode: preset.visual_mode,
        visual_style: preset.visual_style,
        caption_style: preset.caption_style,
        enable_stickman: preset.enable_stickman,
        stickman_style: preset.stickman_style,
        crossfade_seconds: preset.crossfade_seconds,
        episodes_per_story: preset.episodes_per_story,
        youtube_category_id: preset.youtube_category_id,
        youtube_made_for_kids: preset.youtube_made_for_kids,
        script_role: preset.script_role,
        script_guidelines: preset.script_guidelines,
        topic_gen_guidelines: preset.topic_gen_guidelines,
        image_style_suffix: preset.image_style_suffix,
        default_hashtags: preset.default_hashtags,
        topic_queue: [],
        schedule_enabled: true,
        schedule_times_utc: preset.recommended_times_utc,
      });
    }
  }

  const dest = creator.gemini_api_key_enc ? "/dashboard?connected=1" : "/wizard?step=2&connected=1";
  const res = NextResponse.redirect(`${origin}${dest}`);
  return attachSessionCookie(res, creator.id);
}
