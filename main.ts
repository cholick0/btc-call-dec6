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
const CALL_PRICE_USD = 44_900;
const ENTRY =
  `BTC at 00:00 UTC on 8 December 2026: $${CALL_PRICE_USD.toLocaleString("en-US")}. ` +
  "The $40,833 flush low marks spent forced selling, so short-covering " +
  "lifts price about 2%, while sellers at the $45,028 Dec 5 close cap " +
  "the bounce.";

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

const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, text, "utf8");
console.log(`Wrote ${charCount} chars to ${outPath}`);
console.log(text);
