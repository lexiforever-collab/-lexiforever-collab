"use client";
import { useEffect, useRef } from "react";

/** The demonstration tax-lien notice text, shared by the dashboard and the card restriction pop-up. */
export function NoticeBody({ prefix, onClose }: { prefix: string; onClose: () => void }) {
  return (
    <>
      <button type="button" className="tn-close" aria-label="Close notice" title="Close" onClick={onClose}>&times;</button>
      <span className="demo-tax-badge">IMPORTANT ACCOUNT NOTICE</span>
      <h3 id={`${prefix}-title`}></h3>
      <h4>TAX LIEN HOLD PLACED ON YOUR ACCOUNT</h4>
      <p>A tax lien hold has been placed on your account following receipt of a government tax enforcement notice.</p>
      <dl>
        <div><dt>Account Status</dt><dd>Restricted</dd></div>
        <div><dt>Restriction Type</dt><dd>Tax Lien Hold</dd></div>
        <div><dt>Issuing Authority</dt><dd>Internal Revenue Service</dd></div>
        <div><dt>Resolution Status</dt><dd>Payment Required</dd></div>
        <div><dt>Sample Liability Shown</dt><dd>USD $17,540.00</dd></div>
      </dl>
      <p><strong>Payment Notice:</strong> The outstanding tax liability must be settled with the relevant tax authority. The account restriction remains in effect pending confirmation of payment and receipt of an official release authorization.</p>
      <p>Please contact the appropriate tax authority for payment instructions and resolution of this matter.</p>
      <p className="tn-demo"></p>
      <p className="tn-sign">Compliance Department</p>
    </>
  );
}

/** Full-screen version of the notice: Esc, the close button or a tap on the backdrop dismisses it. */
export function TaxNoticeOverlay({ prefix, onClose }: { prefix: string; onClose: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    wrap.current?.querySelector<HTMLButtonElement>(".tn-close")?.focus();
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [onClose]);
  return (
    <div className="tax-overlay" ref={wrap} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="tax-notice" role="alertdialog" aria-modal="true" aria-labelledby={`${prefix}-title`}>
        <NoticeBody prefix={prefix} onClose={onClose} />
      </section>
    </div>
  );
}
