import { NextResponse } from "next/server";
import { dispatchWorkerJob } from "@/lib/github-worker";
import { getSessionCreator } from "@/lib/session";
import { createJob, getChannelById } from "@/lib/store";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const creator = await getSessionCreator();
  if (!creator) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const channel = await getChannelById(id);
  if (!channel || channel.creator_id !== creator.id) {
    return NextResponse.json({ error: "Channel not found" }, { status: 404 });
  }
  if (!creator.gemini_api_key_enc) {
    return NextResponse.json(
      { error: "Please save your Gemini API key first before running a video." },
      { status: 400 }
    );
  }
  if (!channel.youtube_token_enc) {
    return NextResponse.json(
      { error: "Please connect your YouTube channel OAuth first before uploading." },
      { status: 400 }
    );
  }

  let topic: string | null = null;
  try {
    const body = (await req.json()) as { topic?: string };
    topic = body.topic?.trim() || null;
  } catch {
    topic = null;
  }

  const job = await createJob({
    channel_id: channel.id,
    creator_id: creator.id,
    topic,
  });

  const url = new URL(req.url);
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || url.origin).replace(/\/$/, "");
  const dispatch = await dispatchWorkerJob({
    jobId: job.id,
    callbackBaseUrl: baseUrl,
  });

  return NextResponse.json({
    ok: true,
    job,
    dispatched: dispatch.dispatched,
    note: dispatch.reason || "Video render job dispatched to worker!",
  });
}
