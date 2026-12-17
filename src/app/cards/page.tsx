import { redirect } from "next/navigation";
import Nav from "@/components/Nav";
import { all, one } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { acctName } from "@/lib/money";
import CardPanel from "./CardPanel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cards" };

export default async function Cards() {
  const userId = await getUserId(); if (!userId) redirect("/login");
  const user = await one("SELECT name FROM User WHERE id=?", [userId]);
  const cards = await all("SELECT c.id, c.status, a.number, a.type FROM Card c JOIN Account a ON a.id=c.accountId WHERE a.userId=?", [userId]);
  return (<><Nav /><main><h2>Cards</h2>
    {cards.length === 0 && <p className="muted">No cards on file.</p>}
    {cards.map((c) => (
      <CardPanel key={String(c.id)} id={String(c.id)} status={String(c.status)} holder={String(user?.name ?? "").toUpperCase()}
        account={`${acctName(String(c.type))} ••${String(c.number).slice(-4)}`} />
    ))}
  </main></>);
}
