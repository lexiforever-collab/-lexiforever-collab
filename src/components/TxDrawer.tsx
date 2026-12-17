"use client";
import { useEffect, useState } from "react";
import { downloadReceiptJpeg } from "@/lib/receipt";
import type { Row } from "@/lib/rows";

/** Transaction details: slides in from the left only when a transaction is opened. */
export default function TxDrawer({ row, onClose }: { row: Row; onClose: () => void }) {
  const [closing, setClosing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const close = () => { if (!closing) { setClosing(true); setTimeout(onClose, 220); } };

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [closing]);

  async function download() {
    setBusy(true); setErr("");
    try { await downloadReceiptJpeg(row); } catch { setErr("Couldn't create the receipt image. Please try again."); }
    setBusy(false);
  }

  return (
    <>
      <div className={"txback" + (closing ? " out" : "")} onClick={close} />
      <aside className={"drawer" + (closing ? " out" : "")} role="dialog" aria-modal="true" aria-label="Transaction details">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="tx-ico" aria-hidden="true">{row.icon}</span>
          <button className="ghost small" onClick={close} aria-label="Close details" autoFocus>Close</button>
        </div>
        <div className="m" style={{ marginTop: 14, fontSize: 13.5 }}>{row.desc}</div>
        <div className={"big " + (row.credit ? "cr" : "")}>{row.credit ? "+" : "-"}{row.amount}</div>
        <span className="pill">Completed</span>
        <dl className="det">
          <dt>Date and time</dt><dd>{row.dateTime}</dd>
          <dt>Account</dt><dd>{row.account}</dd>
          <dt>Category</dt><dd>{row.category}</dd>
          {row.counterparty && (<><dt>{row.credit ? "From" : "To / merchant"}</dt><dd>{row.counterparty}</dd></>)}
          {row.note && (<><dt>Memo</dt><dd>{row.note}</dd></>)}
          <dt>Balance after</dt><dd>{row.balance}</dd>
          <dt>Reference</dt><dd>{row.ref}</dd>
        </dl>
        <div className="btnrow"><button className="ghost" onClick={download} disabled={busy}>{busy ? "Preparing..." : "Download receipt (JPEG)"}</button></div>
        {err && <div className="err" style={{ marginTop: 10 }}>{err}</div>}
      </aside>
    </>
  );
}
