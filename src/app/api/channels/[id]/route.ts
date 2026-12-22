import { NextResponse } from "next/server";
import { encryptSecret } from "@/lib/crypto";
import { getSessionCreator } from "@/lib/session";
import { deleteChannel, updateChannel } from "@/lib/store";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const creator = await getSessionCreator();
  if (!creator) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;

  try {
    const body = (await req.json()) as {
      display_name?: string;
      tts_voice?: string;
      enable_stickman?: boolean;
      schedule_enabled?: boolean;
      schedule_times_utc?: string[];
      topic_queue?: string[];
      topic_gen_guidelines?: string;
      script_guidelines?: string;
      default_hashtags?: string;
      youtubeTokenJson?: string;
    };

    const patch: Record<string, unknown> = {};
    if (typeof body.display_name === "string") patch.display_name = body.display_name.trim();
    if (typeof body.tts_voice === "string") patch.tts_voice = body.tts_voice;
    if (typeof body.enable_stickman === "boolean") patch.enable_stickman = body.enable_stickman;
    if (typeof body.schedule_enabled === "boolean") patch.schedule_enabled = body.schedule_enabled;
    if (Array.isArray(body.schedule_times_utc)) patch.schedule_times_utc = body.schedule_times_utc;
    if (Array.isArray(body.topic_queue)) patch.topic_queue = body.topic_queue;
    if (typeof body.topic_gen_guidelines === "string") {
      patch.topic_gen_guidelines = body.topic_gen_guidelines;
    }
    if (typeof body.script_guidelines === "string") {
      patch.script_guidelines = body.script_guidelines;
    }
    if (typeof body.default_hashtags === "string") {
      patch.default_hashtags = body.default_hashtags;
    }

    if (body.youtubeTokenJson && body.youtubeTokenJson.trim()) {
      const parsed = JSON.parse(body.youtubeTokenJson.trim()) as Record<string, unknown>;
      if (!parsed.refresh_token && !parsed.token) {
        return NextResponse.json(
          { error: "YouTube token JSON must include refresh_token." },
          { status: 400 }
        );
      }
      patch.youtube_token_enc = encryptSecret(JSON.stringify(parsed));
    }

    const updated = await updateChannel(id, creator.id, patch);
    return NextResponse.json({
      ok: true,
      channel: {
        ...updated,
        youtube_token_enc: undefined,
        hasYoutubeToken: Boolean(updated.youtube_token_enc),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update channel" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const creator = await getSessionCreator();
  if (!creator) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  await deleteChannel(id, creator.id);
  return NextResponse.json({ ok: true });
}
