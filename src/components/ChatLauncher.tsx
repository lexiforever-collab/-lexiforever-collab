"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

/** Floating "Chat with us" button. Live chat is not connected yet, so it shows an unavailable notice. */
export default function ChatLauncher() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open]);
  return (
    <>
      {open && (
        <div className="chatpop" role="dialog" aria-label="Customer care chat">
          <div className="chatpop-h">
            <div><b>EICI Support</b><div className="chatpop-s"><i /> Currently unavailable</div></div>
            <button className="x" onClick={() => setOpen(false)} aria-label="Close chat">✕</button>
          </div>
          <div className="chatpop-b">
            <p>Live chat is unavailable right now. Please try again later.</p>
            <p>For other ways to reach us, visit our <Link href="/info/contact">Contact page</Link>.</p>
          </div>
        </div>
      )}
      <button className="chatbtn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="dialog" aria-label="Chat with us">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" /></svg>
        <span className="chatlbl">Chat with us</span>
      </button>
    </>
  );
}
