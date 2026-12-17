import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Logo from "@/components/Logo";

// Change this one line to your real support address.
const CONTACT_EMAIL = "support@eici.com";

const PAGES: Record<string, { title: string; body: string[] }> = {
  about: { title: "About ETHOS INSURANCE Cooperative Investment", body: [
    "ETHOS INSURANCE Cooperative Investment is a member-owned institution that joins mutual insurance with long-horizon, diversified investing. Its guiding conviction is that risk is borne best collectively, and that capital is best preserved through patience rather than speculation.",
    "The name reflects the Greek ethos, meaning character: the settled disposition from which an institution's conduct follows. We hold ourselves to prudent stewardship, aligned incentives and plain, candid reporting.",
    "" ] },
  help: { title: "Help Center", body: [
     "Accounts: Select an account on your dashboard to view its number, balances and recent money in and out, or to download a statement.",
      "Transfers: You can explore the transfer forms.",
      "Bill payments: You can explore the bill payment forms.",
      "Cards: Show or hide your card details, and freeze or unfreeze your card at any time.",
      `Still need help? Visit the Contact page or email ${CONTACT_EMAIL}.` ] },
  contact: { title: "Contact Us", body: [
    `Email: ${CONTACT_EMAIL}`,
    "If you think your account has been accessed without your permission, change your password and contact us straight away.",
    "For your security, never send your password, PIN or full card number in an email or message." ] },
  security: { title: "Security Center", body: [
    ".",
    "Protecting your account is a shared responsibility. A few careful habits go a long way.",
      "Use a long, unique password that you do not use anywhere else, and sign out when you finish on a shared or public device.",
      "If you misplace your card, freeze it from the Cards page. If you see a transaction you do not recognise, contact us.",
      "Be cautious of unexpected messages that ask for your sign-in or card details. Do not share them, even if the sender claims to be from ETHOS.",
    "." ] },
  accessibility: { title: "Accessibility", body: [
    "We want everyone to be able to use ETHOS INSURANCE Cooperative Investment.",
    `If you find something hard to use, please tell us at ${CONTACT_EMAIL} and we will work on it.` ] },
  privacy: { title: "Privacy Policy", body: [
    "What we collect: your name, email address, a securely scrambled (hashed) version of your password, and the account activity you create, such as transfers and bill payments.",
    "How we use it: only to run your accounts and show you your own information. We do not sell your information or use it for advertising.",] },
  terms: { title: "Terms of Use", body: [
   "Keep your sign-in details private. You are responsible for activity under your account.",] },
  cookies: { title: "Cookie Notice", body: [
    "We use one essential cookie to keep you signed in. It is created when you sign in, lasts up to two hours, and is deleted when you sign out.",
    "We do not use advertising or tracking cookies." ] },
};

export function generateStaticParams() { return Object.keys(PAGES).map((slug) => ({ slug })); }
export function generateMetadata({ params }: { params: { slug: string } }): Metadata { return { title: PAGES[params.slug]?.title ?? "Not found" }; }

export default function Info({ params }: { params: { slug: string } }) {
  const p = PAGES[params.slug];
  if (!p) notFound();
  return (
    <>
      <header className="hdr-slim">
        <Link href="/" aria-label="ETHOS INSURANCE Cooperative Investment home"><Logo size={44} wide /></Link>
        <div><Link href="/login" style={{ color: "#fff", fontSize: 14 }}>Sign in</Link></div>
      </header>
      <main>
        <h2>{p.title}</h2>
        <div className="card" style={{ lineHeight: 1.7 }}>
          {p.body.map((t, i) => <p key={i} style={{ margin: i ? "14px 0 0" : 0 }}>{t}</p>)}
        </div>
      </main>
    </>
  );
}
