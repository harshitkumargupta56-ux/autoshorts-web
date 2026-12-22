import { NextResponse } from "next/server";
import { verifyWorkerRequest } from "@/lib/github-worker";
import { completeJob } from "@/lib/store";

export async function POST(req: Request) {
  if (!verifyWorkerRequest(req)) {
    return NextResponse.json({ error: "Unauthorized worker" }, { status: 401 });
  }

  const body = (await req.json()) as {
    job_id?: string;
    status?: "completed" | "failed";
    topic?: string | null;
    youtube_video_id?: string | null;
    youtube_url?: string | null;
    instagram_url?: string | null;
    error_message?: string | null;
  };

  if (!body.job_id || !body.status) {
    return NextResponse.json({ error: "Missing job_id or status" }, { status: 400 });
  }

  const updated = await completeJob(body.job_id, {
    status: body.status,
    topic: body.topic ?? null,
    youtube_video_id: body.youtube_video_id ?? null,
    youtube_url: body.youtube_url ?? null,
    instagram_url: body.instagram_url ?? null,
    error_message: body.error_message ?? null,
  });

  return NextResponse.json({ ok: true, job: updated });
}
