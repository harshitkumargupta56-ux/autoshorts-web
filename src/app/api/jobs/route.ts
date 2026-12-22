import { NextResponse } from "next/server";
import { getSessionCreator } from "@/lib/session";
import { listJobsByCreator } from "@/lib/store";

export async function GET() {
  const creator = await getSessionCreator();
  if (!creator) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const jobs = await listJobsByCreator(creator.id, 30);
  return NextResponse.json({ jobs });
}
