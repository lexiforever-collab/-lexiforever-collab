import Link from "next/link";
import { redirect } from "next/navigation";
import Nav from "@/components/Nav";
import TransactionTable, { type Row } from "@/components/TransactionTable";
import { all } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { acctName } from "@/lib/money";
import { toRow } from "@/lib/rows";

export const dynamic = "force-dynamic";
export const metadata = { title: "Transaction history" };
const PAGE = 10;

export default async function Transactions({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const get = (k: string) => { const v = searchParams[k]; return (Array.isArray(v) ? v[0] : v) ?? ""; };
  const accounts = await all("SELECT * FROM Account WHERE userId=? ORDER BY createdAt, rowid", [userId]);
  const wanted = get("account");
  const acc = wanted === "all" || accounts.some((a) => String(a.id) === wanted) ? wanted : String(accounts[0]?.id ?? "all");
  const type = ["in", "out"].includes(get("type")) ? get("type") : "all";
  const period = ["30", "90", "365"].includes(get("period")) ? get("period") : "all";
  const q = get("q").trim().slice(0, 60);
  const page = Math.max(1, parseInt(get("page"), 10) || 1);

  const where = ["a.userId=?"]; const args: (string | number)[] = [userId];
  if (acc !== "all") { where.push("a.id=?"); args.push(acc); }
  if (type === "in") where.push("t.kind='CREDIT'");
  if (type === "out") where.push("t.kind='DEBIT'");
  if (period !== "all") where.push(`t.createdAt >= datetime('now','-${Number(period)} days')`);
  if (q) { where.push("(t.description LIKE ? OR t.counterparty LIKE ? OR t.category LIKE ?)"); const like = `%${q}%`; args.push(like, like, like); }
  const W = where.join(" AND ");
  const total = Number((await all(`SELECT COUNT(*) AS n FROM Txn t JOIN Account a ON a.id=t.accountId WHERE ${W}`, args))[0]?.n ?? 0);
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const cur = Math.min(page, pages);
  const found = await all(
    `SELECT t.*, a.number, a.type FROM Txn t JOIN Account a ON a.id=t.accountId WHERE ${W} ORDER BY t.createdAt DESC, t.rowid DESC LIMIT ${PAGE} OFFSET ${(cur - 1) * PAGE}`, args);

  const rows: Row[] = found.map((t) => toRow(t, acc === "all"));

  const qs = (p: number) => {
    const u = new URLSearchParams({ account: acc });
    if (type !== "all") u.set("type", type);
    if (period !== "all") u.set("period", period);
    if (q) u.set("q", q);
    u.set("page", String(p));
    return `/transactions?${u}`;
  };
  const picked = accounts.find((a) => String(a.id) === acc);
  const from = total ? (cur - 1) * PAGE + 1 : 0, to = Math.min(cur * PAGE, total);

  return (
    <>
      <Nav />
      <main>
        <h2 style={{ marginBottom: 4 }}>Transaction history</h2>
        <p className="m" style={{ fontSize: 13.5, margin: "0 0 16px" }}>
          {picked ? `${acctName(String(picked.type))} ending ${String(picked.number).slice(-4)}` : "All accounts"} · Showing {from} to {to} of {total} transactions
        </p>
        <form className="filters" action="/transactions">
          <select name="account" defaultValue={acc} aria-label="Account">
            {accounts.map((a) => <option key={String(a.id)} value={String(a.id)}>{acctName(String(a.type))} ••{String(a.number).slice(-4)}</option>)}
            <option value="all">All accounts</option>
          </select>
          <select name="type" defaultValue={type} aria-label="Type"><option value="all">All transactions</option><option value="in">Money in</option><option value="out">Money out</option></select>
          <select name="period" defaultValue={period} aria-label="Period"><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="365">Last 12 months</option><option value="all">All time</option></select>
          <input name="q" defaultValue={q} placeholder="Search description or merchant" aria-label="Search" />
          <button className="primary">Search</button>
          {picked && <a className="linkbtn ghost" href={`/api/statements?accountId=${String(picked.id)}`}>Download CSV</a>}
        </form>
        <TransactionTable rows={rows} />
        <div className="pager">
          <span className="m" style={{ fontSize: 13.5 }}>Page {cur} of {pages}</span>
          <span>
            {cur > 1 ? <Link className="linkbtn ghost" href={qs(cur - 1)}>Previous</Link> : <span className="linkbtn ghost off">Previous</span>}
            {cur < pages ? <Link className="linkbtn ghost" href={qs(cur + 1)}>Next</Link> : <span className="linkbtn ghost off">Next</span>}
          </span>
        </div>
      </main>
    </>
  );
}
