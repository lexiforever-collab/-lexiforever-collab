"use client";
import { useState } from "react";
import Link from "next/link";
import BrandPanel from "@/components/BrandPanel";
import PasswordField from "@/components/PasswordField";

export default function Login() {
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr("");
    const f = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(Object.fromEntries(f)),
      });
      const raw = await r.text();
      let data: { error?: string; ok?: boolean } = {};
      if (raw) {
        try { data = JSON.parse(raw); }
        catch { throw new Error(`The server returned an unreadable response (HTTP ${r.status}). Check the terminal running the development server.`); }
      }
      if (r.ok) {
        try { sessionStorage.setItem("eci-login-notice", "1"); } catch {}
        window.location.href = "/dashboard"; return;
      }
      setErr(data.error || `Sign-in failed (HTTP ${r.status}). Please try again.`);
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Unable to reach the sign-in service. Check that the development server is running.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="split">
      <BrandPanel />
      <section className="formside">
        <div className="authbox">
          <h2>Sign in to the EICI Portal</h2>
          <p className="muted" style={{ marginTop: -10, marginBottom: 20 }}>Enter your details to access your accounts.</p>
          <form onSubmit={submit}>
            <label>Email<input name="email" type="email" required autoComplete="username" /></label>
        <label>Password<PasswordField name="password" required autoComplete="current-password" /></label>
            {err && <div className="err">{err}</div>}
            <button className="primary" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
          </form>
          <p className="muted" style={{ marginTop: 18 }}>Using the EICI? <Link href="/register">Click to register</Link></p>
        </div>
      </section>
    </div>
  );
}
