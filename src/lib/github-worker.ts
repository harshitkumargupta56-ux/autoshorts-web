import crypto from "crypto";

export function isWorkerConfigured(): boolean {
  return Boolean(
    process.env.GITHUB_WORKER_TOKEN &&
      process.env.GITHUB_WORKER_REPO &&
      process.env.WORKER_SECRET
  );
}

export function verifyWorkerRequest(req: Request): boolean {
  const expected = process.env.WORKER_SECRET;
  if (!expected) return false;
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function verifyCronRequest(req: Request): boolean {
  const expected = process.env.CRON_SECRET;
  if (!expected) return false;
  const auth = req.headers.get("authorization") || "";
  const url = new URL(req.url);
  const querySecret = url.searchParams.get("secret") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : querySecret;
  if (!token) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function dispatchWorkerJob(params: {
  jobId: string;
  callbackBaseUrl: string;
}): Promise<{ dispatched: boolean; reason?: string }> {
  const ghToken = process.env.GITHUB_WORKER_TOKEN;
  const repo = process.env.GITHUB_WORKER_REPO || "harshitkumargupta56-ux/tech-shorts-bot";
  const workflowFile = process.env.GITHUB_WORKER_WORKFLOW || "worker_dispatch.yml";
  const ref = process.env.GITHUB_WORKER_REF || "main";

  if (!ghToken || !process.env.WORKER_SECRET) {
    return {
      dispatched: false,
      reason:
        "GitHub worker secrets (GITHUB_WORKER_TOKEN / WORKER_SECRET) are not configured yet. Job saved in queue.",
    };
  }

  const res = await fetch(
    `https://api.github.com/repos/${repo}/actions/workflows/${workflowFile}/dispatches`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ghToken}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "AutoShorts-Web",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ref,
        inputs: {
          job_id: params.jobId,
          callback_base_url: params.callbackBaseUrl.replace(/\/$/, ""),
        },
      }),
    }
  );

  if (!res.ok) {
    const text = await res.text();
    return {
      dispatched: false,
      reason: `GitHub dispatch failed (${res.status}): ${text.slice(0, 180)}`,
    };
  }

  return { dispatched: true };
}
