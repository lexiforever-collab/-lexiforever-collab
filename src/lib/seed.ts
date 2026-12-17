import bcrypt from "bcryptjs";
import { randomUUID as uid } from "crypto";
import type { Client, InStatement, InValue } from "@libsql/client";
import { genCard } from "./cards";
import { buildLedger, OPEN_DATE, END_DATE, type T } from "./history";

// Sample identities for the EICI demonstration portal. These are fictional example.com logins.
export const DEMO_EMAIL = "marcusdnt@eici.com";
export const THOMAS_EMAIL = "thomaskorenek@eici.com";
type Person = {
  email: string; name: string; password: string; chk: number; sav: number; opened: string; first: string; last: string;
  single?: { date: string; cents: number; desc: string; cat: string; cp: string }; // one lone history entry instead of the full ledger
  cardStatus?: string;
};
const DEMO_USERS: Person[] = [
  { email: DEMO_EMAIL, name: "Marcus Donato", password: process.env.MARCUS_PASSWORD ?? "change-me", chk: 70842000, sav: 172958000, opened: OPEN_DATE, first: OPEN_DATE, last: END_DATE },
  {
    // Korenek: $885,200.00 checking + $1,200,000.00 savings, opened 17 March 2018, a single August 2026 entry, card frozen by a compliance hold.
    email: THOMAS_EMAIL, name: "Thomas Korenek", password: process.env.THOMAS_PASSWORD ?? "change-me", chk: 88520000, sav: 120000000, opened: "2018-03-17",
    first: "2026-08-12", last: "2026-08-12", cardStatus: "RESTRICTED",
    single: { date: "2026-08-12", cents: 500000, desc: "Auto-increment deposit", cat: "Deposit", cp: "EICI automated deposit" },
  },
];
// Earlier sample logins that are retired and removed when the database is reseeded.
const LEGACY_EMAILS = ["demo@priole.bank", "ryanbudd231@priole.bank", "marcusdnt@example.com", "thomaskorenek@example.com"];
const CHK_NO = "5071264827", SAV_NO = "5071266021";

const PAYEES: [string, string, string][] = [
  ["Oakwood Apartments", "Rent", "UNIT-12B"], ["City Power & Light", "Utilities", "88231"], ["FiberLink Broadband", "Internet", "FL-440192"],
  ["Pulse Mobile", "Phone", "PM-77120"], ["Shield Auto Insurance", "Insurance", "POL-559021"],
];

/** Time of day for the n-th entry on a given day, so same-day entries stay in order. */
const stamp = (date: string, n: number) => `${date} ${String(8 + Math.min(n, 12)).padStart(2, "0")}:${String((5 + n * 11) % 60).padStart(2, "0")}:00`;

/** Statements that remove one sample identity and everything that belongs to it. */
function wipe(q: (sql: string, args?: InValue[]) => void, email: string) {
  const U = "(SELECT id FROM User WHERE email=?)";
  const A = `(SELECT id FROM Account WHERE userId IN ${U})`;
  q(`DELETE FROM Txn WHERE accountId IN ${A}`, [email]);
  q(`DELETE FROM Card WHERE accountId IN ${A}`, [email]);
  q(`DELETE FROM Payment WHERE payeeId IN (SELECT id FROM Payee WHERE userId IN ${U})`, [email]);
  q(`DELETE FROM Payee WHERE userId IN ${U}`, [email]);
  q(`DELETE FROM Account WHERE userId IN ${U}`, [email]);
  q("DELETE FROM User WHERE email=?", [email]);
}

/**
 * Creates the two fictional EICI demo identities as one atomic batch.
 * Marcus receives the full sample ledger (opened 23 July 2016, history through 27 November 2025);
 * Thomas has his own balances, opening date, a single history entry and a restricted debit card.
 */
export async function seedDemo(client: Client, opts: { reset: boolean }) {
  const S: InStatement[] = [];
  const q = (sql: string, args: InValue[] = []) => { S.push({ sql, args }); };
  const ledger = buildLedger(70842000, 172958000); // the shared full ledger (Marcus)

  for (const email of LEGACY_EMAILS) if (opts.reset) wipe(q, email);

  for (const [personIndex, person] of DEMO_USERS.entries()) {
    if (opts.reset) wipe(q, person.email);
    else {
      const existing = await client.execute({ sql: "SELECT id FROM User WHERE email=?", args: [person.email] });
      if (existing.rows.length) continue;
    }

    const hash = await bcrypt.hash(person.password, 10);
    const OPENED_AT = `${person.opened} 10:05:00`;
    const u = uid(), ck = uid(), sv = uid();
    const checkingNumber = personIndex === 0 ? CHK_NO : "6071264827";
    const savingsNumber = personIndex === 0 ? SAV_NO : "6071266021";
    q("INSERT INTO User(id,email,name,passwordHash,createdAt) VALUES(?,?,?,?,?)", [u, person.email, person.name, hash, OPENED_AT]);
    q("INSERT INTO Account(id,userId,type,number,balanceCents,createdAt) VALUES(?,?,?,?,?,?)", [ck, u, "CHECKING", checkingNumber, person.chk, OPENED_AT]);
    q("INSERT INTO Account(id,userId,type,number,balanceCents,createdAt) VALUES(?,?,?,?,?,?)", [sv, u, "SAVINGS", savingsNumber, person.sav, OPENED_AT]);
    const payees: Record<string, { id: string; ref: string }> = {};
    for (const [name, cat, ref] of PAYEES) {
      const id = uid(); payees[name] = { id, ref };
      q("INSERT INTO Payee(id,userId,name,reference,category,createdAt) VALUES(?,?,?,?,?,?)", [id, u, name, ref, cat, OPENED_AT]);
    }

    const load = (accountId: string, target: number, opening: number, list: T[]) => {
      // oldest first; within a day, credits before debits so a balance never dips below zero
      const sorted = list.map((t, i) => ({ ...t, i })).sort((x, y) => x.date.localeCompare(y.date) || (x.k === y.k ? x.i - y.i : x.k === "C" ? -1 : 1));
      const ins = (kind: string, amt: number, desc: string, after: number, when: string, cat: string, cp: string | null) =>
        q("INSERT INTO Txn(id,accountId,kind,amountCents,description,balanceAfterCents,createdAt,category,counterparty) VALUES(?,?,?,?,?,?,?,?,?)",
          [uid(), accountId, kind, amt, desc, after, when, cat, cp]);
      let bal = opening;
      ins("CREDIT", bal, "Opening deposit", bal, OPENED_AT, "Deposit", "EICI demo account opening");
      let cur = "", n = 0;
      for (const t of sorted) {
        if (t.date !== cur) { cur = t.date; n = 0; } else n++;
        bal += t.k === "C" ? t.c : -t.c;
        if (bal < 0) throw new Error(`Seed history went negative on ${t.date}`);
        const when = stamp(t.date, n);
        const p = t.bill ? payees[t.bill] : null;
        ins(t.k === "C" ? "CREDIT" : "DEBIT", t.c, p ? `Bill pay: ${t.bill}` : t.desc, bal, when, t.cat, p ? `${t.bill} (${p.ref})` : t.cp ?? null);
        if (p) q("INSERT INTO Payment(id,payeeId,accountId,amountCents,createdAt) VALUES(?,?,?,?,?)", [uid(), p.id, accountId, t.c, when]);
      }
      if (bal !== target) throw new Error("Final balance mismatch");
    };
    if (person.single) {
      // one lone entry; the balance shown after it is the account's current balance
      const s = person.single;
      q("INSERT INTO Txn(id,accountId,kind,amountCents,description,balanceAfterCents,createdAt,category,counterparty) VALUES(?,?,?,?,?,?,?,?,?)",
        [uid(), ck, "CREDIT", s.cents, s.desc, person.chk, stamp(s.date, 0), s.cat, s.cp]);
    } else {
      load(ck, person.chk, ledger.openChk, ledger.chk);
      load(sv, person.sav, ledger.openSav, ledger.sav);
    }
    const c = genCard();
    q("INSERT INTO Card(id,accountId,last4,number,expiry,status) VALUES(?,?,?,?,?,?)", [uid(), ck, c.number.slice(-4), c.number, c.expiry, person.cardStatus ?? "ACTIVE"]);
  }
  if (S.length) await client.batch(S, "write");
}

/** Ensure both demo users exist with the current ledger; rebuild the sample data once if it is out of date. */
export async function ensureDemo(client: Client) {
  if (process.env.SEED_DEMO === "false") return;
  try {
    let reset = false;
    for (const email of LEGACY_EMAILS) {
      const old = await client.execute({ sql: "SELECT id FROM User WHERE email=?", args: [email] });
      if (old.rows.length) reset = true;
    }
    for (const person of DEMO_USERS) {
      const user = await client.execute({ sql: "SELECT id, name, createdAt FROM User WHERE email=?", args: [person.email] });
      if (!user.rows.length) continue;
      if (String(user.rows[0].name) !== person.name || String(user.rows[0].createdAt).slice(0, 10) !== person.opened) reset = true;
      const accounts = await client.execute({
        sql: "SELECT type,balanceCents FROM Account WHERE userId=?",
        args: [String(user.rows[0].id)],
      });
      const values = new Map(accounts.rows.map((r) => [String(r.type), Number(r.balanceCents)]));
      if (values.get("CHECKING") !== person.chk || values.get("SAVINGS") !== person.sav) reset = true;
      const span = await client.execute({
        sql: "SELECT MIN(t.createdAt) AS first, MAX(t.createdAt) AS last FROM Txn t JOIN Account a ON a.id=t.accountId WHERE a.userId=?",
        args: [String(user.rows[0].id)],
      });
      if (String(span.rows[0]?.first ?? "").slice(0, 10) !== person.first || String(span.rows[0]?.last ?? "").slice(0, 10) !== person.last) reset = true;
      if (person.cardStatus) {
        const card = await client.execute({ sql: "SELECT c.status FROM Card c JOIN Account a ON a.id=c.accountId WHERE a.userId=?", args: [String(user.rows[0].id)] });
        if (!card.rows.length || String(card.rows[0].status) !== person.cardStatus) reset = true;
      }
    }
    await seedDemo(client, { reset });
  } catch (e) {
    console.error("EICI demo seed skipped:", e instanceof Error ? e.message : e);
  }
}
