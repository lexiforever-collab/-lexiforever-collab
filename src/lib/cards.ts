import { createHmac, randomInt } from "crypto";

/** Demo card: Mastercard-style number (starts with 5, passes Luhn) + expiry 4 years out. */
export function genCard() {
  const d: number[] = [5, randomInt(1, 6)];
  while (d.length < 15) d.push(randomInt(0, 10));
  let sum = 0;
  d.forEach((n, i) => { let x = n; if (i % 2 === 0) { x *= 2; if (x > 9) x -= 9; } sum += x; });
  d.push((10 - (sum % 10)) % 10);
  const mm = String(randomInt(1, 13)).padStart(2, "0");
  const yy = String((new Date().getFullYear() + 4) % 100).padStart(2, "0");
  return { number: d.join(""), expiry: `${mm}/${yy}` };
}

/** CVV is derived from the card id + server secret, never stored. */
export function cvvFor(cardId: string) {
  const h = createHmac("sha256", process.env.SESSION_SECRET || "dev-secret").update(cardId).digest();
  return String(h.readUInt16BE(0) % 1000).padStart(3, "0");
}
