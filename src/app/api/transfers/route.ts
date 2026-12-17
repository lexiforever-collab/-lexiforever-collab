import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID as id } from "crypto";
import { exec, one, tx } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { toCents, acctName, refOf } from "@/lib/money";

const base = { fromAccountId: z.string().min(1), amount: z.string(), memo: z.string().trim().max(80).optional() };
const schema = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("own"), ...base, toAccountId: z.string().min(1) }),
  z.object({ mode: z.literal("eci"), ...base, toAccountNumber: z.string().regex(/^\d{10}$/) }),
  z.object({
    mode: z.literal("external"), ...base,
    recipientName: z.string().trim().min(2).max(60),
    bankName: z.string().trim().min(2).max(60),
    accountNumber: z.string().regex(/^\d{6,20}$/),
    routing: z.string().trim().regex(/^[A-Za-z0-9]{0,11}$/).optional(),
  }),
]);

// Sample restriction switch. Typed as boolean (not a literal) so the code below the early return stays reachable.
const RESTRICTION_ACTIVE: boolean = true;

export async function POST(req: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (RESTRICTION_ACTIVE) {
    return NextResponse.json({
      error: "TRANSFER RESTRICTED: This account is under a tax lien hold, outgoing transfers and bill payments are suspended. The restriction remains until payment of the notional liability is confirmed and a release authorization is received.",
      code: "DEMO_TAX_NOTICE_RESTRICTION",
    }, { status: 423 });
  }
  let d: z.infer<typeof schema>;

try {
  const body = await req.json();
  d = schema.parse(body);
} catch {
  return NextResponse.json(
    { error: "Please check the transfer details and try again." },
    { status: 400 }
  );
}

const cents = toCents(d.amount);

if (cents === null || cents === undefined || cents <= 0 || cents > 10_000_000) {
  return NextResponse.json(
    { error: "Enter a valid amount (max $100,000)." },
    { status: 400 }
  );
}
  const note = d.memo ? d.memo : null;

  try {
    const txnId = await tx(async (t) => {
      const from = await one("SELECT * FROM Account WHERE id=? AND userId=?", [d.fromAccountId, userId], t);
      if (!from) throw new Error("Source account not found.");
      let to: any = null;
      if (d.mode === "own") to = await one("SELECT * FROM Account WHERE id=? AND userId=?", [d.toAccountId, userId], t);
      if (d.mode === "eci") to = await one("SELECT * FROM Account WHERE number=?", [d.toAccountNumber], t);
      if (d.mode !== "external" && !to) throw new Error("Destination account not found.");
      if (to && to.id === from.id) throw new Error("Choose a different destination account.");

      const debit = await exec("UPDATE Account SET balanceCents=balanceCents-? WHERE id=? AND balanceCents>=?", [cents, from.id, cents], t);
      if (debit.rowsAffected === 0) throw new Error("Insufficient funds.");
      const f = await one("SELECT balanceCents FROM Account WHERE id=?", [from.id], t);
      const fromTag = `${acctName(from.type)} ••${String(from.number).slice(-4)}`;
      const outId = id();
      const ins = (aid: string, kind: string, desc: string, after: number, cp: string, tid: string) =>
        exec("INSERT INTO Txn(id,accountId,kind,amountCents,description,balanceAfterCents,category,counterparty,note) VALUES(?,?,?,?,?,?,?,?,?)",
          [tid, aid, kind, cents, desc, after, "Transfer", cp, note], t);

      if (d.mode === "external") {
        const last4 = d.accountNumber.slice(-4);
        const routing = d.routing ? ` · Routing/SWIFT ${d.routing}` : "";
        await ins(from.id, "DEBIT", `Transfer to ${d.recipientName} (${d.bankName})`, f!.balanceCents, `${d.recipientName}, ${d.bankName} ••${last4}${routing}`, outId);
      } else {
        await exec("UPDATE Account SET balanceCents=balanceCents+? WHERE id=?", [cents, to.id], t);
        const r = await one("SELECT balanceCents FROM Account WHERE id=?", [to.id], t);
        const toTag = d.mode === "own" ? `${acctName(to.type)} ••${String(to.number).slice(-4)}` : `EICI ••${String(to.number).slice(-4)}`;
        await ins(from.id, "DEBIT", `Transfer to ${toTag}`, f!.balanceCents, d.mode === "own" ? `EICI ${toTag}` : toTag, outId);
        await ins(to.id, "CREDIT", `Transfer from ${fromTag}`, r!.balanceCents, `EICI ${fromTag}`, id());
      }
      return outId;
    });
    return NextResponse.json({ ok: true, reference: refOf(txnId) });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Transfer failed." }, { status: 400 });
  }
}
