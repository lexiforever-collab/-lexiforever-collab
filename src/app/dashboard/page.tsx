import Link from "next/link";
import { redirect } from "next/navigation";
import Nav from "@/components/Nav";
import TaxNotice from "./TaxNotice";
import AccountCards, { type Acct } from "@/components/AccountCards";
import RecentActivity from "@/components/RecentActivity";
import { toRow } from "@/lib/rows";
import { all, one } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { fmt, fmtDate, fmtDateTime, acctName } from "@/lib/money";
import { trendPoints, sparkPoints } from "@/lib/trend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Accounts" };

export default async function Dashboard() {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const user = await one("SELECT name FROM User WHERE id=?", [userId]);
  if (!user) redirect("/login");
  const accounts = await all("SELECT * FROM Account WHERE userId=? ORDER BY createdAt, rowid", [userId]);
  const recent = await all(
    "SELECT t.*, a.number, a.type FROM Txn t JOIN Account a ON a.id=t.accountId WHERE a.userId=? ORDER BY t.createdAt DESC, t.rowid DESC LIMIT 6", [userId]);
  const month = await all(
    "SELECT t.createdAt, t.kind, t.amountCents FROM Txn t JOIN Account a ON a.id=t.accountId WHERE a.userId=? AND t.createdAt >= datetime('now','-31 days')", [userId]);
  const stats = await all(
    "SELECT accountId, COUNT(*) AS n, MIN(createdAt) AS firstAt, MAX(createdAt) AS lastAt, " +
    "COALESCE(SUM(CASE WHEN kind='CREDIT' AND createdAt >= datetime('now','-30 days') THEN amountCents END),0) AS inn, " +
    "COALESCE(SUM(CASE WHEN kind='DEBIT' AND createdAt >= datetime('now','-30 days') THEN amountCents END),0) AS outt " +
    "FROM Txn WHERE accountId IN (SELECT id FROM Account WHERE userId=?) GROUP BY accountId", [userId]);

  const total = accounts.reduce((s, a) => s + Number(a.balanceCents), 0);
  const trend = sparkPoints(trendPoints(total, month.map((t) => ({ createdAt: String(t.createdAt), kind: String(t.kind), amountCents: Number(t.amountCents) }))));
  const hour = new Date().getUTCHours();
  const cards: Acct[] = accounts.map((a) => {
    const s = stats.find((x) => String(x.accountId) === String(a.id));
    const saving = a.type === "SAVINGS";
    return {
      id: String(a.id), name: acctName(String(a.type)), short: String(a.number).slice(-4), number: String(a.number),
      balance: fmt(Number(a.balanceCents)), saving, holder: String(user.name),
      opened: fmtDate(String(a.createdAt)), moneyIn: fmt(Number(s?.inn ?? 0)), moneyOut: fmt(Number(s?.outt ?? 0)),
      count: Number(s?.n ?? 0), last: s?.lastAt ? fmtDateTime(String(s.lastAt)) : "No activity yet", apy: saving ? "4.10%" : "0.01%",
    };
  });

  return (
    <>
      <Nav />
      <main>
        <TaxNotice />
        <section className="hero">
          <div>
            <div className="hi">{hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"}, {String(user.name).split(" ")[0]}</div>
            <div className="lbl">Total balance</div>
            <div className="tot">{fmt(total)}</div>
            <div className="sub">Across {accounts.length} account{accounts.length === 1 ? "" : "s"} · Updated just now</div>
            <div className="acts"><Link href="/transfer">Send money</Link><Link href="/bills">Pay a bill</Link><Link href="/cards">My cards</Link></div>
          </div>
          <div role="img" aria-label="Balance trend, last 30 days">
            <svg viewBox="0 0 340 100" aria-hidden="true">
              <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8b13a" stopOpacity=".35" /><stop offset="1" stopColor="#e8b13a" stopOpacity="0" /></linearGradient></defs>
              <polygon points={`${trend.line} 340,100 0,100`} fill="url(#sg)" />
              <polyline points={trend.line} fill="none" stroke="#e8b13a" strokeWidth="2.5" strokeLinejoin="round" />
              <circle cx={trend.last[0]} cy={trend.last[1]} r="4" fill="#e8b13a" />
            </svg>
          </div>
        </section>
        <AccountCards accounts={cards} />
        <div className="card flush">
          <div className="ch"><b>Recent activity</b><Link href="/transactions">View all activity</Link></div>
          <RecentActivity rows={recent.map((t) => toRow(t, false))} />
        </div>
      </main>
    </>
  );
}
