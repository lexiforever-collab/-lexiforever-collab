import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
const { one } = await import("@/lib/db");
import { createSession } from "@/lib/auth";

const schema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) });
const DUMMY = "$2a$12$C6UzMDM.H6dfI/f/IKcEeO5Yv1m1c0b9u1b0J2e7pPqv6s9Zk1k1u";
const hits = new Map<string, { n: number; t: number }>();
function limited(key: string) {
  const now = Date.now(); const h = hits.get(key);
  if (!h || now - h.t > 15 * 60_000) { hits.set(key, { n: 1, t: now }); return false; }
  return ++h.n > 8;
}

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
    if (limited(ip)) return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });

    const p = schema.safeParse(await req.json().catch(() => null));
    if (!p.success) return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });

    const user = await one<{ id: string; passwordHash: string }>("SELECT id,passwordHash FROM User WHERE email=?", [p.data.email]);
    const ok = await bcrypt.compare(p.data.password, user?.passwordHash ?? DUMMY);
    if (!user || !ok) return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });

    await createSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    // Keep the API response parseable while leaving the underlying cause in the server log.
    console.error("Login API error:", error);
    return NextResponse.json(
      { error: "The sign-in service encountered a server error. Check the development-server terminal and database configuration." },
      { status: 500 },
    );
  }
}
