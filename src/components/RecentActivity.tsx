"use client";
import { useState } from "react";
import TxDrawer from "./TxDrawer";
import type { Row } from "@/lib/rows";

/** Dashboard activity rows: highlight and lift under the pointer, and open the same details drawer when chosen. */
export default function RecentActivity({ rows }: { rows: Row[] }) {
  const [sel, setSel] = useState<Row | null>(null);
  return (
    <>
      {rows.length === 0 && <p className="muted" style={{ padding: "0 22px 18px", margin: 0 }}>No transactions yet.</p>}
      {rows.map((r) => (
        <div key={r.id} role="button" tabIndex={0} className="r r5 row" aria-label={`${r.desc}, ${r.credit ? "money in" : "money out"} ${r.amount}. Open details`}
          onClick={() => setSel(r)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSel(r); } }}>
          <span className="b">{r.date}</span>
          <span className="b dsc">{r.desc}</span>
          <span className="m hm">{r.short}</span>
          <span className="hm"><span className="k">{r.category}</span></span>
          <span className={"n " + (r.credit ? "cr" : "b")}>{r.credit ? "+" : "-"}{r.amount}</span>
        </div>
      ))}
      {sel && <TxDrawer key={sel.id} row={sel} onClose={() => setSel(null)} />}
    </>
  );
}
