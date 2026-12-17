"use client";
import { useCallback, useEffect, useState } from "react";
import { NoticeBody, TaxNoticeOverlay } from "@/components/TaxNoticeBody";

const FLAG = "eci-login-notice";

export default function TaxNotice() {
  const [inline, setInline] = useState(true);
  const [modal, setModal] = useState(false);

  // Show the full-screen notice once, straight after a successful sign-in.
  useEffect(() => {
    try { if (sessionStorage.getItem(FLAG) === "1") setModal(true); } catch {}
  }, []);

  const closeModal = useCallback(() => { try { sessionStorage.removeItem(FLAG); } catch {} setModal(false); }, []);

  return (
    <>
      {modal && <TaxNoticeOverlay prefix="tn-modal" onClose={closeModal} />}
      {inline && (
        <section className="tax-notice inline" role="alert" aria-labelledby="tn-inline-title">
          <NoticeBody prefix="tn-inline" onClose={() => setInline(false)} />
        </section>
      )}
    </>
  );
}
