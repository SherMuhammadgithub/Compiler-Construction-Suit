// Entry point: source file → lex → parse → semantic analysis → pretty print

import * as fs   from "fs";
import * as path from "path";
import { parse }             from "./parser";
import { SemanticAnalyzer }  from "./semantic_analyzer";
import { prettyPrint }       from "./pretty_print";

const filePath = process.argv[2];

if (!filePath) {
  console.error("Usage: ts-node src/index.ts <source-file.pas>");
  process.exit(1);
}

const source = fs.readFileSync(path.resolve(filePath), "utf-8");

console.log(`=== Compiling: ${path.basename(filePath)} ===\n`);

// 1. Parse
let ast;
try {
  ast = parse(source);
} catch (e: unknown) {
  console.error(e instanceof Error ? e.message : String(e));
  process.exit(1);
}

// 2. Semantic analysis (symbol table construction + error detection)
const analyzer = new SemanticAnalyzer();
analyzer.analyze(ast);

// 3. Summary
console.log("\n=== Analysis Complete ===");
if (analyzer.errors.length === 0) {
  console.log("No semantic errors found.");
} else {
  console.log(`${analyzer.errors.length} error(s) found:`);
  for (const e of analyzer.errors) {
    console.log(`  line ${e.line}: ${e.message}`);
  }
}

// 4. Pretty-print the full symbol table
prettyPrint(analyzer.allEntries);

process.exit(analyzer.errors.length > 0 ? 1 : 0);
