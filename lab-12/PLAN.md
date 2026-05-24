# Lab 12 — Symbol Table Manager: Implementation Plan

**Language:** TypeScript (same as lab-09)  
**Base:** Reuses `lexer.ts` and `parser.ts` from lab-09 as-is.  
**Strategy:** The lab-09 parser already builds a full AST. Instead of modifying the parser inline,
we write a separate **SemanticAnalyzer** that walks the AST and drives the symbol table. This is
cleaner and keeps each concern in its own file.

---

## Folder Layout

```
lab-12/
├── src/
│   ├── symbol_table.ts       # SymbolEntry + SymTable + all operations (Tasks 1 & 2)
│   ├── semantic_analyzer.ts  # AST walker — calls symbol table at right points (Task 3)
│   ├── pretty_print.ts       # Tabular dump of the scope stack (Task 4)
│   └── index.ts              # Entry point: source → lex → parse → analyze → print
├── test/
│   ├── test01_valid.pas          # Valid program — no errors expected
│   ├── test02_duplicate.pas      # Duplicate variable declaration
│   ├── test03_undeclared.pas     # Use of undeclared variable
│   ├── test04_nested_scopes.pas  # Nested function with shadowing
│   └── test05_mixed.pas          # Mix of valid + both errors
├── output/                   # One .txt per test case (generated at runtime)
├── report.pdf                # 1-2 page test report (written after testing)
├── package.json
├── tsconfig.json
├── Makefile
└── README.md
```

---

## File-by-File Implementation Plan

---

### Step 1 — `src/symbol_table.ts` (Tasks 1 & 2)

This is the core module. Everything else depends on it.

#### 1a. Types and constants

```
TABLE_SIZE = 211   (prime, reduces clustering)

Kind = "variable" | "function" | "procedure" | "parameter" | "array"
Type = "integer" | "real" | "void"

interface SymbolEntry {
  name:        string
  kind:        Kind
  type:        Type
  scopeLevel:  number
  line:        number
  arrayLo?:    number   // only for kind="array"
  arrayHi?:    number
  returnType?: Type     // only for kind="function"
  next:        SymbolEntry | null   // chaining in same hash slot
}

interface SymTable {
  slots:      Array<SymbolEntry | null>   // length = TABLE_SIZE
  scopeLevel: number
  parent:     SymTable | null
}
```

#### 1b. Hash function — djb2

```
hash(s: string): number
  h = 5381
  for each char c in s:
    h = ((h << 5) + h) + charCode(c)
  return h % TABLE_SIZE
```

#### 1c. Operations to implement

| Function | Signature | Behaviour |
|---|---|---|
| `createTable` | `(parent, level) → SymTable` | Allocates a new table (Task 2) |
| `insertEntry` | `(t, name, kind, type, line, extras?) → SymbolEntry \| null` | Returns null on duplicate |
| `lookupCurrent` | `(t, name) → SymbolEntry \| null` | Searches only current scope |
| `lookup` | `(t, name) → SymbolEntry \| null` | Searches current → parent chain |
| `deleteEntry` | `(t, name) → void` | Removes from current scope |
| `beginScope` | `(current) → SymTable` | Pushes new empty table |
| `endScope` | `(current) → SymTable` | Prints + discards top, returns parent |
| `printTable` | `(t) → void` | Dumps one table's entries |
| `printAllScopes` | `(t) → void` | Dumps entire scope stack |

**Task 1 test (in index.ts / a driver):**  
- 10 inserts, 5 lookups (some missing), 3 deletes — single scope.

**Task 2 test:**  
- Three nested scopes. Inner `x` hides outer `x`. Confirm lookup finds the inner one.

---

### Step 2 — `src/semantic_analyzer.ts` (Task 3)

Imports lab-09's `Lexer`, `Parser`, and all AST types.  
Imports `symbol_table.ts` operations.

#### Walk order and symbol table calls

```
analyzeProgram(node: ProgramNode):
  currentScope = beginScope(null)          // global scope, level 0
  insertEntry(currentScope, node.name, "procedure", "void", 1)
  for each VarDecl in node.declarations:
    analyzeVarDecl(decl)
  for each SubprogramDecl in node.subprograms:
    analyzeSubprogram(sub)
  analyzeCompound(node.body)
  endScope(currentScope)                   // prints global scope

analyzeVarDecl(decl: VarDecl):
  for each id in decl.ids:
    if type is ArrayType:
      insertEntry(current, id, "array", element.name, line, {lo, hi})
    else:
      insertEntry(current, id, "variable", type.name, line)
    → if insertEntry returns null: ERROR "duplicate declaration 'id'"

analyzeSubprogram(sub: SubprogramDecl):
  head = sub.head
  if FunctionHead:
    insertEntry(current, head.name, "function", head.returnType.name, line)
  else:
    insertEntry(current, head.name, "procedure", "void", line)
  → duplicate check same as above

  currentScope = beginScope(current)       // new scope for subprogram body
  for each Parameter group in head.params:
    for each id in group.ids:
      insertEntry(current, id, "parameter", group.type.name, line)
  for each VarDecl in sub.declarations:
    analyzeVarDecl(decl)
  analyzeCompound(sub.body)
  currentScope = endScope(currentScope)    // prints subprogram scope

analyzeCompound(stmt: CompoundStmt):
  for each statement: analyzeStatement(stmt)

analyzeStatement(stmt):
  Assign   → lookupOrError(target.name); analyzeExpr(value)
  ProcCall → lookupOrError(name); for each arg: analyzeExpr(arg)
  If       → analyzeExpr(cond); analyzeStatement(then); analyzeStatement(else)
  While    → analyzeExpr(cond); analyzeStatement(body)
  Compound → analyzeCompound(stmt)

analyzeExpr(expr):
  VarRef  → lookupOrError(name)
  Call    → lookupOrError(name); for each arg: analyzeExpr(arg)
  Binary  → analyzeExpr(left); analyzeExpr(right)
  Unary   → analyzeExpr(operand)
  Number  → nothing

lookupOrError(name, line):
  entry = lookup(currentScope, name)
  if entry == null: ERROR "undeclared variable 'name' at line N"
```

**Errors the compiler must report:**
1. `ERROR line N: duplicate declaration 'x'`
2. `ERROR line N: undeclared variable 'x'`

Errors are printed to stdout but analysis continues (no hard crash) so all errors in a program are reported.

---

### Step 3 — `src/pretty_print.ts` (Task 4)

Collect all entries from the entire scope stack into one flat list, then print:

```
+----+----------+-----------+---------+-------+------+
| ID | Name     | Kind      | Type    | Scope | Line |
+----+----------+-----------+---------+-------+------+
|  1 | myProg   | procedure | void    |     0 |    1 |
|  2 | x        | variable  | integer |     1 |    3 |
|  3 | compute  | function  | real    |     1 |    8 |
|  4 | n        | parameter | integer |     2 |    8 |
+----+----------+-----------+---------+-------+------+
```

Column widths are computed dynamically from content.  
Called once after full analysis is complete.

---

### Step 4 — `src/index.ts` (Entry Point)

```
1. Read source file from command line: process.argv[2]
2. Lex: new Lexer(source).tokenize()
3. Parse: new Parser(tokens).parse()         (from lab-09)
4. Analyze: new SemanticAnalyzer().analyze(ast)
   → prints scope dumps as each scope closes
   → prints all errors inline
5. Pretty print: prettyPrint(analyzer.allEntries)
6. Exit with code 1 if any errors were found, 0 otherwise
```

---

### Step 5 — Test Files in `test/`

| File | What it tests |
|---|---|
| `test01_valid.pas` | Clean program — all variables declared, no duplicates |
| `test02_duplicate.pas` | Same variable declared twice in same scope |
| `test03_undeclared.pas` | Variable used in expression without prior declaration |
| `test04_nested_scopes.pas` | Function with a local `x` that shadows the outer `x` |
| `test05_mixed.pas` | Valid parts + duplicate + undeclared in the same program |

Each test is run with `npx ts-node src/index.ts test/testNN.pas > output/testNN.txt`.

---

### Step 6 — Supporting Files

**`package.json`** — copy from lab-09, update name to `lab-12`.  
**`tsconfig.json`** — copy from lab-09 (strict mode, target ES2020).  
**`Makefile`** — targets: `build`, `test`, `clean`.  
**`README.md`** — build and run instructions.

---

## Implementation Order (Sequential)

1. `symbol_table.ts` — Task 1 (hash table, single scope)
2. Extend `symbol_table.ts` — Task 2 (beginScope / endScope / scope stack)
3. `semantic_analyzer.ts` — Task 3 (AST walker + error detection)
4. `pretty_print.ts` — Task 4 (tabular output)
5. `index.ts` — wire everything together
6. Create 5 `.pas` test files, run them, save output
7. Write `report.pdf`

---

## Key Design Decisions

- **No parser modification.** The AST from lab-09 is walked post-parse. This keeps the parser clean and makes the semantic pass independently testable.
- **Error recovery.** Errors are collected in an array and printed at the end (or inline), but analysis does not stop on first error.
- **Scope dump on `endScope`.** Every time a scope closes, its contents are printed immediately (before being freed), matching the expected output format in the lab PDF.
- **djb2 hash with TABLE_SIZE=211.** Prime size reduces clustering; djb2 is better than ASCII sum.
- **Array bounds stored in entry.** `arrayLo` and `arrayHi` fields on `SymbolEntry` so the pretty-printer can display them.
