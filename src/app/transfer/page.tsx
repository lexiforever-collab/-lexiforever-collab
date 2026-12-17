import { redirect } from "next/navigation";
import Nav from "@/components/Nav";
import { all } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { fmt, fmtDate, acctName } from "@/lib/money";
import TransferForm from "./TransferForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Transfer" };

export default async function TransferPage() {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const accounts = await all("SELECT * FROM Account WHERE userId=? ORDER BY createdAt, rowid", [userId]);
  const recent = await all(
    "SELECT t.* FROM Txn t JOIN Account a ON a.id=t.accountId WHERE a.userId=? AND t.category='Transfer' AND t.kind='DEBIT' ORDER BY t.createdAt DESC, t.rowid DESC LIMIT 5",
    [userId],
  );
  return (
    <>
      <Nav />
      <main>
        <h2>Send money</h2>
        <div className="two">
          <div className="card">
            <TransferForm accounts={accounts.map((a) => ({ id: String(a.id), number: String(a.number), label: `${acctName(String(a.type))} ••${String(a.number).slice(-4)} · ${fmt(Number(a.balanceCents))}` }))} />
          </div>
          <div>
            <div className="card">
              <h3>Available to send</h3>
              {accounts.map((a) => (
                <div className="tx" key={String(a.id)} style={{ cursor: "default" }}>
                  <div className="d"><b>{acctName(String(a.type))}</b><span className="muted">••{String(a.number).slice(-4)}</span></div>
                  <div style={{ fontWeight: 700 }}>{fmt(Number(a.balanceCents))}</div>
                </div>
              ))}
            </div>
            <div className="card">
              <h3>Recent transfers</h3>
              {recent.length === 0 ? <p className="muted">Your transfers will show up here.</p> : recent.map((t) => (
                <div className="tx" key={String(t.id)} style={{ cursor: "default" }}>
                  <div className="d"><b>{String(t.description)}</b><span className="muted">{fmtDate(String(t.createdAt))}</span></div>
                  <div className="debit">-{fmt(Number(t.amountCents))}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
