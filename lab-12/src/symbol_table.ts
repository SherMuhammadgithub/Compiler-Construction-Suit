// Symbol Table Manager — Tasks 1 & 2
// Hash table with separate chaining + stack-of-tables scope management.

export type Kind = "variable" | "function" | "procedure" | "parameter" | "array";
export type SymType = "integer" | "real" | "void";

export interface SymbolEntry {
  name:        string;
  kind:        Kind;
  type:        SymType;
  scopeLevel:  number;
  line:        number;
  arrayLo?:    number;
  arrayHi?:    number;
  returnType?: SymType;
  next:        SymbolEntry | null;  // chaining within same hash slot
}

export interface SymTable {
  slots:      Array<SymbolEntry | null>;
  scopeLevel: number;
  parent:     SymTable | null;
}

const TABLE_SIZE = 211;

// djb2 hash — better distribution than ASCII sum
export function hash(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) + h) + s.charCodeAt(i);
    h = h & 0x7fffffff;  // keep positive 31-bit int
  }
  return h % TABLE_SIZE;
}

export function createTable(parent: SymTable | null, level: number): SymTable {
  return {
    slots:      new Array<SymbolEntry | null>(TABLE_SIZE).fill(null),
    scopeLevel: level,
    parent,
  };
}

// Task 1 — insert into current scope only.
// Returns null if the name is already declared in this scope (duplicate).
export function insertEntry(
  t: SymTable,
  name: string,
  kind: Kind,
  type: SymType,
  line: number,
  extras?: { arrayLo?: number; arrayHi?: number; returnType?: SymType },
): SymbolEntry | null {
  if (lookupCurrent(t, name) !== null) return null;

  const h = hash(name);
  const entry: SymbolEntry = {
    name,
    kind,
    type,
    scopeLevel: t.scopeLevel,
    line,
    arrayLo:    extras?.arrayLo,
    arrayHi:    extras?.arrayHi,
    returnType: extras?.returnType,
    next:       t.slots[h],
  };
  t.slots[h] = entry;
  return entry;
}

// Task 1 — search only the current scope
export function lookupCurrent(t: SymTable, name: string): SymbolEntry | null {
  const h = hash(name);
  for (let e = t.slots[h]; e !== null; e = e.next) {
    if (e.name === name) return e;
  }
  return null;
}

// Task 2 — search from current scope outward through the parent chain
export function lookup(t: SymTable | null, name: string): SymbolEntry | null {
  const h = hash(name);
  let cur = t;
  while (cur !== null) {
    for (let e = cur.slots[h]; e !== null; e = e.next) {
      if (e.name === name) return e;
    }
    cur = cur.parent;
  }
  return null;
}

// Task 1 — remove a name from the current scope
export function deleteEntry(t: SymTable, name: string): void {
  const h = hash(name);
  let prev: SymbolEntry | null = null;
  let cur = t.slots[h];
  while (cur !== null) {
    if (cur.name === name) {
      if (prev === null) t.slots[h] = cur.next;
      else               prev.next  = cur.next;
      return;
    }
    prev = cur;
    cur  = cur.next;
  }
}

// Task 2 — push a new empty scope onto the stack
export function beginScope(current: SymTable | null): SymTable {
  const level = current === null ? 0 : current.scopeLevel + 1;
  const t = createTable(current, level);
  console.log(`[Scope ${level}] Enter`);
  return t;
}

// Task 2 — pop the top scope: print its contents then return the parent
export function endScope(current: SymTable): SymTable | null {
  console.log(`[Scope ${current.scopeLevel}] Exit, dump:`);
  printTable(current);
  return current.parent;
}

// Print all entries in one table (used by endScope)
export function printTable(t: SymTable): void {
  const entries = collectEntries(t);
  if (entries.length === 0) {
    console.log("  (empty)");
    return;
  }
  for (const e of entries) {
    let line = `  ${e.name} : ${e.kind}, ${e.type}, line ${e.line}`;
    if (e.kind === "array") line += ` [${e.arrayLo}..${e.arrayHi}]`;
    if (e.kind === "function" && e.returnType) line += ` -> ${e.returnType}`;
    console.log(line);
  }
}

// Print the entire scope stack from top to bottom
export function printAllScopes(t: SymTable | null): void {
  let cur = t;
  while (cur !== null) {
    console.log(`--- Scope ${cur.scopeLevel} ---`);
    printTable(cur);
    cur = cur.parent;
  }
}

// Collect all entries from a single table in insertion order (reverse chain order)
function collectEntries(t: SymTable): SymbolEntry[] {
  const entries: SymbolEntry[] = [];
  for (let i = 0; i < TABLE_SIZE; i++) {
    for (let e = t.slots[i]; e !== null; e = e.next) {
      entries.push(e);
    }
  }
  // Sort by line number so output is deterministic
  entries.sort((a, b) => a.line - b.line);
  return entries;
}

// Collect all entries across the entire scope stack (for pretty-print)
export function collectAllEntries(t: SymTable | null): SymbolEntry[] {
  const all: SymbolEntry[] = [];
  let cur = t;
  while (cur !== null) {
    all.push(...collectEntries(cur));
    cur = cur.parent;
  }
  all.sort((a, b) => a.line - b.line);
  return all;
}
