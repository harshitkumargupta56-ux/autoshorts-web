import { NextResponse } from "next/server";
import { dispatchWorkerJob, verifyCronRequest } from "@/lib/github-worker";
import { createJob, getCreatorById, listScheduledChannels } from "@/lib/store";

function isDueNowUtc(
  scheduleTimesUtc: string[],
  lastRunAt: string | null,
  now: Date
): boolean {
  if (lastRunAt) {
    const minsSinceLast = (now.getTime() - new Date(lastRunAt).getTime()) / 60000;
    if (minsSinceLast < 180) return false;
  }

  const nowTotalMins = now.getUTCHours() * 60 + now.getUTCMinutes();
  for (const slot of scheduleTimesUtc) {
    const [hh, mm] = slot.split(":").map((n) => parseInt(n, 10));
    if (Number.isNaN(hh) || Number.isNaN(mm)) continue;
    const slotMins = hh * 60 + mm;
    const diff = Math.abs(nowTotalMins - slotMins);
    if (diff <= 14 || Math.abs(diff - 1440) <= 14) {
      return true;
    }
  }
  return false;
}

export async function GET(req: Request) {
  if (!verifyCronRequest(req)) {
    return NextResponse.json({ error: "Unauthorized cron" }, { status: 401 });
  }

  const now = new Date();
  const channels = await listScheduledChannels();
  const url = new URL(req.url);
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || url.origin).replace(/\/$/, "");

  const triggered: Array<{ channelId: string; jobId: string; dispatched: boolean }> = [];

  for (const ch of channels) {
    if (!ch.youtube_token_enc) continue;
    if (!isDueNowUtc(ch.schedule_times_utc || [], ch.last_run_at, now)) continue;
    const creator = await getCreatorById(ch.creator_id);
    if (!creator?.gemini_api_key_enc) continue;

    const job = await createJob({ channel_id: ch.id, creator_id: ch.creator_id });
    const res = await dispatchWorkerJob({ jobId: job.id, callbackBaseUrl: baseUrl });
    triggered.push({ channelId: ch.id, jobId: job.id, dispatched: res.dispatched });
  }

  return NextResponse.json({ ok: true, checked: channels.length, triggered });
}
