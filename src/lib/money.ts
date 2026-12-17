export const fmt = (cents: number) =>
  (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

/** Parse "12.34" into 1234 cents. Returns null if invalid. */
export function toCents(input: string): number | null {
  if (!/^\d+(\.\d{1,2})?$/.test(input.trim())) return null;
  const [d, c = ""] = input.trim().split(".");
  return parseInt(d, 10) * 100 + parseInt(c.padEnd(2, "0"), 10);
}

const D = (s: string) => new Date(s.replace(" ", "T") + "Z");
export const fmtDate = (s: string) =>
  D(s).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
export const fmtDateTime = (s: string) =>
  D(s).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }) + " UTC";

export const acctName = (t: string) => (t === "SAVINGS" ? "Savings" : "Everyday Checking");
export const refOf = (id: string) => "PRL" + id.replace(/-/g, "").slice(0, 10).toUpperCase();

export const PAYEE_CATS = ["Utilities", "Internet", "Phone", "Rent", "Insurance", "Credit card", "Other"];
const ICONS: Record<string, string> = {
  Income: "💼", Rent: "🏠", Groceries: "🛒", Dining: "☕", Transport: "🚗", Utilities: "💡", Entertainment: "🎬",
  Shopping: "🛍️", Travel: "✈️", Health: "💊", Cash: "🏧", Transfer: "🔁", "Bill Pay": "🧾", Interest: "📈",
  Refund: "↩️", Deposit: "🏦", Taxes: "🏛️", Education: "🎓", "Real Estate": "🏡", Home: "🔨", Auto: "🚙", Investment: "📊", Internet: "🌐", Phone: "📱", Insurance: "🛡️", "Credit card": "💳", Other: "🧾",
};
export const catIcon = (c?: string | null) => ICONS[c ?? ""] ?? "💳";

/** Plain-language type shown under a transaction description. */
export function kindLabel(category: string | null | undefined, credit: boolean) {
  switch (category) {
    case "Income": return credit ? "Incoming payment" : "Payment";
    case "Transfer": return "Transfer";
    case "Bill Pay": return "Bill payment";
    case "Interest": return "Interest";
    case "Deposit": return "Deposit";
    case "Refund": return "Refund";
    case "Cash": return "ATM withdrawal";
    case "Taxes": return "Tax payment";
    case "Education": return "Tuition payment";
    case "Real Estate": case "Investment": return "Wire transfer";
    case "Home": return "Payment";
    case "Auto": return "Card purchase";
    case "Groceries": case "Dining": case "Shopping": case "Transport": case "Travel": case "Health": case "Entertainment": return "Card purchase";
    default: return credit ? "Credit" : "Debit";
  }
}
