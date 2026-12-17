"use client";
import { useState } from "react";
import Link from "next/link";
import BrandPanel from "@/components/BrandPanel";
import PasswordField from "@/components/PasswordField";

export default function Register() {
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr("");
    const f = new FormData(e.currentTarget);
    const r = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(f)) });
    if (r.ok) { window.location.href = "/dashboard"; return; }
    setErr((await r.json()).error); setBusy(false);
  }
  return (
    <div className="split">
      <BrandPanel />
      <section className="formside">
        <div className="authbox">
          <h2>Open an account</h2>
          <p className="muted" style={{ marginTop: -10, marginBottom: 20 }}>Checking, savings and a debit card in minutes.</p>
          <form onSubmit={submit}>
            <label>Full name<input name="name" required autoComplete="name" /></label>
        <label>Email<input name="email" type="email" required autoComplete="email" /></label>
        <label>Password (10+ characters)<PasswordField name="password" minLength={10} required autoComplete="new-password" /></label>
            {err && <div className="err">{err}</div>}
            <button className="primary" disabled={busy}>{busy ? "Creating..." : "Create account"}</button>
          </form>
          <p className="muted" style={{ marginTop: 18 }}>Already a customer? <Link href="/login">Sign in</Link></p>
        </div>
      </section>
    </div>
  );
}
