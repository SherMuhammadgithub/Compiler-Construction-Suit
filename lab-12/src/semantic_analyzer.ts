// Task 3 — Semantic Analyzer
// Walks the AST produced by the parser and drives the symbol table.
// Detects: duplicate declarations, use of undeclared variables/functions.

import {
  ProgramNode, VarDecl, SubprogramDecl, SubprogramHead,
  Statement, CompoundStmt, Expression, Parameter, TypeNode,
} from "./parser";

import {
  SymTable, SymbolEntry, SymType, Kind,
  beginScope, endScope, insertEntry, lookup, collectAllEntries,
} from "./symbol_table";

export interface SemanticError {
  line:    number;
  message: string;
}

// Extract the base (scalar) type name from any TypeNode.
// Arrays store their element type as another TypeNode; the grammar only
// allows standard types as element types, so we unwrap one level.
function baseType(t: TypeNode): SymType {
  if (t.kind === "StandardType") return t.name as SymType;
  if (t.element.kind === "StandardType") return t.element.name as SymType;
  return "integer"; // unreachable for valid Pascal subset
}

export class SemanticAnalyzer {
  private currentScope: SymTable | null = null;
  readonly errors: SemanticError[] = [];
  private _allEntries: SymbolEntry[] = [];

  analyze(program: ProgramNode): void {
    this.currentScope = beginScope(null);                        // global scope, level 0
    this.insert(program.name, "procedure", "void", program.line);

    for (const decl of program.declarations)   this.analyzeVarDecl(decl);
    for (const sub  of program.subprograms)    this.analyzeSubprogram(sub);

    this.analyzeCompound(program.body);

    this._allEntries  = collectAllEntries(this.currentScope);
    this.currentScope = endScope(this.currentScope!);            // prints global scope
  }

  get allEntries(): SymbolEntry[] { return this._allEntries; }

  // ── declarations ──────────────────────────────────────────────────────────

  private analyzeVarDecl(decl: VarDecl): void {
    if (decl.type.kind === "ArrayType") {
      const elemType = baseType(decl.type);
      const lo = Number(decl.type.lo);
      const hi = Number(decl.type.hi);
      for (const id of decl.ids) {
        this.insert(id, "array", elemType, decl.line, { arrayLo: lo, arrayHi: hi });
      }
    } else {
      const type = baseType(decl.type);
      for (const id of decl.ids) {
        this.insert(id, "variable", type, decl.line);
      }
    }
  }

  private analyzeSubprogram(sub: SubprogramDecl): void {
    const head = sub.head;

    // Insert the subprogram name into the ENCLOSING scope first
    if (head.kind === "FunctionHead") {
      const retType = baseType(head.returnType);
      this.insert(head.name, "function", retType, head.line, { returnType: retType });
    } else {
      this.insert(head.name, "procedure", "void", head.line);
    }

    // Open a fresh scope for the subprogram body
    this.currentScope = beginScope(this.currentScope);

    for (const param of head.params) this.analyzeParameter(param);
    for (const decl  of sub.declarations) this.analyzeVarDecl(decl);

    this.analyzeCompound(sub.body);

    this.currentScope = endScope(this.currentScope!);            // prints subprogram scope
  }

  private analyzeParameter(param: Parameter): void {
    const type = baseType(param.type);
    for (const id of param.ids) {
      this.insert(id, "parameter", type, param.line);
    }
  }

  // ── statements ────────────────────────────────────────────────────────────

  private analyzeCompound(stmt: CompoundStmt): void {
    for (const s of stmt.statements) this.analyzeStatement(s);
  }

  private analyzeStatement(stmt: Statement): void {
    switch (stmt.kind) {
      case "Compound":
        this.analyzeCompound(stmt);
        break;

      case "Assign":
        this.lookupOrError(stmt.target.name, stmt.line);
        if (stmt.target.index) this.analyzeExpr(stmt.target.index);
        this.analyzeExpr(stmt.value);
        break;

      case "ProcedureCall":
        this.lookupOrError(stmt.name, stmt.line);
        for (const arg of stmt.args) this.analyzeExpr(arg);
        break;

      case "If":
        this.analyzeExpr(stmt.cond);
        this.analyzeStatement(stmt.thenBranch);
        this.analyzeStatement(stmt.elseBranch);
        break;

      case "While":
        this.analyzeExpr(stmt.cond);
        this.analyzeStatement(stmt.body);
        break;
    }
  }

  // ── expressions ───────────────────────────────────────────────────────────

  private analyzeExpr(expr: Expression): void {
    switch (expr.kind) {
      case "Number": break;

      case "VarRef":
        this.lookupOrError(expr.name, expr.line);
        break;

      case "Call":
        this.lookupOrError(expr.name, expr.line);
        for (const arg of expr.args) this.analyzeExpr(arg);
        break;

      case "Binary":
        this.analyzeExpr(expr.left);
        this.analyzeExpr(expr.right);
        break;

      case "Unary":
        this.analyzeExpr(expr.operand);
        break;
    }
  }

  // ── helpers ───────────────────────────────────────────────────────────────

  private insert(
    name: string, kind: Kind, type: SymType, line: number,
    extras?: { arrayLo?: number; arrayHi?: number; returnType?: SymType },
  ): void {
    console.log(
      `[Scope ${this.currentScope!.scopeLevel}] insert ${name.padEnd(12)}: ${kind}, ${type}, line ${line}`,
    );
    const result = insertEntry(this.currentScope!, name, kind, type, line, extras);
    if (result === null) {
      const msg = `duplicate declaration '${name}'`;
      console.error(`ERROR line ${line}: ${msg}`);
      this.errors.push({ line, message: msg });
    }
  }

  private lookupOrError(name: string, line: number): SymbolEntry | null {
    const entry = lookup(this.currentScope, name);
    if (entry !== null) {
      console.log(
        `[Scope ${this.currentScope!.scopeLevel}] lookup ${name.padEnd(12)} -> found at scope ${entry.scopeLevel}`,
      );
      return entry;
    }
    const msg = `undeclared variable '${name}'`;
    console.error(`ERROR line ${line}: ${msg}`);
    this.errors.push({ line, message: msg });
    return null;
  }
}
