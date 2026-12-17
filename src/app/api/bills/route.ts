import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID as id } from "crypto";
import { exec, one, tx } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { toCents, refOf } from "@/lib/money";

// Demonstration restriction switch
const RESTRICTION_ACTIVE: boolean = true;

const schema = z.object({
  payeeId: z.string().min(1),
  accountId: z.string().min(1),
  amount: z.string()
});

export async function POST(req: Request) {
  const userId = await getUserId();

  if (!userId) {
    return NextResponse.json(
      { error: "Not signed in." },
      { status: 401 }
    );
  }

  if (RESTRICTION_ACTIVE) {
    return NextResponse.json(
      {
        error: "TRANSFER RESTRICTED: This account is under a tax lien hold, outgoing transfers and bill payments are suspended. The restriction remains until payment of the notional liability is confirmed and a release authorization is received.",
        code: "DEMO_TAX_NOTICE_RESTRICTION",
      },
      { status: 423 }
    );
  }

  // Parse and validate request body only once.
  let parsedData: z.infer<typeof schema>;

  try {
    const body: unknown = await req.json();
    parsedData = schema.parse(body);
  } catch {
    return NextResponse.json(
      { error: "Enter valid payment details." },
      { status: 400 }
    );
  }

  const { payeeId, accountId, amount } = parsedData;

  // Validate payment amount.
  const cents = toCents(amount);

  if (
    cents === null ||
    cents === undefined ||
    !Number.isFinite(cents) ||
    cents <= 0 ||
    cents > 5_000_000
  ) {
    return NextResponse.json(
      { error: "Enter a valid payment amount." },
      { status: 400 }
    );
  }

  try {
    const txnId = id();

    await tx(async (t) => {
      // Verify payee belongs to the authenticated user.
      const payee = await one(
        "SELECT * FROM Payee WHERE id=? AND userId=?",
        [payeeId, userId],
        t
      );

      // Verify account belongs to the authenticated user.
      const acct = await one(
        "SELECT * FROM Account WHERE id=? AND userId=?",
        [accountId, userId],
        t
      );

      if (!payee || !acct) {
        throw new Error("Payee or account not found.");
      }

      // Debit account only if sufficient funds exist.
      const debit = await exec(
        "UPDATE Account SET balanceCents=balanceCents-? WHERE id=? AND balanceCents>=?",
        [cents, acct.id, cents],
        t
      );

      if (debit.rowsAffected === 0) {
        throw new Error("Insufficient funds.");
      }

      // Retrieve updated account balance.
      const after = await one(
        "SELECT balanceCents FROM Account WHERE id=?",
        [acct.id],
        t
      );

      if (!after) {
        throw new Error("Unable to retrieve updated account balance.");
      }

      // Record transaction.
      await exec(
        "INSERT INTO Txn(id,accountId,kind,amountCents,description,balanceAfterCents,category,counterparty) VALUES(?,?,?,?,?,?,?,?)",
        [
          txnId,
          acct.id,
          "DEBIT",
          cents,
          `Bill pay: ${payee.name}`,
          after.balanceCents,
          "Bill Pay",
          `${payee.name} (${payee.reference})`
        ],
        t
      );

      // Record payment.
      await exec(
        "INSERT INTO Payment(id,payeeId,accountId,amountCents) VALUES(?,?,?,?)",
        [id(), payee.id, acct.id, cents],
        t
      );
    });

    return NextResponse.json({
      ok: true,
      reference: refOf(txnId)
    });

  } catch (e) {
    return NextResponse.json(
      {
        error: e instanceof Error ? e.message : "Payment failed."
      },
      { status: 400 }
    );
  }
}