// Task 4 — Pretty-print the symbol table in tabular form.

import { SymbolEntry } from "./symbol_table";

export function prettyPrint(entries: SymbolEntry[]): void {
  if (entries.length === 0) {
    console.log("(symbol table is empty)");
    return;
  }

  // Build rows
  const headers = ["ID", "Name", "Kind", "Type", "Scope", "Line"];
  const rows: string[][] = entries.map((e, i) => [
    String(i + 1),
    e.name,
    e.kind,
    e.type,
    String(e.scopeLevel),
    String(e.line),
  ]);

  // Compute column widths
  const widths = headers.map((h, col) => {
    let max = h.length;
    for (const row of rows) max = Math.max(max, (row[col] ?? "").length);
    return max;
  });

  const sep = "+" + widths.map(w => "-".repeat(w + 2)).join("+") + "+";
  const fmt = (cells: string[]) =>
    "| " + cells.map((c, i) => c.padEnd(widths[i]!)).join(" | ") + " |";

  console.log("\n=== Symbol Table (all entries) ===");
  console.log(sep);
  console.log(fmt(headers));
  console.log(sep);
  for (const row of rows) console.log(fmt(row));
  console.log(sep);
}
