import { NextResponse } from "next/server";
import { one } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { cvvFor } from "@/lib/cards";

export async function GET(req: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const cardId = new URL(req.url).searchParams.get("cardId") ?? "";
  const c = await one("SELECT c.* FROM Card c JOIN Account a ON a.id=c.accountId WHERE c.id=? AND a.userId=?", [cardId, userId]);
  if (!c || !c.number) return NextResponse.json({ error: "Card not found." }, { status: 404 });
  return NextResponse.json(
    { number: String(c.number).replace(/(\d{4})(?=\d)/g, "$1 "), expiry: String(c.expiry), cvv: cvvFor(String(c.id)) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
