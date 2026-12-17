"use client";
import { useEffect, useState } from "react";

export type Acct = {
  id: string; name: string; short: string; number: string; balance: string; saving: boolean; holder: string;
  opened: string; moneyIn: string; moneyOut: string; count: number; last: string; apy: string;
};

function Ico({ saving }: { saving: boolean }) {
  return saving ? (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 21V9M12 9c0-4 3-6 7-6 0 4-3 6-7 6zM12 13c0-3-2-5-6-5 0 3 2 5 6 5z" /></svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18" /></svg>
  );
}

export default function AccountCards({ accounts }: { accounts: Acct[] }) {
  const [open, setOpen] = useState<Acct | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open]);

  async function copy(n: string) {
    try { await navigator.clipboard.writeText(n); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
  }

  return (
    <>
      <div className="grid">
        {accounts.map((a) => (
          <button type="button" key={a.id} className="card acct" onClick={() => { setOpen(a); setCopied(false); }} aria-haspopup="dialog">
            <div className="ac-head">
              <span className={"ac-ico" + (a.saving ? " gold" : "")}><Ico saving={a.saving} /></span>
              <div><div className="b ac-name">{a.name}</div><div className="m">Account ending {a.short}</div></div>
            </div>
            <div className="m ac-lab">Available balance</div>
            <div className="ac-bal">{a.balance}</div>
            <div className="ac-stats">
              <div><div className="m">Money in, 30 days</div><div className="cr">+{a.moneyIn}</div></div>
              <div><div className="m">Money out, 30 days</div><div className="b">{a.moneyOut}</div></div>
            </div>
            <span className="more-link">View details</span>
          </button>
        ))}
      </div>
      {open && (
        <div className="overlay" onClick={() => setOpen(null)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label={`${open.name} account details`} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className={"ac-ico" + (open.saving ? " gold" : "")}><Ico saving={open.saving} /></span>
              <button className="x" onClick={() => setOpen(null)} aria-label="Close">✕</button>
            </div>
            <div className="m" style={{ marginTop: 12 }}>{open.name} ••{open.short}</div>
            <div className="big">{open.balance}</div>
            <span className="pill">● Active</span>
            <dl className="det">
              <dt>Account holder</dt><dd>{open.holder}</dd>
              <dt>Account number</dt><dd>{open.number} <button className="copy" onClick={() => copy(open.number)}>{copied ? "Copied ✓" : "Copy"}</button></dd>
              <dt>Organization</dt><dd>ETHOS INSURANCE Cooperative Investment</dd>
              <dt>Account type</dt><dd>{open.saving ? "Savings account" : "Everyday checking account"}</dd>
              <dt>Currency</dt><dd>US Dollar (USD)</dd>
              <dt>Opened</dt><dd>{open.opened}</dd>
              <dt>Available balance</dt><dd>{open.balance}</dd>
              <dt>Interest rate</dt><dd>{open.apy} APY</dd>
              <dt>Money in (30 days)</dt><dd className="cr">+{open.moneyIn}</dd>
              <dt>Money out (30 days)</dt><dd className="b">-{open.moneyOut}</dd>
              <dt>Transactions</dt><dd>{open.count}</dd>
              <dt>Last activity</dt><dd>{open.last}</dd>
            </dl>
            <div className="btnrow">
              <a className="linkbtn primary" href="/transfer">Send money</a>
              <a className="linkbtn ghost" href={`/api/statements?accountId=${encodeURIComponent(open.id)}`}>Download statement</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
