import { fmt, fmtDate, fmtDateTime, acctName, catIcon, refOf, kindLabel } from "./money";

export type Row = {
  id: string; date: string; desc: string; sub: string; category: string; icon: string; credit: boolean; amount: string; balance: string;
  account: string; short: string; dateTime: string; counterparty: string | null; note: string | null; ref: string;
};

/** Turns a database transaction (joined with its account) into display-ready text for the lists and the details drawer. */
export function toRow(t: any, withAccount: boolean): Row {
  const credit = t.kind === "CREDIT";
  const cp = t.counterparty ? String(t.counterparty) : null;
  const base = kindLabel(t.category as string | null, credit) + (cp && cp !== String(t.description) ? ` · ${cp}` : "");
  const last4 = String(t.number).slice(-4);
  return {
    id: String(t.id), date: fmtDate(String(t.createdAt)), desc: String(t.description), sub: withAccount ? `${base} · ••${last4}` : base,
    category: String(t.category ?? (credit ? "Deposit" : "Payment")), icon: catIcon(t.category as string | null), credit,
    amount: fmt(Number(t.amountCents)), balance: fmt(Number(t.balanceAfterCents)), account: `${acctName(String(t.type))} ••${last4}`, short: `••${last4}`,
    dateTime: fmtDateTime(String(t.createdAt)), counterparty: cp, note: t.note ? String(t.note) : null, ref: refOf(String(t.id)),
  };
}
