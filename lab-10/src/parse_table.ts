// LL(1) Parse Table construction.
//
// For each production A → α:
//   For each terminal a ∈ FIRST(α) \ {ε}: M[A, a] = A → α
//   If ε ∈ FIRST(α): for each b ∈ FOLLOW(A): M[A, b] = A → α

import {
  Production, PRODUCTIONS, EPSILON, END_MARKER,
  isNonTerminal, getNonTerminals,
  computeFirstSets, computeFollowSets, firstOfString,
} from "./grammar";

// ParseTable[non-terminal][terminal] = Production to apply
export type ParseTable = Map<string, Map<string, Production>>;

export interface TableResult {
  table:      ParseTable;
  firstSets:  Map<string, Set<string>>;
  followSets: Map<string, Set<string>>;
  conflicts:  string[];
}

export function buildParseTable(
  productions: Production[] = PRODUCTIONS
): TableResult {
  const firstSets  = computeFirstSets(productions);
  const followSets = computeFollowSets(productions, firstSets, "program");
  const table: ParseTable = new Map();
  const conflicts: string[] = [];

  // Init one row per non-terminal
  for (const nt of getNonTerminals()) table.set(nt, new Map());

  for (const prod of productions) {
    const row = table.get(prod.lhs)!;
    const firstRhs = firstOfString(prod.rhs, firstSets);

    // Rule: for each a ∈ FIRST(rhs) \ {ε}
    for (const a of firstRhs) {
      if (a === EPSILON) continue;
      if (row.has(a)) {
        const existing = row.get(a)!;
        conflicts.push(
          `Conflict M[${prod.lhs}, ${a}]: ` +
          `production ${existing.id} vs ${prod.id}`
        );
      } else {
        row.set(a, prod);
      }
    }

    // Rule: if ε ∈ FIRST(rhs), for each b ∈ FOLLOW(lhs)
    if (firstRhs.has(EPSILON)) {
      const followLhs = followSets.get(prod.lhs)!;
      for (const b of followLhs) {
        if (row.has(b)) {
          const existing = row.get(b)!;
          conflicts.push(
            `Conflict M[${prod.lhs}, ${b}]: ` +
            `production ${existing.id} vs ${prod.id}`
          );
        } else {
          row.set(b, prod);
        }
      }
    }
  }

  return { table, firstSets, followSets, conflicts };
}

// Pretty-print a production
export function fmtProduction(prod: Production): string {
  const rhs = prod.rhs.length === 0 ? EPSILON : prod.rhs.join(" ");
  return `${prod.lhs} → ${rhs}`;
}
