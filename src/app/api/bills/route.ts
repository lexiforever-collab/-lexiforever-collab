import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID as id } from "crypto";
import { exec, one, tx } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { toCents, refOf } from "@/lib/money";

// Sample restriction switch. Typed as boolean (not a literal) so the code below the early return stays reachable.
const RESTRICTION_ACTIVE: boolean = true;

export async function POST(req: Request) {
const userId = await getUserId();

if (!userId) {
  return NextResponse.json(
    { error: "Not signed in." },
    { status: 401 }
  );
}

if (RESTRICTION_ACTIVE) {
  return NextResponse.json({
    error: "TRANSFER RESTRICTED (DEMONSTRATION): This account is under a tax lien hold, outgoing transfers and bill payments are suspended. The restriction remains until payment of the notional liability is confirmed and a release authorization is received.",
    code: "DEMO_TAX_NOTICE_RESTRICTION",
  }, { status: 423 });
}

const schema = z.object({
  payeeId: z.string(),
  accountId: z.string(),
  amount: z.string()
});

const body = await req.json().catch(() => null);
const p = schema.safeParse(body);

if (!p.success) {
  return NextResponse.json(
    { error: "Enter a valid payment amount." },
    { status: 400 }
  );
}

const { payeeId, accountId, amount } = p.data;

const cents = toCents(amount);

if (cents === null || cents <= 0 || cents > 5_000_000) {
  return NextResponse.json(
    { error: "Enter a valid payment amount." },
    { status: 400 }
  );
}
  try {
    const txnId = id();
    await tx(async (t) => {
      const payee = await one("SELECT * FROM Payee WHERE id=? AND userId=?", [p.data.payeeId, userId], t);
      const acct = await one("SELECT * FROM Account WHERE id=? AND userId=?", [p.data.accountId, userId], t);
      if (!payee || !acct) throw new Error("Payee or account not found.");
      const d = await exec("UPDATE Account SET balanceCents=balanceCents-? WHERE id=? AND balanceCents>=?", [cents, acct.id, cents], t);
      if (d.rowsAffected === 0) throw new Error("Insufficient funds.");
      const after = await one("SELECT balanceCents FROM Account WHERE id=?", [acct.id], t);
      await exec("INSERT INTO Txn(id,accountId,kind,amountCents,description,balanceAfterCents,category,counterparty) VALUES(?,?,?,?,?,?,?,?)",
        [txnId, acct.id, "DEBIT", cents, `Bill pay: ${payee.name}`, after!.balanceCents, "Bill Pay", `${payee.name} (${payee.reference})`], t);
      await exec("INSERT INTO Payment(id,payeeId,accountId,amountCents) VALUES(?,?,?,?)", [id(), payee.id, acct.id, cents], t);
    });
    return NextResponse.json({ ok: true, reference: refOf(txnId) });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Payment failed." }, { status: 400 });
  }
}
