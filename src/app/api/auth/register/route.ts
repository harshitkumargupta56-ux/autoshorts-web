import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/crypto";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { attachSessionCookie } from "@/lib/session";
import { createCreatorWithPassword, getCreatorByEmail } from "@/lib/store";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`register:${ip}`, 8, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Too many signup attempts. Try again in ${limit.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
    };

    const name = (body.name || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    const allowedList = (process.env.ALLOWED_ADMIN_EMAILS || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (allowedList.length > 0 && !allowedList.includes(email)) {
      return NextResponse.json(
        { error: "Registration is restricted to authorized admin accounts." },
        { status: 403 }
      );
    }

    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }
    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const existing = await getCreatorByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in instead." },
        { status: 409 }
      );
    }

    const creator = await createCreatorWithPassword({
      email,
      name,
      password_hash: hashPassword(password),
    });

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
      { error: err instanceof Error ? err.message : "Could not create account." },
      { status: 500 }
    );
  }
}
