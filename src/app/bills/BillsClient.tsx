"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { PAYEE_CATS } from "@/lib/money";

type O = { id: string; label: string };
export default function BillsClient({ payees, accounts }: { payees: O[]; accounts: O[] }) {
  const router = useRouter();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  async function send(url: string, e: React.FormEvent<HTMLFormElement>, done: string) {
    e.preventDefault(); const form = e.currentTarget;
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
    const d = await r.json().catch(() => ({}));
    setMsg({ ok: r.ok, text: r.ok ? done + (d.reference ? ` Reference ${d.reference}.` : "") : d.error ?? "Something went wrong." });
    if (r.ok) { form.reset(); router.refresh(); }
  }
  return (
    <>
      {msg && <div className={msg.ok ? "ok" : "err"} style={{ marginBottom: 14 }}>{msg.ok ? "✔ " : ""}{msg.text}</div>}
      <div className="err" role="note" style={{ marginBottom: 14 }}>Bill payments restricted: this account is placed on a tax lien hold. Payments are suspended pending confirmation of settlement and an official release authorization. No payment will be processed.</div>
      <div className="two">
        <div className="card"><h3>Pay a bill</h3>
          {payees.length === 0 ? <p className="muted">Add your first payee to get started.</p> :
          <form onSubmit={(e) => send("/api/bills", e, "Payment sent.")}>
            <label>Payee<select name="payeeId">{payees.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
            <label>Pay from<select name="accountId">{accounts.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}</select></label>
            <label>Amount<div className="amt"><input name="amount" inputMode="decimal" placeholder="0.00" required /></div></label>
            <button className="primary">Pay now</button>
          </form>}
        </div>
        <div className="card"><h3>Add a new payee</h3>
          <form onSubmit={(e) => send("/api/payees", e, "Payee added. You can pay them now.")}>
            <label>Payee name<input name="name" placeholder="e.g. Lakeview Water Board" required /></label>
            <label>Account / reference number<input name="reference" required /></label>
            <label>Category<select name="category" defaultValue="Utilities">{PAYEE_CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
            <button className="primary">Add payee</button>
          </form>
        </div>
      </div>
    </>
  );
}
