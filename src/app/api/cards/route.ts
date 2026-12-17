import { NextResponse } from "next/server";
import { exec, one } from "@/lib/db";
import { getUserId } from "@/lib/auth";

export async function PATCH(req: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { cardId } = await req.json().catch(() => ({}));
  const c = await one("SELECT c.id,c.status FROM Card c JOIN Account a ON a.id=c.accountId WHERE c.id=? AND a.userId=?", [String(cardId), userId]);
  if (!c) return NextResponse.json({ error: "Card not found." }, { status: 404 });
  if (c.status === "RESTRICTED") {
    return NextResponse.json({
      error: "CARD RESTRICTED (DEMONSTRATION): This sample card is frozen under a simulated tax lien hold and cannot be unfrozen until payment of the notional liability is confirmed and an official release authorization is received. This is not a real tax-authority hold.",
      code: "DEMO_TAX_NOTICE_RESTRICTION",
    }, { status: 423 });
  }
  await exec("UPDATE Card SET status=? WHERE id=?", [c.status === "ACTIVE" ? "FROZEN" : "ACTIVE", c.id]);
  return NextResponse.json({ ok: true });
}
