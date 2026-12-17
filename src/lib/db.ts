import { createClient, type Client, type Transaction, type ResultSet, type InValue } from "@libsql/client";
import { genCard } from "./cards";
import { ensureDemo } from "./seed";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS User(id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, passwordHash TEXT NOT NULL, createdAt TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS Account(id TEXT PRIMARY KEY, userId TEXT NOT NULL, type TEXT NOT NULL, number TEXT UNIQUE NOT NULL, balanceCents INTEGER NOT NULL DEFAULT 0, createdAt TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS Txn(id TEXT PRIMARY KEY, accountId TEXT NOT NULL, kind TEXT NOT NULL, amountCents INTEGER NOT NULL, description TEXT NOT NULL, balanceAfterCents INTEGER NOT NULL, createdAt TEXT NOT NULL DEFAULT (datetime('now')), category TEXT, counterparty TEXT, note TEXT);
CREATE TABLE IF NOT EXISTS Payee(id TEXT PRIMARY KEY, userId TEXT NOT NULL, name TEXT NOT NULL, reference TEXT NOT NULL, createdAt TEXT NOT NULL DEFAULT (datetime('now')), category TEXT);
CREATE TABLE IF NOT EXISTS Payment(id TEXT PRIMARY KEY, payeeId TEXT NOT NULL, accountId TEXT NOT NULL, amountCents INTEGER NOT NULL, createdAt TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS Card(id TEXT PRIMARY KEY, accountId TEXT NOT NULL, last4 TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'ACTIVE', number TEXT, expiry TEXT);
`;

type Ex = Client | Transaction;
const g = globalThis as unknown as { __db?: Client; __ready?: Promise<unknown> };
const clean = (v?: string) => v?.trim().replace(/^["']|["']$/g, ""); // tolerate stray spaces, newlines and quotes in pasted values
export const client: Client =
  g.__db ?? createClient({ url: clean(process.env.DATABASE_URL) || "file:./dev.db", authToken: clean(process.env.DATABASE_AUTH_TOKEN) || undefined });
g.__db = client;

/** Creates tables, upgrades older databases in place, and backfills card numbers. */
async function migrate() {
  await client.batch(SCHEMA.split(";").map((q) => q.trim()).filter(Boolean), "write");
  const addCol = async (table: string, col: string, def: string) => {
    const cols = (await client.execute(`PRAGMA table_info(${table})`)).rows.map((r) => String(r.name));
    if (!cols.includes(col)) await client.execute(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
  };
  await addCol("Txn", "category", "TEXT");
  await addCol("Txn", "counterparty", "TEXT");
  await addCol("Txn", "note", "TEXT");
  await addCol("Payee", "category", "TEXT");
  await addCol("Card", "number", "TEXT");
  await addCol("Card", "expiry", "TEXT");
  const old = (await client.execute("SELECT id FROM Card WHERE number IS NULL")).rows;
  for (const r of old) {
    const c = genCard();
    await client.execute({ sql: "UPDATE Card SET number=?, expiry=?, last4=? WHERE id=?", args: [c.number, c.expiry, c.number.slice(-4), String(r.id)] });
  }
  await ensureDemo(client); // makes sure the demo customer exists on a brand-new database (e.g. after deploying)
}
export const init = () => (g.__ready ??= migrate());

export async function exec(sql: string, args: InValue[] = [], ex: Ex = client): Promise<ResultSet> {
  await init();
  return ex.execute({ sql, args });
}
export async function all<T = any>(sql: string, args: InValue[] = [], ex: Ex = client): Promise<T[]> {
  return (await exec(sql, args, ex)).rows as unknown as T[];
}
export async function one<T = any>(sql: string, args: InValue[] = [], ex: Ex = client): Promise<T | undefined> {
  return (await all<T>(sql, args, ex))[0];
}
export async function tx<T>(fn: (t: Transaction) => Promise<T>): Promise<T> {
  await init();
  const t = await client.transaction("write");
  try {
    const r = await fn(t);
    await t.commit();
    return r;
  } catch (e) {
    await t.rollback();
    throw e;
  } finally {
    t.close();
  }
}
