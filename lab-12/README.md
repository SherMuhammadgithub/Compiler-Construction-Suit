# CS-471L Lab 12 — Symbol Table Manager

Symbol Table Manager for a subset of Pascal. Built on top of the recursive-descent
parser from Lab 09.

## Build

```
npm install
npx tsc
```

## Run

```
npx ts-node src/index.ts <source-file.pas>
```

Exit code 0 = no errors. Exit code 1 = parse or semantic errors found.

## Test

Run all five test cases:

```
npx ts-node src/index.ts test/test01_valid.pas
npx ts-node src/index.ts test/test02_duplicate.pas
npx ts-node src/index.ts test/test03_undeclared.pas
npx ts-node src/index.ts test/test04_nested_scopes.pas
npx ts-node src/index.ts test/test05_mixed.pas
```

## Project Layout

```
src/
  lexer.ts             Tokenizer (from Lab 09)
  parser.ts            Recursive-descent parser — builds AST with line numbers
  symbol_table.ts      Hash table + scope stack (Tasks 1 & 2)
  semantic_analyzer.ts AST walker — inserts/looks up symbols (Task 3)
  pretty_print.ts      Tabular dump of all symbol table entries (Task 4)
  index.ts             Entry point: lex -> parse -> analyze -> pretty-print

test/
  test01_valid.pas         Valid program — no errors
  test02_duplicate.pas     Duplicate variable declaration
  test03_undeclared.pas    Use of undeclared variable
  test04_nested_scopes.pas Nested function with variable shadowing
  test05_mixed.pas         Both errors in one program

output/                    Generated output files (one per test)
```

## Design Notes

- **Hash table**: djb2 hash, size 211 (prime), separate chaining for collisions.
- **Scope management**: stack of hash tables (Design A from the lab manual).
  Each `beginScope` pushes a new table; `endScope` prints the scope contents
  then pops it.
- **No parser modification** for semantic analysis: the AST is walked by a
  separate `SemanticAnalyzer` pass, keeping parsing and semantics independent.
- **Error recovery**: analysis continues after an error so all errors in a
  program are reported in one run.
