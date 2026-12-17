import { redirect } from "next/navigation";
import Nav from "@/components/Nav";
import { all } from "@/lib/db";
import { getUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Statements" };
export default async function Statements() {
  const userId = await getUserId(); if (!userId) redirect("/login");
  const accounts = await all("SELECT * FROM Account WHERE userId=? ORDER BY createdAt, rowid", [userId]);
  return (<><Nav /><main><h2>Statements</h2>
    {accounts.map((a) => <div className="card" key={String(a.id)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span>{String(a.type)} ••{String(a.number).slice(-4)}</span>
      <a href={`/api/statements?accountId=${String(a.id)}`}>Download CSV</a></div>)}
  </main></>);
}
