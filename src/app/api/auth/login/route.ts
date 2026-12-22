import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/crypto";
import { attachSessionCookie } from "@/lib/session";
import { getCreatorByEmail } from "@/lib/store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Please enter both your email and password." },
        { status: 400 }
      );
    }

    const creator = await getCreatorByEmail(email);
    if (!creator || !verifyPassword(password, creator.password_hash)) {
      return NextResponse.json(
        { error: "Incorrect email or password." },
        { status: 401 }
      );
    }

    const res = NextResponse.json({
      ok: true,
      creator: { id: creator.id, email: creator.email, name: creator.name },
    });
    return attachSessionCookie(res, creator.id, {
      email: creator.email,
      name: creator.name,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Sign in failed." },
      { status: 500 }
    );
  }
}
