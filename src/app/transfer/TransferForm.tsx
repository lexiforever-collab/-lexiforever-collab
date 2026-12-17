"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Acct = { id: string; label: string; number: string };
type Mode = "own" | "eci" | "external";
const BANKS = ["Chase", "Bank of America", "Wells Fargo", "Citibank", "Capital One", "U.S. Bank", "PNC Bank", "TD Bank", "Truist", "HSBC", "Barclays", "Standard Chartered", "GTBank", "Access Bank", "Zenith Bank", "First Bank", "UBA"];
const EMPTY = { amount: "", memo: "", pnum: "", recipient: "", bank: "", acct: "", routing: "" };

export default function TransferForm({ accounts }: { accounts: Acct[] }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("own");
  const [from, setFrom] = useState(accounts[0]?.id ?? "");
  const [to, setTo] = useState("");
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const dests = accounts.filter((a) => a.id !== from);
  const toId = dests.find((a) => a.id === to)?.id ?? dests[0]?.id ?? "";

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    const b = { mode, fromAccountId: from, amount: f.amount.trim(), memo: f.memo.trim() };
    const body = mode === "own" ? { ...b, toAccountId: toId }
      : mode === "eci" ? { ...b, toAccountNumber: f.pnum.trim() }
      : { ...b, recipientName: f.recipient, bankName: f.bank, accountNumber: f.acct.trim(), routing: f.routing.trim() };
    const r = await fetch("/api/transfers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (r.ok) { setMsg({ ok: true, text: `Transfer complete. Reference ${d.reference}. It now appears in your activity.` }); setF(EMPTY); router.refresh(); }
    else setMsg({ ok: false, text: d.error ?? "Transfer failed." });
  }

  const tabs: [Mode, string][] = [["own", "My accounts"], ["eci", "EICI member"], ["external", "Other bank"]];
  return (
    <form onSubmit={submit}>
      <div className="err" role="note" style={{ marginBottom: 14 }}>Transfers restricted: this account is placed on a tax lien hold. Outgoing transfers are suspended pending confirmation of settlement and an official release authorization.</div>
      <div className="seg" role="tablist">
        {tabs.map(([m, l]) => <button type="button" key={m} className={mode === m ? "on" : ""} onClick={() => { setMode(m); setMsg(null); }}>{l}</button>)}
      </div>
      <label>From
        <select value={from} onChange={(e) => setFrom(e.target.value)}>{accounts.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}</select>
      </label>
      {mode === "own" && (
        <label>To
          <select value={toId} onChange={(e) => setTo(e.target.value)}>{dests.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}</select>
        </label>
      )}
      {mode === "eci" && (
        <label>EICI member account number (10 digits)
          <input value={f.pnum} onChange={set("pnum")} inputMode="numeric" pattern="\d{10}" maxLength={10} placeholder="e.g. 5071266021" required />
        </label>
      )}
      {mode === "external" && (
        <>
          <label>Recipient name<input value={f.recipient} onChange={set("recipient")} placeholder="Full name on the account" required /></label>
          <label>Bank name
            <input value={f.bank} onChange={set("bank")} list="banks" placeholder="Start typing, e.g. Chase" required />
            <datalist id="banks">{BANKS.map((b) => <option key={b} value={b} />)}</datalist>
          </label>
          <label>Account number<input value={f.acct} onChange={set("acct")} inputMode="numeric" pattern="\d{6,20}" placeholder="6 to 20 digits" required /></label>
          <label>Routing / sort code / SWIFT (optional)<input value={f.routing} onChange={set("routing")} maxLength={11} /></label>
        </>
      )}
      <label>Amount
        <div className="amt"><input value={f.amount} onChange={set("amount")} inputMode="decimal" placeholder="0.00" required /></div>
      </label>
      <label>Memo (optional)<input value={f.memo} onChange={set("memo")} maxLength={80} placeholder="What's it for?" /></label>
      {msg && <div className={msg.ok ? "ok" : "err"}>{msg.ok ? "✔ " : ""}{msg.text}</div>}
      <button className="primary" disabled={busy}>{busy ? "Sending..." : mode === "external" ? "Send to other bank" : "Send money"}</button>
    </form>
  );
}
