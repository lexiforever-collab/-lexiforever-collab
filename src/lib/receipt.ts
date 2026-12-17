/** Draws a branded receipt for one transaction on a canvas and downloads it as a JPEG. Runs in the browser, no extra libraries. */
export type ReceiptData = {
  desc: string; credit: boolean; amount: string; dateTime: string; account: string; category: string; icon: string;
  counterparty: string | null; note: string | null; balance: string; ref: string;
};

const W = 720, PAD = 40, MAXV = 380;
const FONT = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
const EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
type Ctx = CanvasRenderingContext2D;

function wrap(ctx: Ctx, text: string, max: number): string[] {
  const lines: string[] = []; let line = "";
  for (const w of text.split(/\s+/)) {
    const t = line ? line + " " + w : w;
    if (!line || ctx.measureText(t).width <= max) line = t; else { lines.push(line); line = w; }
  }
  if (line) lines.push(line);
  return lines;
}
function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export function layout(ctx: Ctx, r: ReceiptData, generated: string) {
  ctx.font = `600 17px ${FONT}`;
  const descLines = wrap(ctx, r.desc, W - PAD * 2 - 64).slice(0, 2);
  const descH = Math.max(48, descLines.length * 22);
  const top = 124, amountY = top + descH + 56, pillTop = amountY + 20, divY = pillTop + 28 + 28;
  const details: [string, string | null][] = [
    ["Date and time", r.dateTime], ["Account", r.account], ["Category", r.category],
    [r.credit ? "From" : "To / merchant", r.counterparty], ["Memo", r.note], ["Balance after", r.balance], ["Reference", r.ref],
  ];
  ctx.font = `600 15px ${FONT}`;
  let y = divY + 30;
  const rows = details.filter(([, v]) => v).map(([label, v]) => {
    const lines = wrap(ctx, v as string, MAXV); const row = { label, lines, y }; y += lines.length * 22 + 14; return row;
  });
  const footY = y + 6;
  ctx.font = `400 12px ${FONT}`;
  const foot = wrap(ctx, `Generated ${generated} by ETHOS INSURANCE Cooperative Investment.`, W - PAD * 2);
  return { descLines, descH, top, amountY, pillTop, divY, rows, footY, foot, height: footY + 22 + foot.length * 18 + 30 };
}

export function drawReceipt(ctx: Ctx, r: ReceiptData, L: ReturnType<typeof layout>) {
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, L.height);
  ctx.fillStyle = "#0a2342"; ctx.fillRect(0, 0, W, 96);
  ctx.save(); ctx.translate(PAD, 26); ctx.scale(44 / 48, 44 / 48);
  const g = ctx.createLinearGradient(0, 0, 48, 48); g.addColorStop(0, "#14407a"); g.addColorStop(1, "#0b8f84");
  ctx.fillStyle = g; rr(ctx, 0, 0, 48, 48, 12); ctx.fill();
  ctx.fillStyle = "#e8b13a"; ctx.fill(new Path2D("M24 10 39 25 33.5 30.5 24 21 14.5 30.5 9 25Z"));
  ctx.fillStyle = "#fff"; ctx.fill(new Path2D("M24 25 33.5 34.5 28.5 39.5 24 35 19.5 39.5 14.5 34.5Z")); ctx.restore();
  ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  ctx.fillStyle = "#fff"; ctx.font = `700 22px ${FONT}`; ctx.fillText("ETHOS INSURANCE", PAD + 58, 48);
  ctx.fillStyle = "#e8b13a"; ctx.font = `700 10px ${FONT}`;
  let bx = PAD + 58; for (const ch of "COOPERATIVE INVESTMENT") { ctx.fillText(ch, bx, 66); bx += ctx.measureText(ch).width + 2.6; }
  ctx.fillStyle = "#c9d4e5"; ctx.font = `600 14px ${FONT}`; ctx.textAlign = "right"; ctx.fillText("Transaction receipt", W - PAD, 58);

  const cx = PAD + 24, cy = L.top + 24;
  ctx.fillStyle = "#eef1f6"; ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#0b1730"; ctx.font = `24px ${EMOJI}`; ctx.textAlign = "center"; ctx.fillText(r.icon, cx, cy + 9);
  ctx.textAlign = "left"; ctx.font = `600 17px ${FONT}`;
  L.descLines.forEach((t, i) => ctx.fillText(t, PAD + 64, L.top + 20 + i * 22 + (L.descLines.length === 1 ? 6 : 0)));

  ctx.fillStyle = r.credit ? "#0a6a62" : "#0b1730"; ctx.font = `800 46px ${FONT}`;
  ctx.fillText(`${r.credit ? "+" : "-"}${r.amount}`, PAD, L.amountY);
  ctx.fillStyle = "rgba(10,106,98,.12)"; rr(ctx, PAD, L.pillTop, 112, 28, 14); ctx.fill();
  ctx.fillStyle = "#0a6a62"; ctx.font = `700 13px ${FONT}`; ctx.textAlign = "center"; ctx.fillText("Completed", PAD + 56, L.pillTop + 19);

  ctx.strokeStyle = "#dde2ea"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(PAD, L.divY); ctx.lineTo(W - PAD, L.divY); ctx.stroke();
  for (const row of L.rows) {
    ctx.textAlign = "left"; ctx.fillStyle = "#4a5568"; ctx.font = `400 14px ${FONT}`; ctx.fillText(row.label, PAD, row.y + 15);
    ctx.textAlign = "right"; ctx.fillStyle = "#0b1730"; ctx.font = `600 15px ${FONT}`;
    row.lines.forEach((t, i) => ctx.fillText(t, W - PAD, row.y + 15 + i * 22));
  }
  ctx.beginPath(); ctx.moveTo(PAD, L.footY); ctx.lineTo(W - PAD, L.footY); ctx.stroke();
  ctx.textAlign = "left"; ctx.fillStyle = "#4a5568"; ctx.font = `400 12px ${FONT}`;
  L.foot.forEach((t, i) => ctx.fillText(t, PAD, L.footY + 28 + i * 18));
}

const FULL_NAME = "ETHOS INSURANCE Cooperative Investment";
/** The receipt always spells the institution out in full, never as ECI or EICI. */
const spellOut = (v: string | null) => (v == null ? v : v.replace(/\b(?:EICI|ECI)\b/g, FULL_NAME));

export async function downloadReceiptJpeg(input: ReceiptData) {
  const r: ReceiptData = {
    ...input,
    desc: spellOut(input.desc) as string, account: spellOut(input.account) as string, category: spellOut(input.category) as string,
    counterparty: spellOut(input.counterparty), note: spellOut(input.note),
  };
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported");
  const L = layout(ctx, r, new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }));
  const S = 2; // 2x for a sharp image
  c.width = W * S; c.height = L.height * S; ctx.scale(S, S);
  drawReceipt(ctx, r, L);
  const blob: Blob | null = await new Promise((res) => c.toBlob(res, "image/jpeg", 0.92));
  if (!blob) throw new Error("Could not create the image");
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `ethos-insurance-cooperative-investment-receipt-${r.ref}.jpg`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
