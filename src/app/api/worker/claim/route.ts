import { NextResponse } from "next/server";
import { decryptSecret } from "@/lib/crypto";
import { verifyWorkerRequest } from "@/lib/github-worker";
import {
  claimJob,
  getChannelById,
  getCreatorById,
  listRecentTopicsForChannel,
  updateChannel,
} from "@/lib/store";

export async function POST(req: Request) {
  if (!verifyWorkerRequest(req)) {
    return NextResponse.json({ error: "Unauthorized worker" }, { status: 401 });
  }

  const body = (await req.json()) as { job_id?: string };
  if (!body.job_id) {
    return NextResponse.json({ error: "Missing job_id" }, { status: 400 });
  }

  const job = await claimJob(body.job_id);
  if (!job) {
    return NextResponse.json(
      { error: "Job not found or already claimed" },
      { status: 404 }
    );
  }

  const channel = await getChannelById(job.channel_id);
  const creator = await getCreatorById(job.creator_id);
  if (!channel || !creator) {
    return NextResponse.json({ error: "Channel or creator missing" }, { status: 404 });
  }

  const geminiApiKey = decryptSecret(creator.gemini_api_key_enc);
  const youtubeTokenJson = decryptSecret(channel.youtube_token_enc);
  const instagramToken = decryptSecret(creator.instagram_token_enc);

  if (!geminiApiKey || !youtubeTokenJson) {
    return NextResponse.json(
      { error: "Missing decrypted Gemini key or YouTube token" },
      { status: 400 }
    );
  }

  let topicOverride = job.topic;
  if (!topicOverride && channel.topic_queue.length > 0) {
    const [nextTopic, ...rest] = channel.topic_queue;
    topicOverride = nextTopic;
    await updateChannel(channel.id, creator.id, { topic_queue: rest });
  }

  const historyTopics = await listRecentTopicsForChannel(channel.id, 20);

  return NextResponse.json({
    job_id: job.id,
    topic_override: topicOverride,
    history_topics: historyTopics,
    gemini_api_key: geminiApiKey,
    youtube_token: JSON.parse(youtubeTokenJson),
    instagram_access_token: instagramToken,
    instagram_user_id: creator.instagram_user_id,
    channel_config: {
      id: channel.id,
      display_name: channel.display_name,
      tts_voice: channel.tts_voice,
      visual_mode: channel.visual_mode,
      visual_style: channel.visual_style,
      caption_style: channel.caption_style,
      enable_stickman: channel.enable_stickman,
      stickman_style: channel.stickman_style,
      crossfade_seconds: channel.crossfade_seconds,
      episodes_per_story: channel.episodes_per_story,
      youtube_category_id: channel.youtube_category_id,
      youtube_privacy_status: "public",
      youtube_made_for_kids: channel.youtube_made_for_kids,
      script_role: channel.script_role,
      script_guidelines: channel.script_guidelines,
      topic_gen_guidelines: channel.topic_gen_guidelines,
      image_style_suffix: channel.image_style_suffix,
      default_hashtags: channel.default_hashtags,
    },
  });
}
