"use client";
import { useState } from "react";
import TxDrawer from "./TxDrawer";
import type { Row } from "@/lib/rows";
export type { Row };

export default function TransactionTable({ rows }: { rows: Row[] }) {
  const [sel, setSel] = useState<Row | null>(null);
  return (
    <>
      <div className="card flush">
        <div className="r rtx th"><span>Date</span><span>Description</span><span className="hm">Category</span><span className="n">Amount</span><span className="n hm">Balance</span></div>
        {rows.length === 0 && <p className="muted" style={{ padding: "20px 22px", margin: 0 }}>No transactions match your filters.</p>}
        {rows.map((r) => (
          <div key={r.id} role="button" tabIndex={0} className="r rtx row" aria-label={`${r.desc}, ${r.credit ? "money in" : "money out"} ${r.amount}. Open details`}
            onClick={() => setSel(r)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSel(r); } }}>
            <span className="b">{r.date}</span>
            <span><span className="b dsc">{r.desc}</span><span className="m dsc">{r.sub}</span></span>
            <span className="hm"><span className="k">{r.category}</span></span>
            <span className={"n " + (r.credit ? "cr" : "b")}>{r.credit ? "+" : "-"}{r.amount}</span>
            <span className="n b hm">{r.balance}</span>
          </div>
        ))}
      </div>
      {sel && <TxDrawer key={sel.id} row={sel} onClose={() => setSel(null)} />}
    </>
  );
}
