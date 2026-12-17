"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "@/app/dashboard/LogoutButton";
import Logo from "./Logo";
import ChatLauncher from "./ChatLauncher";

const links = [["/dashboard", "Accounts"], ["/transfer", "Transfer"], ["/bills", "Bill Pay"], ["/cards", "Cards"], ["/statements", "Statements"]];

export default function Nav() {
  const path = usePathname();
  return (
    <>
    <header>
      <Link href="/dashboard" aria-label="ETHOS INSURANCE Cooperative Investment home"><Logo size={44} wide /></Link>
      <nav>
        {links.map(([href, label]) => <Link key={href} href={href} className={path === href ? "active" : ""}>{label}</Link>)}
        <LogoutButton />
      </nav>
    </header>
    <ChatLauncher />
    </>
  );
}
