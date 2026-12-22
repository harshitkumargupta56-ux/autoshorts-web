import { NextResponse } from "next/server";
import { encryptSecret } from "@/lib/crypto";
import { getPresetById } from "@/lib/presets";
import { getSessionCreator } from "@/lib/session";
import { createChannel, listChannelsByCreator } from "@/lib/store";

export async function GET() {
  const creator = await getSessionCreator();
  if (!creator) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const channels = await listChannelsByCreator(creator.id);
  const safeChannels = channels.map((c) => ({
    ...c,
    youtube_token_enc: undefined,
    hasYoutubeToken: Boolean(c.youtube_token_enc),
  }));
  return NextResponse.json({ channels: safeChannels });
}

export async function POST(req: Request) {
  const creator = await getSessionCreator();
  if (!creator) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      presetId?: string;
      displayName?: string;
      ttsVoice?: string;
      scheduleTimesUtc?: string[];
      scheduleEnabled?: boolean;
      youtubeTokenJson?: string;
      youtubeChannelTitle?: string;
      topicQueue?: string[];
      topicGenGuidelines?: string;
      scriptGuidelines?: string;
      defaultHashtags?: string;
      enableStickman?: boolean;
    };

    const preset = getPresetById(body.presetId || "tech_hindi");

    let youtubeTokenEnc: string | null = null;
    if (body.youtubeTokenJson && body.youtubeTokenJson.trim()) {
      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(body.youtubeTokenJson.trim()) as Record<string, unknown>;
      } catch {
        return NextResponse.json(
          { error: "Invalid YouTube token JSON format." },
          { status: 400 }
        );
      }
      if (!parsed.refresh_token && !parsed.token) {
        return NextResponse.json(
          { error: "YouTube token JSON must include refresh_token." },
          { status: 400 }
        );
      }
      youtubeTokenEnc = encryptSecret(JSON.stringify(parsed));
    }

    const channel = await createChannel({
      creator_id: creator.id,
      preset_id: preset.id,
      display_name: body.displayName?.trim() || preset.title,
      youtube_channel_id: null,
      youtube_channel_title: body.youtubeChannelTitle?.trim() || null,
      youtube_token_enc: youtubeTokenEnc,
      tts_voice: body.ttsVoice || preset.tts_voice,
      visual_mode: preset.visual_mode,
      visual_style: preset.visual_style,
      caption_style: preset.caption_style,
      enable_stickman:
        typeof body.enableStickman === "boolean"
          ? body.enableStickman
          : preset.enable_stickman,
      stickman_style: preset.stickman_style,
      crossfade_seconds: preset.crossfade_seconds,
      episodes_per_story: preset.episodes_per_story,
      youtube_category_id: preset.youtube_category_id,
      youtube_made_for_kids: preset.youtube_made_for_kids,
      script_role: preset.script_role,
      script_guidelines: body.scriptGuidelines?.trim() || preset.script_guidelines,
      topic_gen_guidelines:
        body.topicGenGuidelines?.trim() || preset.topic_gen_guidelines,
      image_style_suffix: preset.image_style_suffix,
      default_hashtags: body.defaultHashtags?.trim() || preset.default_hashtags,
      topic_queue: Array.isArray(body.topicQueue) ? body.topicQueue : [],
      schedule_enabled:
        typeof body.scheduleEnabled === "boolean" ? body.scheduleEnabled : true,
      schedule_times_utc:
        Array.isArray(body.scheduleTimesUtc) && body.scheduleTimesUtc.length > 0
          ? body.scheduleTimesUtc
          : preset.recommended_times_utc,
    });

    return NextResponse.json({
      ok: true,
      channel: {
        ...channel,
        youtube_token_enc: undefined,
        hasYoutubeToken: Boolean(channel.youtube_token_enc),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create channel" },
      { status: 500 }
    );
  }
}
