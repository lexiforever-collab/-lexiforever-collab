import Link from "next/link";
import Logo from "./Logo";

const COLS: [string, [string, string][]][] = [
  ["Member services", [["Accounts", "/dashboard"], ["Transfer", "/transfer"], ["Bill Pay", "/bills"], ["Cards", "/cards"], ["Statements", "/statements"], ["Transaction History", "/transactions"]]],
  ["Support", [["Help Center", "/info/help"], ["Contact Us", "/info/contact"], ["Security Center", "/info/security"], ["Accessibility", "/info/accessibility"]]],
  ["Company", [["About ETHOS INSURANCE Cooperative Investment", "/info/about"], ["Privacy Policy", "/info/privacy"], ["Terms of Use", "/info/terms"], ["Cookie Notice", "/info/cookies"]]],
];

export default function Footer() {
  return (
    <footer className="foot">
      <div className="foot-in">
        <div className="foot-top">
          <div className="foot-brand"><Logo size={34} /><p>Mutual protection and disciplined investment, owned by its members.</p></div>
          {COLS.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h4>{title}</h4>
              {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
            </nav>
          ))}
        </div>
        <p className="foot-note"><b></b> </p>
        <div className="foot-bot">
          <span>© {new Date().getFullYear()} ETHOS INSURANCE Cooperative Investment.</span>
          <span className="foot-legal"><Link href="/info/privacy">Privacy</Link><Link href="/info/terms">Terms</Link><Link href="/info/cookies">Cookies</Link><Link href="/info/accessibility">Accessibility</Link></span>
        </div>
      </div>
    </footer>
  );
}
