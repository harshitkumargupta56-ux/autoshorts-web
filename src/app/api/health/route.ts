import { NextResponse } from "next/server";
import { isEncryptionKeyConfigured } from "@/lib/crypto";
import { isWorkerConfigured } from "@/lib/github-worker";
import { isSupabaseConfigured } from "@/lib/store";

export async function GET() {
  return NextResponse.json({
    ok: true,
    storage: isSupabaseConfigured() ? "supabase" : "local-file",
    supabaseConfigured: isSupabaseConfigured(),
    googleOAuthConfigured: Boolean(
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ),
    workerConfigured: isWorkerConfigured(),
    encryptionConfigured: isEncryptionKeyConfigured(),
  });
}
