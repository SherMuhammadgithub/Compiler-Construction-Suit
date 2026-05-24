// Lab 11 — Operator Precedence Parser for Pascal Expression Subset
//
// Usage:
//   npx ts-node src/index.ts                   (runs built-in test suite)
//   npx ts-node src/index.ts "id + id * id"    (parse a single expression)
//
// Grammar (operator grammar):
//   E → E relop E  |  E addop E  |  E mulop E
//   E → not E  |  -E  |  +E
//   E → ( E )  |  id  |  num
//
// Operator precedence (low → high):
//   relop  <  addop  <  mulop  <  unary (not / unary- / unary+)

import { tokenize } from "./lexer";
import { TABLE, TERM_NAMES, TIDX } from "./prec_table";
import { parse, ParseResult } from "./parser";

// ── 1. Print LEADING / TRAILING sets ─────────────────────────────────────────

console.log("=".repeat(72));
console.log("LEADING and TRAILING Sets");
console.log("=".repeat(72));
console.log("  (Derived from the operator grammar for Pascal expressions)");
console.log();
console.log("  Non-terminal  LEADING                                  TRAILING");
console.log("  " + "-".repeat(68));
const sets = [
  ["E",
   "relop, +, -, or, *, /, div, mod, and, not, (, id, num",
   "relop, +, -, or, *, /, div, mod, and, ), id, num"],
];
for (const [nt, lead, trail] of sets) {
  console.log(`  ${nt.padEnd(14)}${lead.padEnd(48)} ${trail}`);
}

// ── 2. Print precedence table ─────────────────────────────────────────────────

console.log();
console.log("=".repeat(72));
console.log("Operator Precedence Table");
console.log("  Row = topmost terminal on stack   Col = current input symbol");
console.log("  <.  yield (shift)    =.  equal (shift)    .>  takes (reduce)");
console.log("=".repeat(72));

const COL_W = 7;
const hdr = "       " + TERM_NAMES.map(n => n.padEnd(COL_W)).join("  ");
console.log(hdr);
console.log("  " + "-".repeat(hdr.length - 2));

const relSym = { LT: "<. ", EQ: "=. ", GT: ".> ", ERR: "   ", ACC: "acc" } as const;

for (let r = 0; r < TABLE.length; r++) {
  const rowName = TERM_NAMES[r].padEnd(6);
  const cells   = TABLE[r].map(rel => (relSym[rel] ?? "   ").padEnd(COL_W)).join("  ");
  console.log(`  ${rowName}  ${cells}`);
}

// ── 3. Parse expressions ──────────────────────────────────────────────────────

const exprs: Array<{ src: string; expect: "accept" | "error" }> = [
  { src: "id + id * id",          expect: "accept" },  // Task 4.5 example
  { src: "id * (id + id)",        expect: "accept" },  // Lab task 3
  { src: "(id + id) * id",        expect: "accept" },
  { src: "not id and id",         expect: "accept" },  // Boolean
  { src: "id + id > id * id",     expect: "accept" },  // Relop
  { src: "-id + id",              expect: "accept" },  // Unary minus
  { src: "not not id",            expect: "accept" },  // Chained unary
  { src: "id + id ) * id",        expect: "error"  },  // Stray )
];

// Override with command-line expression if provided
const cliExpr = process.argv[2];
const toRun = cliExpr
  ? [{ src: cliExpr, expect: "accept" as const }]
  : exprs;

for (const { src, expect } of toRun) {
  console.log();
  console.log("=".repeat(72));
  console.log(`INPUT: "${src}"`);
  console.log("=".repeat(72));

  let tokens;
  try {
    tokens = tokenize(src);
  } catch (e) {
    console.log(`Lexer error: ${(e as Error).message}`);
    continue;
  }

  const result: ParseResult = parse(tokens);

  // Column widths
  const C_STACK = 36;
  const C_INPUT = 28;
  const C_REL   = 8;

  console.log(
    `${"Stack".padEnd(C_STACK)} ${"Input".padEnd(C_INPUT)} ${"Rel".padEnd(C_REL)} Action`
  );
  console.log("-".repeat(C_STACK + C_INPUT + C_REL + 16));

  for (const s of result.steps) {
    console.log(
      `${s.stack.padEnd(C_STACK)} ${s.input.padEnd(C_INPUT)} ${s.relation.padEnd(C_REL)} ${s.action}`
    );
  }

  const verdict = result.accepted ? "ACCEPTED" : `REJECTED — ${result.error ?? ""}`;
  const match   = cliExpr
    ? ""
    : result.accepted === (expect === "accept")
      ? "  ✓"
      : "  ✗ (unexpected)";
  console.log(`\n→ ${verdict}${match}`);
}
