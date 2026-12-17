import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Logo from "@/components/Logo";
import { getUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Mutual protection. Disciplined investment.",
  description: "ETHOS INSURANCE Cooperative Investment unites mutual insurance and long-horizon investing under member ownership.",
};

const PILLARS: [string, string][] = [
  ["Mutual ownership", "Members are not customers of an institution; they are its owners. Surpluses are stewarded for the collective rather than extracted for outside shareholders."],
  ["Protective foundations", "Insurance is the cooperative's original purpose: pooling risk so that no single member bears a misfortune alone. It remains the bedrock beneath every other service."],
  ["Disciplined investment", "Pooled reserves are invested with a long horizon, diversification and a deliberate aversion to speculation, preserving purchasing power across economic cycles."],
  ["Transparent banking", "Balances, movements and statements are presented plainly, so that members can reason about their finances with the same clarity the institution applies to its own."],
];

export default async function Home() {
  if (await getUserId()) redirect("/dashboard");
  return (
    <>
      <header>
        <Link href="/" aria-label="ETHOS INSURANCE Cooperative Investment home"><Logo size={44} wide /></Link>
        <nav>
          <a href="#philosophy">Philosophy</a>
          <a href="#principles">Principles</a>
          <Link href="/info/about">About</Link>
          <Link href="/login">Sign in</Link>
        </nav>
      </header>
      <main className="lp-main">
        <section className="lp-hero">
          <div className="lp-in">
            <span className="lp-eyebrow">ETHOS INSURANCE Cooperative Investment</span>
            <h1>Mutual protection. Disciplined investment. One shared ethos.</h1>
            <p className="lead">We are a member-owned financial institution that joins the oldest idea in insurance, that risk is best carried together, with the patient discipline of long-term investing. Our purpose is to safeguard what members have built and to help it endure.</p>
            <div className="lp-cta">
              <Link href="/login" className="lp-btn gold">Sign in to the member portal</Link>
              <Link href="/register" className="lp-btn">Open an account</Link>
            </div>
          </div>
        </section>

        <section className="lp-sec" id="philosophy">
          <div className="lp-in lp-two">
            <div>
              <h2>An institution defined by its character</h2>
              <p className="intro">The word <i>ethos</i> descends from the Greek for character: the settled disposition from which conduct follows. We took it as our name because a financial institution is ultimately judged less by what it promises than by how it behaves when conditions are difficult.</p>
              <blockquote className="lp-quote">A cooperative endures because its incentives are aligned with the people it serves.<small>The principle behind every decision we make</small></blockquote>
            </div>
            <ol className="lp-steps">
              <li><span><b>Pool the risk</b>Members contribute to a common reserve, converting individual uncertainty into collective resilience.</span></li>
              <li><span><b>Invest with patience</b>Reserves are deployed across diversified, long-dated assets, guided by prudence rather than momentum.</span></li>
              <li><span><b>Return the value</b>Returns strengthen the reserve and benefit members, rather than flowing to outside owners.</span></li>
              <li><span><b>Report with candour</b>Every balance and transaction is made legible, because trust is sustained by transparency.</span></li>
            </ol>
          </div>
        </section>

        <section className="lp-sec alt" id="principles">
          <div className="lp-in">
            <h2>Four principles that govern our conduct</h2>
            <p className="intro">Our services are many, but our reasoning is consistent. Each product, policy and screen in the member portal is measured against these principles.</p>
            <div className="lp-grid">
              {PILLARS.map(([t, d]) => <article key={t} className="lp-card"><h3>{t}</h3><p>{d}</p></article>)}
            </div>
          </div>
        </section>

        <section className="lp-sec">
          <div className="lp-in">
            <h2>Everything a member needs, in one considered portal</h2>
            <p className="intro">Review balances, examine transaction history, manage cards, prepare transfers and bill payments, and download statements through a single, carefully designed interface.</p>
            <div className="lp-cta">
              <Link href="/login" className="lp-btn gold" style={{ color: "var(--navy)" }}>Sign in</Link>
              <Link href="/register" className="lp-btn" style={{ color: "var(--text)", borderColor: "var(--bd)", background: "var(--card)" }}>Become a member</Link>
            </div>
          </div>
        </section>
        <p className="lp-demo">.</p>
      </main>
    </>
  );
}
