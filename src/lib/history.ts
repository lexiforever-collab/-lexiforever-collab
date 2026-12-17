/**
 * Sample ledger generator (fictional data for the EICI demonstration portal).
 *
 * Produces a dated history from the account-opening day to the final history date. Everything is
 * deterministic (fixed PRNG seed), so every reseed gives the same ledger. Amounts are integer cents.
 * Routine life (pay, rent, bills, groceries, subscriptions) runs through the whole span; the
 * 2024-2025 window carries large, realistic movements (wires, a property closing, renovation
 * instalments, a vehicle purchase, tuition, estimated taxes, brokerage funding).
 * Two "balancing" amounts are solved so the final balances equal the configured sample balances.
 */
export type T = { date: string; k: "C" | "D"; c: number; desc: string; cat: string; cp?: string; bill?: string };

export const OPEN_DATE = "2016-07-23";
export const END_DATE = "2025-11-27";
const OPEN_CHK = 250000, OPEN_SAV = 500000; // $2,500.00 and $5,000.00 opening deposits

const usd = (n: number) => Math.round(n * 100);
function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
const dim = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
/** Moves a weekend date back to the preceding Friday. */
function biz(y: number, m: number, d: number) {
  const dt = new Date(Date.UTC(y, m - 1, Math.min(d, dim(y, m))));
  while (dt.getUTCDay() === 0 || dt.getUTCDay() === 6) dt.setUTCDate(dt.getUTCDate() - 1);
  return dt.toISOString().slice(0, 10);
}
const inSpan = (s: string) => s > OPEN_DATE && s <= END_DATE;
const Y0 = 2016;
const by = <A,>(arr: A[], y: number) => arr[Math.min(Math.max(y - Y0, 0), arr.length - 1)];

export type Ledger = { chk: T[]; sav: T[]; openChk: number; openSav: number };

export function buildLedger(chkTarget: number, savTarget: number): Ledger {
  const r = mulberry32(20160723);
  const between = (lo: number, hi: number) => lo + (hi - lo) * r();
  const pick = <A,>(a: A[]) => a[Math.floor(r() * a.length)];
  const chk: T[] = [], sav: T[] = [];
  const put = (l: T[], date: string, k: "C" | "D", dollars: number, desc: string, cat: string, cp?: string, bill?: string) => {
    if (inSpan(date)) l.push({ date, k, c: usd(dollars), desc, cat, cp, bill });
  };
  const pair = (date: string, dollars: number, toSavings: boolean) => {
    if (toSavings) {
      put(chk, date, "D", dollars, "Transfer to Savings ••6021", "Transfer", "EICI Savings ••6021");
      put(sav, date, "C", dollars, "Transfer from Everyday Checking ••4827", "Transfer", "EICI Everyday Checking ••4827");
    } else {
      put(sav, date, "D", dollars, "Transfer to Everyday Checking ••4827", "Transfer", "EICI Everyday Checking ••4827");
      put(chk, date, "C", dollars, "Transfer from Savings ••6021", "Transfer", "EICI Savings ••6021");
    }
  };

  // ---- yearly parameter tables (2016 .. 2025) ----
  const payroll = [1650, 1720, 1950, 2250, 2300, 2600, 3150, 3600, 6900, 7350]; // semi-monthly net pay
  const rent = [1350, 1350, 1450, 1550, 1650, 1650, 1950, 2250, 2850, 2950];
  const power = [78, 80, 84, 88, 92, 96, 108, 118, 128, 136];
  const net = [49.99, 49.99, 54.99, 59.99, 64.99, 69.99, 74.99, 79.99, 89.99, 89.99];
  const phone = [38, 40, 42, 45, 45, 48, 52, 55, 65, 65];
  const autoIns = [118, 121, 126, 132, 138, 146, 156, 166, 176, 184.5];
  const trip = [58, 60, 64, 68, 70, 74, 82, 90, 104, 112];
  const gym = [0, 35, 39, 42, 42, 45, 45, 49, 49, 49];
  const nflx = [8.99, 9.99, 10.99, 12.99, 12.99, 13.99, 15.49, 15.49, 15.49, 15.49];
  const spot = [9.99, 9.99, 9.99, 9.99, 9.99, 9.99, 10.99, 10.99, 11.99, 11.99];
  const atm = [100, 120, 140, 160, 160, 180, 200, 200, 300, 300];
  const toSav = [300, 400, 500, 650, 750, 1000, 1500, 2500, 4000, 4000];
  const divid = [0, 0, 0, 85, 110, 140, 260, 480, 2150, 2860];
  const clientQ = [0, 0, 0, 0, 3200, 4800, 8200, 12500, 0, 0];
  const taxQ = [0, 0, 0, 0, 0, 0, 2400, 3800, 0, 0];
  const grow = (y: number) => 1 + (y - Y0) * 0.16;

  for (let y = 2016; y <= 2025; y++) {
    for (let m = 1; m <= 12; m++) {
      if (iso(y, m, dim(y, m)) <= OPEN_DATE || iso(y, m, 1) > END_DATE) continue;
      const winter = m === 12 || m <= 2, summer = m >= 6 && m <= 8;

      // income
      put(chk, biz(y, m, 15), "C", by(payroll, y), "Payroll deposit", "Income", "Northwind Labs Ltd");
      put(chk, biz(y, m, dim(y, m)), "C", by(payroll, y), "Payroll deposit", "Income", "Northwind Labs Ltd");
      if (m % 3 === 0) {
        if (by(clientQ, y)) put(chk, biz(y, m, 20), "C", by(clientQ, y) * between(0.92, 1.1), "Client payment: Atlas Digital", "Income", "Atlas Digital Inc");
        if (by(divid, y)) put(chk, biz(y, m, 28), "C", by(divid, y) * between(0.95, 1.06), "Dividend payout", "Income", "Brokerage account");
      }
      if (y >= 2021 && y <= 2023 && (m === 4 || m === 10)) put(chk, biz(y, m, 9), "C", by(clientQ, y) * 0.8, "Client payment: Brightpath Studio", "Income", "Brightpath Studio");
      if (m === 3 && y <= 2023) put(chk, biz(y, m, 24), "C", between(280, 1900) * grow(y), "Tax refund", "Refund", "Tax authority refund");
      if (r() < 0.22) put(chk, biz(y, m, 5 + Math.floor(r() * 18)), "C", between(60, 420), "Refund: online order", "Refund", "Online retailer");
      if (r() < 0.1) put(chk, biz(y, m, 8 + Math.floor(r() * 15)), "C", Math.round(between(300, 1400)), "Mobile check deposit", "Deposit", "Mobile deposit");

      // fixed bills (paid through Bill Pay)
      put(chk, biz(y, m, 1), "D", by(rent, y), "", "Bill Pay", undefined, "Oakwood Apartments");
      put(chk, biz(y, m, 12), "D", by(power, y) * (winter ? 1.25 : summer ? 1.35 : 1) * between(0.9, 1.1), "", "Bill Pay", undefined, "City Power & Light");
      put(chk, biz(y, m, 8), "D", by(net, y), "", "Bill Pay", undefined, "FiberLink Broadband");
      put(chk, biz(y, m, 11), "D", by(phone, y), "", "Bill Pay", undefined, "Pulse Mobile");
      put(chk, biz(y, m, 20), "D", by(autoIns, y), "", "Bill Pay", undefined, "Shield Auto Insurance");

      // subscriptions and gym
      put(chk, biz(y, m, 18), "D", by(nflx, y), "Netflix subscription", "Entertainment", "Netflix");
      put(chk, biz(y, m, 21), "D", by(spot, y), "Spotify Premium", "Entertainment", "Spotify");
      if (by(gym, y)) put(chk, biz(y, m, 15), "D", by(gym, y), "City Fitness Gym", "Health", "City Fitness");
      if (y >= 2018 && m === 2) put(chk, biz(y, m, 10), "D", 119 + (y >= 2022 ? 20 : 0), "Amazon Prime annual membership", "Shopping", "Amazon");

      // everyday spending
      const trips = y >= 2024 ? 4 : 3;
      for (let i = 0; i < trips; i++) {
        const g = pick(["Whole Foods Market", "Trader Joe's", "Costco Wholesale", "Kroger"]);
        put(chk, biz(y, m, 2 + i * 7 + Math.floor(r() * 4)), "D", by(trip, y) * between(0.7, 1.55) * (g === "Costco Wholesale" ? 1.7 : 1), g, "Groceries", g);
      }
      for (let i = 0; i < 4; i++) put(chk, biz(y, m, 3 + i * 7 + Math.floor(r() * 4)), "D", between(4.6, 9.4), "Starbucks", "Dining", "Starbucks");
      const mealPool: [string, number, number][] = [["Chipotle", 9, 17], ["Panera Bread", 12, 24], ["Olive Garden", 28, 64]];
      if (y >= 2021) mealPool.push(["The Capital Grille", 95, 245]);
      if (y >= 2022) mealPool.push(["Nobu Restaurant", 120, 270]);
      for (let i = 0; i < 2; i++) { const [n, lo, hi] = pick(mealPool); put(chk, biz(y, m, 6 + i * 11 + Math.floor(r() * 5)), "D", between(lo, hi), n, "Dining", n); }
      for (let i = 0; i < 2; i++) put(chk, biz(y, m, 4 + i * 13 + Math.floor(r() * 6)), "D", between(12, 42) * (1 + (y - Y0) * 0.04), "Uber trip", "Transport", "Uber");
      for (let i = 0; i < 2; i++) put(chk, biz(y, m, 9 + i * 12 + Math.floor(r() * 5)), "D", between(36, 68) * (1 + (y - Y0) * 0.03), pick(["Shell fuel", "Shell fuel", "Exxon fuel"]), "Transport", "Shell");
      for (let i = 0; i < 2; i++) put(chk, biz(y, m, 10 + i * 10 + Math.floor(r() * 5)), "D", between(18, 150), pick(["Amazon Marketplace", "Amazon Marketplace", "Target"]), "Shopping", "Amazon");
      if (r() < 0.5) put(chk, biz(y, m, 16 + Math.floor(r() * 10)), "D", between(14, 52), "CVS Pharmacy", "Health", "CVS Pharmacy");
      if (r() < 0.3) put(chk, biz(y, m, 22 + Math.floor(r() * 5)), "D", between(14, 44), "AMC Theatres", "Entertainment", "AMC Theatres");
      put(chk, biz(y, m, 21), "D", by(atm, y) + (r() < 0.4 ? 100 : 0), "ATM withdrawal", "Cash", "EICI ATM");

      // estimated taxes (self-employment income), 2022 onward
      if (by(taxQ, y) && [1, 4, 6, 9].includes(m)) put(chk, biz(y, m, 15), "D", by(taxQ, y), `Estimated tax payment`, "Taxes", "Sample Tax Authority");

      // savings contribution
      pair(biz(y, m, 3), by(toSav, y), true);
    }
    // seasonal and annual items
    const g = grow(y);
    put(chk, biz(y, 7, 6), "D", Math.round(380 * g), "Delta Air Lines", "Travel", "Delta Air Lines");
    put(chk, biz(y, 7, 9), "D", Math.round(340 * g), "Marriott Hotels", "Travel", "Marriott");
    put(chk, biz(y, 12, 17), "D", Math.round(260 * g), "Delta Air Lines", "Travel", "Delta Air Lines");
    put(chk, biz(y, 12, 12), "D", Math.round(between(250, 520) * g), "Nordstrom", "Shopping", "Nordstrom");
    put(chk, biz(y, 11, 24), "D", Math.round(between(90, 190) * g), "Nike", "Shopping", "Nike");
    if (y <= 2023) put(chk, biz(y, 9, 14), "D", Math.round(between(699, 1399) * (1 + (y - Y0) * 0.05)), "Apple Store", "Shopping", "Apple Store");
    put(chk, biz(y, 5, 8), "D", Math.round(between(140, 260) * g), "Bright Smiles Dental", "Health", "Bright Smiles Dental");
  }

  // occasional withdrawals from savings back to checking
  pair("2018-12-10", 600, false); pair("2020-04-14", 1200, false); pair("2021-08-12", 2000, false);
  pair("2022-11-08", 3500, false); pair("2023-05-16", 4000, false);

  // ---- 2023-2025: the large, realistic movements ----
  put(chk, "2023-11-16", "C", 1250000, "Incoming wire: Harbor Point Capital (stake sale, tranche 1)", "Income", "Harbor Point Capital");
  pair("2023-11-20", 1000000, true);
  put(chk, "2024-01-12", "C", 85000, "Incoming wire: Meridian Holdings", "Income", "Meridian Holdings");
  put(chk, "2024-01-16", "D", 24800, "Estimated tax payment", "Taxes", "Sample Tax Authority");
  put(chk, "2024-01-22", "D", 28750, "Tuition: Yale University Bursar", "Education", "Yale University");
  put(chk, "2024-02-09", "C", 47500, "Client payment: Atlas Digital", "Income", "Atlas Digital Inc");
  put(chk, "2024-03-28", "C", 38000, "Bonus payout", "Income", "Northwind Labs Ltd");
  put(chk, "2024-04-15", "D", 22400, "Estimated tax payment", "Taxes", "Sample Tax Authority");
  put(chk, "2024-04-16", "D", 18640, "Tax return balance payment", "Taxes", "Sample Tax Authority");
  pair("2024-05-17", 240000, false);
  put(chk, "2024-05-20", "D", 212000, "Wire: Lakeshore Title Co (property closing)", "Real Estate", "Lakeshore Title Co");
  put(chk, "2024-06-10", "D", 64000, "Summit Builders: renovation deposit", "Home", "Summit Builders");
  put(chk, "2024-06-17", "D", 24800, "Estimated tax payment", "Taxes", "Sample Tax Authority");
  put(chk, "2024-07-08", "D", 58400, "Lexus of Westchester (vehicle purchase)", "Auto", "Lexus of Westchester");
  put(chk, "2024-08-19", "D", 28750, "Tuition: Yale University Bursar", "Education", "Yale University");
  put(chk, "2024-09-12", "D", 48500, "Summit Builders: renovation instalment", "Home", "Summit Builders");
  put(chk, "2024-09-16", "D", 24800, "Estimated tax payment", "Taxes", "Sample Tax Authority");
  put(chk, "2024-10-04", "D", 120000, "Wire: Fidelity Investments (brokerage funding)", "Investment", "Fidelity Investments");
  put(chk, "2024-11-14", "C", 72500, "Client payment: Atlas Digital", "Income", "Atlas Digital Inc");
  put(chk, "2024-12-13", "D", 6850, "Tiffany & Co", "Shopping", "Tiffany & Co");
  put(chk, "2024-12-18", "D", 2498, "Apple Store", "Shopping", "Apple Store");
  put(chk, "2025-01-15", "D", 27300, "Estimated tax payment", "Taxes", "Sample Tax Authority");
  put(chk, "2025-01-21", "D", 28750, "Tuition: Yale University Bursar", "Education", "Yale University");
  put(chk, "2025-02-11", "C", 62000, "Client payment: Atlas Digital", "Income", "Atlas Digital Inc");
  put(chk, "2025-03-07", "C", 110000, "Incoming wire: Meridian Holdings", "Income", "Meridian Holdings");
  put(chk, "2025-03-31", "C", 41500, "Bonus payout", "Income", "Northwind Labs Ltd");
  pair("2025-03-14", 250000, true);
  pair("2025-03-26", 95000, false);
  put(chk, "2025-04-15", "D", 27300, "Estimated tax payment", "Taxes", "Sample Tax Authority");
  put(chk, "2025-05-12", "D", 36200, "Summit Builders: final instalment", "Home", "Summit Builders");
  put(chk, "2025-06-16", "D", 27300, "Estimated tax payment", "Taxes", "Sample Tax Authority");
  put(chk, "2025-06-20", "D", 150000, "Wire: Fidelity Investments (brokerage funding)", "Investment", "Fidelity Investments");
  put(chk, "2025-07-14", "D", 3210, "Marriott Hotels", "Travel", "Marriott");
  put(chk, "2025-07-21", "D", 2980, "Delta Air Lines", "Travel", "Delta Air Lines");
  put(chk, "2025-08-18", "D", 28750, "Tuition: Yale University Bursar", "Education", "Yale University");
  put(chk, "2025-09-15", "D", 27300, "Estimated tax payment", "Taxes", "Sample Tax Authority");
  put(chk, "2025-09-22", "C", 72500, "Client payment: Atlas Digital", "Income", "Atlas Digital Inc");
  put(chk, "2025-10-30", "C", 54000, "Bonus payout", "Income", "Northwind Labs Ltd");
  put(chk, "2025-11-26", "D", 241.38, "Whole Foods Market", "Groceries", "Whole Foods Market");
  put(chk, "2025-11-27", "D", 612.4, "Marriott Hotels", "Travel", "Marriott");
  pair("2025-11-27", 5000, true);

  // ---- savings: solve the balancing transfer, then monthly interest ----
  const rate = [0.005, 0.006, 0.012, 0.0175, 0.0075, 0.003, 0.0035, 0.015, 0.0425, 0.044];
  const signed = (t: T) => (t.k === "C" ? t.c : -t.c);
  const monthEnds: string[] = [];
  for (let y = 2016; y <= 2025; y++) for (let m = 1; m <= 12; m++) {
    const me = iso(y, m, dim(y, m));
    if (me > OPEN_DATE && me < END_DATE) monthEnds.push(me);
  }
  const withInterest = (extra: T[]) => {
    const base = [...sav, ...extra].sort((a, b) => a.date.localeCompare(b.date));
    let bal = OPEN_SAV, i = 0; const interest: T[] = [];
    for (const me of monthEnds) {
      while (i < base.length && base[i].date <= me) bal += signed(base[i++]);
      const ic = Math.round((bal * by(rate, Number(me.slice(0, 4)))) / 12);
      bal += ic;
      interest.push({ date: me, k: "C", c: ic, desc: "Interest earned", cat: "Interest", cp: "ETHOS INSURANCE Cooperative Investment" });
    }
    while (i < base.length) bal += signed(base[i++]);
    return { bal, interest, base };
  };
  const bigDate = "2024-05-02";
  const mk = (dollars: number): T => ({ date: bigDate, k: "C", c: usd(dollars), desc: "Transfer from Everyday Checking ••4827", cat: "Transfer", cp: "EICI Everyday Checking ••4827" });
  let X = 300000;
  for (let n = 0; n < 8; n++) X += (savTarget - withInterest([mk(X)]).bal) / 100 / 1.04;
  X = Math.round(X);
  const solved = withInterest([mk(X)]);
  const residual = savTarget - solved.bal;
  solved.interest[solved.interest.length - 1].c += residual; // a few dollars at most
  put(chk, bigDate, "D", X, "Transfer to Savings ••6021", "Transfer", "EICI Savings ••6021");
  const savFinal: T[] = [...solved.base, ...solved.interest];

  // ---- checking: solve tranche 2 of the stake sale so the final balance matches ----
  const chkNet = chk.reduce((s, t) => s + signed(t), 0);
  const tranche2 = chkTarget - OPEN_CHK - chkNet;
  if (tranche2 <= 0) throw new Error("Sample ledger does not reconcile (tranche 2 is not positive)");
  chk.push({ date: "2024-04-18", k: "C", c: tranche2, desc: "Incoming wire: Harbor Point Capital (stake sale, tranche 2)", cat: "Income", cp: "Harbor Point Capital" });

  return { chk, sav: savFinal, openChk: OPEN_CHK, openSav: OPEN_SAV };
}
