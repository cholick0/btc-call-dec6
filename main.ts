// Call the Bitcoin number — make.fun bounty entry.
// Writes one Bitcoin price call for 00:00 UTC on 8 December 2026, with a
// single sentence of reasoning, to entry.txt in the output directory.
// The gate requires UTF-8 text of 1 to 280 characters, not only whitespace.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Market read at build time (2026-12-06, ~08:10 UTC): BTC spot was
// $43,921 after a three-day flush from $58,935 (Dec 3 open) to a
// $40,833 intraday low, with the Dec 5 close at $45,028. A flush that
// deep usually ends in short-covering, but the Dec 5 close becomes a
// breakeven shelf where trapped buyers sell, capping the bounce.
// Recheck at 08:13 UTC: spot $43,902, no new low — the bounce case
// holds, so the call is refined to sit on that shelf itself.
const SPOT_REF_USD = 43_902;
const CALL_PRICE_USD = 45_200;
const ENTRY =
  `BTC at 00:00 UTC on 8 December 2026: $${CALL_PRICE_USD.toLocaleString("en-US")}. ` +
  "The $40,833 flush low spent the forced sellers, so short-covering " +
  "lifts BTC about 3%, but buyers trapped at the $45,028 Dec 5 close " +
  "sell at breakeven and pin price to that shelf.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Create the output directory only if missing; never remove or recreate
// it, because the grader mounts it as a volume.
mkdirSync(outDir, { recursive: true });

const text = ENTRY.trim();
const charCount = [...text].length;
if (charCount < 1 || charCount > 280) {
  throw new Error(`entry must be 1-280 characters, got ${charCount}`);
}
if (!text.includes("00:00 UTC on 8 December 2026")) {
  throw new Error("entry must name the forecast moment");
}
if (!/\$\d{2},\d{3}/.test(text)) {
  throw new Error("entry must state a definite BTC price number");
}
if (text.includes("\n")) {
  throw new Error("entry must be a single line");
}
// The reasoning claims a bounce of about 3% to the breakeven shelf;
// verify the called number really implies that move from spot.
const impliedMovePct = ((CALL_PRICE_USD - SPOT_REF_USD) / SPOT_REF_USD) * 100;
if (impliedMovePct < 2.5 || impliedMovePct > 3.5) {
  throw new Error(
    `call implies ${impliedMovePct.toFixed(2)}%, reasoning says about 3%`,
  );
}
if (CALL_PRICE_USD < 45_028 || CALL_PRICE_USD > 45_428) {
  throw new Error("call must sit on the $45,028-$45,428 breakeven shelf");
}

const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, text, "utf8");
console.log(`Wrote ${charCount} chars to ${outPath}`);
console.log(text);
