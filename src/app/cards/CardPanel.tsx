"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogoMark } from "@/components/Logo";
import { TaxNoticeOverlay } from "@/components/TaxNoticeBody";

type Rev = { number: string; expiry: string; cvv: string };

function Mastercard() {
  return (
    <svg width="46" height="29" viewBox="0 0 48 30" role="img" aria-label="Mastercard">
      <circle cx="17" cy="15" r="14" fill="#EB001B" />
      <circle cx="31" cy="15" r="14" fill="#F79E1B" />
      <path d="M24 2.88A14 14 0 0 0 24 27.12A14 14 0 0 0 24 2.88Z" fill="#FF5F00" />
    </svg>
  );
}

export default function CardPanel({ id, status: initial, holder, account }: { id: string; status: string; holder: string; account: string }) {
  const router = useRouter();
  const [status, setStatus] = useState(initial);
  const [rev, setRev] = useState<Rev | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState(false);
  const frozen = status !== "ACTIVE";

  async function toggleShow() {
    if (rev) { setRev(null); return; }
    setBusy(true); setErr("");
    const r = await fetch(`/api/cards/reveal?cardId=${encodeURIComponent(id)}`, { cache: "no-store" });
    setBusy(false);
    if (!r.ok) { setErr("Couldn't load card details. Please try again."); return; }
    setRev(await r.json());
  }
  async function toggleFreeze() {
    setErr("");
    const r = await fetch("/api/cards", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cardId: id }) });
    if (r.ok) { setStatus(frozen ? "ACTIVE" : "FROZEN"); router.refresh(); }
    else if (r.status === 423) setNotice(true);
    else setErr("Couldn't update the card. Please try again.");
  }

  return (
    <div className="card cardrow">
      <div className={"dcard" + (frozen ? " off" : "")}>
        <div className="dc-top">
          <span className="brandlogo">
            <LogoMark size={26} />
            <span className="wm" aria-label="ETHOS INSURANCE Cooperative Investment"><b style={{ fontSize: 12.5, letterSpacing: ".06em", whiteSpace: "nowrap" }}>ETHOS INSURANCE</b><i style={{ fontSize: 7.2, letterSpacing: ".15em", whiteSpace: "nowrap" }}>COOPERATIVE INVESTMENT</i></span>
          </span>
          <span className="dc-type">DEBIT</span>
        </div>
        <div className="dc-chip" aria-hidden="true" />
        <div className="dc-num">{rev ? rev.number : "•••• •••• •••• ••••"}</div>
        <div className="dc-bot">
          <div>
            <div className="dc-name">{holder}</div>
            <div className="dc-meta">
              <span>VALID THRU <b>{rev ? rev.expiry : "••/••"}</b></span>
              <span>CVV <b>{rev ? rev.cvv : "•••"}</b></span>
            </div>
          </div>
          <Mastercard />
        </div>
        {frozen && <div className="frozen-badge">❄️ FROZEN</div>}
      </div>
      <div>
        <div className="muted">Linked to</div>
        <div style={{ fontWeight: 700, fontSize: 17, margin: "2px 0 8px" }}>{account}</div>
        <span className={"pill" + (frozen ? " warn" : "")}>● {frozen ? "Frozen" : "Active"}</span>
        <div className="btnrow">
          <button className="ghost" onClick={toggleShow} disabled={busy}>{rev ? "🙈 Hide card details" : "👁️ Show card details"}</button>
          <button className="primary" onClick={toggleFreeze}>{frozen ? "Unfreeze card" : "Freeze card"}</button>
        </div>
        {err && <div className="err" style={{ marginTop: 12 }}>{err}</div>}
      </div>
      {notice && <TaxNoticeOverlay prefix="tn-card" onClose={() => setNotice(false)} />}
    </div>
  );
}
