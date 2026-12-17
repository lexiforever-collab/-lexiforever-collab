"use client";
import { useEffect, useState } from "react";

export type Item = {
  id: string; desc: string; credit: boolean; amount: string; date: string; dateTime: string; account: string; short: string;
  category: string; icon: string; counterparty: string | null; note: string | null; balance: string; ref: string;
};

export default function ActivityList({ items }: { items: Item[] }) {
  const [shown, setShown] = useState(12);
  const [open, setOpen] = useState<Item | null>(null);

  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open]);

  return (
    <>
      {items.slice(0, shown).map((t) => (
        <button className="tx" key={t.id} onClick={() => setOpen(t)}>
          <div className={"av " + (t.credit ? "in" : "out")}>{t.icon}</div>
          <div className="d">
            <b>{t.desc}</b>
            <span className="muted">{t.date}<span className="chip">{t.short}</span></span>
          </div>
          <div className={t.credit ? "credit" : "debit"}>{t.credit ? "+" : "-"}{t.amount}</div>
        </button>
      ))}
      {shown < items.length && (
        <button className="more" onClick={() => setShown((s) => s + 12)}>Show more ({items.length - shown} older)</button>
      )}
      {open && (
        <div className="overlay" onClick={() => setOpen(null)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label="Transaction details" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className={"av " + (open.credit ? "in" : "out")}>{open.icon}</span>
              <button className="x" onClick={() => setOpen(null)} aria-label="Close">✕</button>
            </div>
            <div className="muted" style={{ marginTop: 12 }}>{open.desc}</div>
            <div className={"big " + (open.credit ? "credit" : "debit")}>{open.credit ? "+" : "-"}{open.amount}</div>
            <span className="pill">● Completed</span>
            <dl className="det">
              <dt>Type</dt><dd>{open.credit ? "Credit (money in)" : "Debit (money out)"}</dd>
              <dt>Category</dt><dd>{open.category}</dd>
              <dt>Date &amp; time</dt><dd>{open.dateTime}</dd>
              <dt>Account</dt><dd>{open.account}</dd>
              {open.counterparty && (<><dt>{open.credit ? "From" : "To / Merchant"}</dt><dd>{open.counterparty}</dd></>)}
              {open.note && (<><dt>Memo</dt><dd>{open.note}</dd></>)}
              <dt>Balance after</dt><dd>{open.balance}</dd>
              <dt>Reference</dt><dd>{open.ref}</dd>
            </dl>
          </div>
        </div>
      )}
    </>
  );
}
