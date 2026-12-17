import { redirect } from "next/navigation";
import Nav from "@/components/Nav";
import { all } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { fmt, fmtDate, acctName } from "@/lib/money";
import BillsClient from "./BillsClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bill Pay" };

export default async function Bills() {
  const userId = await getUserId(); if (!userId) redirect("/login");
  const [payees, accounts, history] = await Promise.all([
    all("SELECT * FROM Payee WHERE userId=? ORDER BY createdAt DESC, rowid DESC", [userId]),
    all("SELECT * FROM Account WHERE userId=? ORDER BY createdAt, rowid", [userId]),
    all("SELECT p.*, y.name, y.category, a.number, a.type FROM Payment p JOIN Payee y ON y.id=p.payeeId JOIN Account a ON a.id=p.accountId WHERE y.userId=? ORDER BY p.createdAt DESC, p.rowid DESC LIMIT 100", [userId]),
  ]);
  return (<><Nav /><main><h2>Bill Pay</h2>
    <BillsClient payees={payees.map((p) => ({ id: String(p.id), label: `${p.name} (${p.reference})` }))}
      accounts={accounts.map((a) => ({ id: String(a.id), label: `${acctName(String(a.type))} ••${String(a.number).slice(-4)} · ${fmt(Number(a.balanceCents))}` }))} />
    <div className="card"><h3>My payees</h3>
      {payees.length === 0 ? <p className="muted">No payees yet.</p> : payees.map((p) => (
        <div className="tx" key={String(p.id)} style={{ cursor: "default" }}>
          <div className="d"><b>{String(p.name)}</b><span className="muted">{String(p.category ?? "Other")} · Ref {String(p.reference)}</span></div>
        </div>))}
    </div>
    <div className="card"><h3>Payment history</h3>
      {history.length === 0 ? <p className="muted">No payments yet. Bills you pay will appear here.</p> : (
        <div style={{ overflowX: "auto" }}><table>
          <thead><tr><th>Date</th><th>Payee</th><th>Paid from</th><th>Status</th><th style={{ textAlign: "right" }}>Amount</th></tr></thead>
          <tbody>{history.map((h) => (
            <tr key={String(h.id)}><td>{fmtDate(String(h.createdAt))}</td><td>{String(h.name)}</td>
              <td>••{String(h.number).slice(-4)}</td><td><span className="pill">Paid</span></td>
              <td style={{ textAlign: "right", fontWeight: 700 }}>{fmt(Number(h.amountCents))}</td></tr>))}
          </tbody></table></div>)}
    </div></main></>);
}
