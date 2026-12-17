import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { randomInt, randomUUID as id } from "crypto";
import { exec, one, tx } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { genCard } from "@/lib/cards";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(10).max(128),
});

async function newNumber() {
  for (;;) {
    const n = String(randomInt(1_000_000_000, 9_999_999_999));
    if (!(await one("SELECT id FROM Account WHERE number=?", [n]))) return n;
  }
}

export async function POST(req: Request) {
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Check your details. Password needs 10+ characters." }, { status: 400 });
  const { name, email, password } = p.data;
  if (await one("SELECT id FROM User WHERE email=?", [email]))
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });

  const uid = id(), chk = id(), hash = await bcrypt.hash(password, 12);
  const n1 = await newNumber(), n2 = await newNumber();
  await tx(async (t) => {
    await exec("INSERT INTO User(id,email,name,passwordHash) VALUES(?,?,?,?)", [uid, email, name, hash], t);
    await exec("INSERT INTO Account(id,userId,type,number) VALUES(?,?,?,?)", [chk, uid, "CHECKING", n1], t);
    await exec("INSERT INTO Account(id,userId,type,number) VALUES(?,?,?,?)", [id(), uid, "SAVINGS", n2], t);
    const c = genCard();
    await exec("INSERT INTO Card(id,accountId,last4,number,expiry) VALUES(?,?,?,?,?)", [id(), chk, c.number.slice(-4), c.number, c.expiry], t);
  });
  await createSession(uid);
  return NextResponse.json({ ok: true });
}
