// Lab 10 — LL(1) Table-Driven Predictive Parser for a subset of Pascal
//
// Implements Algorithm 4.34 (Dragon Book §4.4.4).
//
// Usage:
//   npx ts-node src/index.ts [tokens.json]
//
// Outputs:
//   1. FIRST sets for every non-terminal
//   2. FOLLOW sets for every non-terminal
//   3. LL(1) parse table  (non-empty entries)
//   4. Parse trace — one row per step (stack | remaining input | action)

import { readFileSync } from "fs";
import { PRODUCTIONS, getNonTerminals, EPSILON } from "./grammar";
import { buildParseTable, fmtProduction } from "./parse_table";
import { LL1Parser, Token } from "./ll1_parser";

// ── 1. Build grammar structures ────────────────────────────────────────────

const { table, firstSets, followSets, conflicts } = buildParseTable(PRODUCTIONS);

// ── 2. FIRST sets ──────────────────────────────────────────────────────────

console.log("=".repeat(70));
console.log("FIRST SETS");
console.log("=".repeat(70));
const nts = getNonTerminals().sort();
for (const nt of nts) {
  const members = [...firstSets.get(nt)!].sort().join(", ");
  console.log(`  FIRST( ${nt.padEnd(26)} ) = { ${members} }`);
}

// ── 3. FOLLOW sets ─────────────────────────────────────────────────────────

console.log("\n" + "=".repeat(70));
console.log("FOLLOW SETS");
console.log("=".repeat(70));
for (const nt of nts) {
  const members = [...followSets.get(nt)!].sort().join(", ");
  console.log(`  FOLLOW( ${nt.padEnd(26)} ) = { ${members} }`);
}

// ── 4. Parse table ─────────────────────────────────────────────────────────

console.log("\n" + "=".repeat(70));
console.log("LL(1) PARSE TABLE  (non-empty entries)");
console.log("=".repeat(70));

// Sort rows by non-terminal name, columns by terminal name
const tableEntries: Array<[string, string, string]> = [];
for (const [nt, row] of table) {
  for (const [term, prod] of row) {
    tableEntries.push([nt, term, fmtProduction(prod)]);
  }
}
tableEntries.sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));

for (const [nt, term, prod] of tableEntries) {
  console.log(`  M[ ${nt.padEnd(26)}, ${term.padEnd(12)} ] = ${prod}`);
}

if (conflicts.length > 0) {
  console.log("\n⚠  CONFLICTS DETECTED (grammar is NOT LL(1)):");
  for (const c of conflicts) console.log("  " + c);
} else {
  console.log(`\n  ✓ No conflicts — grammar is LL(1).`);
}

// ── 5. Load tokens ─────────────────────────────────────────────────────────

const tokensPath = process.argv[2] ?? "samples/tokens.json";
let tokens: Token[];
try {
  tokens = JSON.parse(readFileSync(tokensPath, "utf8")) as Token[];
} catch (e) {
  console.error(`\nCould not read tokens from '${tokensPath}': ${(e as Error).message}`);
  process.exit(1);
}

console.log(`\n${"=".repeat(70)}`);
console.log(`PARSING   ${tokensPath}   (${tokens.length} tokens)`);
console.log("=".repeat(70));

// ── 6. Run Algorithm 4.34 ──────────────────────────────────────────────────

const parser = new LL1Parser(table);

try {
  const steps = parser.parse(tokens);

  // Header
  const COL_STACK  = 62;
  const COL_INPUT  = 42;
  console.log(
    `\n${"Stack (bottom→top)".padEnd(COL_STACK)} ${"Remaining Input".padEnd(COL_INPUT)} Action`
  );
  console.log("-".repeat(COL_STACK + COL_INPUT + 50));

  for (const step of steps) {
    console.log(
      `${step.stack.padEnd(COL_STACK)} ${step.input.padEnd(COL_INPUT)} ${step.action}`
    );
  }

  console.log("\nParse OK — input accepted.");
} catch (e) {
  console.error(`\n${(e as Error).message}`);
  process.exit(1);
}
