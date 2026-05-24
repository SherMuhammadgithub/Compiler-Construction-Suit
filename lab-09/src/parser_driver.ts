
// Parser driver.
//
// Reads a token list from a JSON file (as produced by the lexer stage) and
// hands it to the recursive-descent parser. The AST is printed to stdout.
//
// Usage:
//   npx ts-node src/parser_driver.ts [tokens.json] [ast.json]
//
//   - tokens.json : input file containing an array of Token objects
//                   (default: samples/tokens.json)
//   - ast.json    : optional output file to dump the AST (JSON)
//
// Expected token JSON shape — one object per token:
//   { "type": "PROGRAM", "value": "program", "line": 1, "col": 1 }
// The "type" string must match a member of TokenType in parser.ts.

import { readFileSync, writeFileSync } from "fs";
import { Parser, Token, TokenType } from "./parser";

const tokensPath = process.argv[2] ?? "samples/tokens.json";
const astPath    = process.argv[3]; // optional

// --- read & validate token file ------------------------------------------

let raw: unknown;
try {
  raw = JSON.parse(readFileSync(tokensPath, "utf8"));
} catch (e) {
  console.error(`Could not read tokens from '${tokensPath}': ${(e as Error).message}`);
  process.exit(1);
}

if (!Array.isArray(raw)) {
  console.error(`Tokens file must contain a JSON array of tokens.`);
  process.exit(1);
}

const validTypes = new Set(Object.values(TokenType));
const tokens: Token[] = raw.map((t, i) => {
  if (
    typeof t !== "object" || t === null ||
    typeof (t as any).type  !== "string" ||
    typeof (t as any).value !== "string"
  ) {
    throw new Error(`Malformed token at index ${i}: ${JSON.stringify(t)}`);
  }
  const type = (t as any).type as string;
  if (!validTypes.has(type as TokenType)) {
    throw new Error(`Unknown token type '${type}' at index ${i}`);
  }
  return {
    type: type as TokenType,
    value: (t as any).value as string,
    line:  typeof (t as any).line === "number" ? (t as any).line : 0,
    col:   typeof (t as any).col  === "number" ? (t as any).col  : 0,
  };
});

// --- echo what we read ----------------------------------------------------

console.log(`Read ${tokens.length} tokens from ${tokensPath}\n`);
console.log("=== TOKENS ===");
for (const t of tokens) {
  const loc = `[${String(t.line).padStart(3)}:${String(t.col).padStart(3)}]`;
  console.log(`  ${loc}  ${t.type.padEnd(10)}  ${t.value}`);
}

// --- parse ---------------------------------------------------------------

try {
  const ast = new Parser(tokens).parse();

  console.log("\n=== AST ===");
  const astJson = JSON.stringify(ast, null, 2);
  console.log(astJson);

  if (astPath) {
    writeFileSync(astPath, astJson);
    console.log(`\nAST written to ${astPath}`);
  }

  console.log("\nParse OK.");
} catch (e) {
  console.error("\n" + (e as Error).message);
  process.exit(1);
}
