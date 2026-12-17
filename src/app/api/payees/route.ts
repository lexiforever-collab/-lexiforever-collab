import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID as id } from "crypto";
import { exec } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { PAYEE_CATS } from "@/lib/money";

export async function POST(req: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const p = z.object({
    name: z.string().trim().min(2).max(60),
    reference: z.string().trim().min(2).max(40),
    category: z.string().refine((c) => PAYEE_CATS.includes(c)).default("Other"),
  }).safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Enter a payee name and account reference." }, { status: 400 });
  await exec("INSERT INTO Payee(id,userId,name,reference,category) VALUES(?,?,?,?,?)", [id(), userId, p.data.name, p.data.reference, p.data.category]);
  return NextResponse.json({ ok: true });
}
