import { all, one } from "@/lib/db";
import { getUserId } from "@/lib/auth";

export async function GET(req: Request) {
  const userId = await getUserId();
  if (!userId) return new Response("Unauthorized", { status: 401 });
  const acct = await one("SELECT * FROM Account WHERE id=? AND userId=?", [new URL(req.url).searchParams.get("accountId") ?? "", userId]);
  if (!acct) return new Response("Not found", { status: 404 });
  const txs = await all("SELECT * FROM Txn WHERE accountId=? ORDER BY createdAt ASC, rowid ASC", [acct.id]);
  const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const rows = ["Date,Description,Type,Amount,Balance", ...txs.map((t) =>
    [String(t.createdAt).slice(0, 10), esc(String(t.description)), t.kind, (Number(t.amountCents) / 100).toFixed(2), (Number(t.balanceAfterCents) / 100).toFixed(2)].join(","))];
  return new Response(rows.join("\n"), { headers: { "Content-Type": "text/csv", "Content-Disposition": `attachment; filename="eici-demo-${String(acct.number).slice(-4)}.csv"` } });
}
