// Recursive-descent parser for the Pascal subset — based on lab-09.
// Modifications from lab-09: VarDecl, FunctionHead, ProcedureHead, and
// Parameter now carry a `line` field so the semantic analyzer can pass
// accurate line numbers to symbol table entries.

import { Lexer, Token, TokenType } from "./lexer";

// ---------- AST -----------------------------------------------------------

export interface ProgramNode {
  kind:         "Program";
  name:         string;
  line:         number;
  params:       string[];
  declarations: VarDecl[];
  subprograms:  SubprogramDecl[];
  body:         CompoundStmt;
}

export interface VarDecl {
  kind: "VarDecl";
  ids:  string[];
  type: TypeNode;
  line: number;    // line of the first identifier in the declaration
}

export interface Parameter {
  kind: "Parameter";
  ids:  string[];
  type: TypeNode;
  line: number;    // line of the first identifier in the parameter group
}

export type TypeNode =
  | { kind: "StandardType"; name: "integer" | "real" }
  | { kind: "ArrayType"; lo: string; hi: string; element: TypeNode };

export interface SubprogramDecl {
  kind:         "SubprogramDecl";
  head:         SubprogramHead;
  declarations: VarDecl[];
  body:         CompoundStmt;
}

export type SubprogramHead =
  | { kind: "FunctionHead";  name: string; line: number; params: Parameter[]; returnType: TypeNode }
  | { kind: "ProcedureHead"; name: string; line: number; params: Parameter[] };

export type Statement =
  | CompoundStmt
  | { kind: "Assign";        target: VariableRef; value: Expression; line: number }
  | { kind: "ProcedureCall"; name: string; args: Expression[]; line: number }
  | { kind: "If";            cond: Expression; thenBranch: Statement; elseBranch: Statement }
  | { kind: "While";         cond: Expression; body: Statement };

export interface CompoundStmt { kind: "Compound"; statements: Statement[]; }

export interface VariableRef { kind: "Var"; name: string; index?: Expression; }

export type Expression =
  | { kind: "Number"; value: string }
  | { kind: "VarRef"; name: string; line: number }
  | { kind: "Call";   name: string; args: Expression[]; line: number }
  | { kind: "Unary";  op: string; operand: Expression }
  | { kind: "Binary"; op: string; left: Expression; right: Expression };

// ---------- Errors --------------------------------------------------------

export class ParseError extends Error {
  constructor(message: string, public token: Token) {
    super(`Parse error at ${token.line}:${token.col}: ${message}`);
  }
}

// ---------- Parser --------------------------------------------------------

export class Parser {
  private pos = 0;

  constructor(private readonly tokens: Token[]) {}

  parse(): ProgramNode {
    const program = this.parseProgram();
    this.match(TokenType.DOT);
    this.expect(TokenType.EOF);
    return program;
  }

  // --- token helpers -------------------------------------------------------

  private peek(offset = 0): Token {
    return this.tokens[this.pos + offset] ?? this.tokens[this.tokens.length - 1]!;
  }

  private check(type: TokenType, value?: string): boolean {
    const t = this.peek();
    if (t.type !== type) return false;
    return value === undefined || t.value === value;
  }

  private match(type: TokenType, value?: string): Token | null {
    if (!this.check(type, value)) return null;
    return this.tokens[this.pos++]!;
  }

  private expect(type: TokenType, value?: string): Token {
    const t = this.match(type, value);
    if (t) return t;
    const got  = this.peek();
    const want = value !== undefined ? `'${value}'` : type;
    throw new ParseError(`expected ${want}, got '${got.value || got.type}'`, got);
  }

  // --- non-terminals -------------------------------------------------------

  private parseProgram(): ProgramNode {
    const progTok = this.expect(TokenType.PROGRAM);
    const nameTok = this.expect(TokenType.ID);
    this.expect(TokenType.LPAREN);
    const params = this.parseIdentifierList();
    this.expect(TokenType.RPAREN);
    this.expect(TokenType.SEMICOLON);
    const declarations = this.parseDeclarations();
    const subprograms  = this.parseSubprogramDeclarations();
    const body         = this.parseCompoundStatement();
    return {
      kind: "Program",
      name: nameTok.value,
      line: progTok.line,
      params,
      declarations,
      subprograms,
      body,
    };
  }

  // Returns plain string names (line captured at call site where needed)
  private parseIdentifierList(): string[] {
    const ids = [this.expect(TokenType.ID).value];
    while (this.match(TokenType.COMMA)) ids.push(this.expect(TokenType.ID).value);
    return ids;
  }

  // Like parseIdentifierList but also returns the line of the first id
  private parseIdentifierListWithLine(): { ids: string[]; line: number } {
    const first = this.expect(TokenType.ID);
    const ids   = [first.value];
    while (this.match(TokenType.COMMA)) ids.push(this.expect(TokenType.ID).value);
    return { ids, line: first.line };
  }

  private parseDeclarations(): VarDecl[] {
    const decls: VarDecl[] = [];
    let varTok: Token | null;
    while ((varTok = this.match(TokenType.VAR)) !== null) {
      const { ids, line } = this.parseIdentifierListWithLine();
      this.expect(TokenType.COLON);
      const type = this.parseType();
      this.expect(TokenType.SEMICOLON);
      decls.push({ kind: "VarDecl", ids, type, line });
    }
    return decls;
  }

  private parseType(): TypeNode {
    if (this.match(TokenType.ARRAY)) {
      this.expect(TokenType.LBRACKET);
      const lo = this.expect(TokenType.NUM).value;
      this.expect(TokenType.DOTDOT);
      const hi = this.expect(TokenType.NUM).value;
      this.expect(TokenType.RBRACKET);
      this.expect(TokenType.OF);
      const element = this.parseStandardType();
      return { kind: "ArrayType", lo, hi, element };
    }
    return this.parseStandardType();
  }

  private parseStandardType(): TypeNode {
    if (this.match(TokenType.INTEGER)) return { kind: "StandardType", name: "integer" };
    if (this.match(TokenType.REAL))    return { kind: "StandardType", name: "real" };
    throw new ParseError("expected 'integer' or 'real'", this.peek());
  }

  private parseSubprogramDeclarations(): SubprogramDecl[] {
    const subs: SubprogramDecl[] = [];
    while (this.check(TokenType.FUNCTION) || this.check(TokenType.PROCEDURE)) {
      subs.push(this.parseSubprogramDeclaration());
      this.expect(TokenType.SEMICOLON);
    }
    return subs;
  }

  private parseSubprogramDeclaration(): SubprogramDecl {
    const head         = this.parseSubprogramHead();
    const declarations = this.parseDeclarations();
    const body         = this.parseCompoundStatement();
    return { kind: "SubprogramDecl", head, declarations, body };
  }

  private parseSubprogramHead(): SubprogramHead {
    const funcTok = this.match(TokenType.FUNCTION);
    if (funcTok) {
      const nameTok  = this.expect(TokenType.ID);
      const params   = this.parseArguments();
      this.expect(TokenType.COLON);
      const returnType = this.parseStandardType();
      this.expect(TokenType.SEMICOLON);
      return { kind: "FunctionHead", name: nameTok.value, line: funcTok.line, params, returnType };
    }
    const procTok = this.expect(TokenType.PROCEDURE);
    const nameTok = this.expect(TokenType.ID);
    const params  = this.parseArguments();
    this.expect(TokenType.SEMICOLON);
    return { kind: "ProcedureHead", name: nameTok.value, line: procTok.line, params };
  }

  private parseArguments(): Parameter[] {
    if (!this.match(TokenType.LPAREN)) return [];
    const params = this.parseParameterList();
    this.expect(TokenType.RPAREN);
    return params;
  }

  private parseParameterList(): Parameter[] {
    const params = [this.parseOneParameterGroup()];
    while (this.match(TokenType.SEMICOLON)) params.push(this.parseOneParameterGroup());
    return params;
  }

  private parseOneParameterGroup(): Parameter {
    const { ids, line } = this.parseIdentifierListWithLine();
    this.expect(TokenType.COLON);
    const type = this.parseType();
    return { kind: "Parameter", ids, type, line };
  }

  private parseCompoundStatement(): CompoundStmt {
    this.expect(TokenType.BEGIN);
    const statements = this.parseOptionalStatements();
    this.expect(TokenType.END);
    return { kind: "Compound", statements };
  }

  private parseOptionalStatements(): Statement[] {
    if (this.check(TokenType.END)) return [];
    return this.parseStatementList();
  }

  private parseStatementList(): Statement[] {
    const stmts = [this.parseStatement()];
    while (this.match(TokenType.SEMICOLON)) stmts.push(this.parseStatement());
    return stmts;
  }

  private parseStatement(): Statement {
    if (this.check(TokenType.BEGIN)) return this.parseCompoundStatement();

    if (this.match(TokenType.IF)) {
      const cond       = this.parseExpression();
      this.expect(TokenType.THEN);
      const thenBranch = this.parseStatement();
      this.expect(TokenType.ELSE);
      const elseBranch = this.parseStatement();
      return { kind: "If", cond, thenBranch, elseBranch };
    }

    if (this.match(TokenType.WHILE)) {
      const cond = this.parseExpression();
      this.expect(TokenType.DO);
      const body = this.parseStatement();
      return { kind: "While", cond, body };
    }

    const idTok = this.expect(TokenType.ID);
    return this.parseStatementTail(idTok.value, idTok.line);
  }

  private parseStatementTail(id: string, line: number): Statement {
    if (this.match(TokenType.ASSIGNOP)) {
      const value = this.parseExpression();
      return { kind: "Assign", target: { kind: "Var", name: id }, value, line };
    }
    if (this.match(TokenType.LBRACKET)) {
      const index = this.parseExpression();
      this.expect(TokenType.RBRACKET);
      this.expect(TokenType.ASSIGNOP);
      const value = this.parseExpression();
      return { kind: "Assign", target: { kind: "Var", name: id, index }, value, line };
    }
    if (this.match(TokenType.LPAREN)) {
      const args = this.parseExpressionList();
      this.expect(TokenType.RPAREN);
      return { kind: "ProcedureCall", name: id, args, line };
    }
    return { kind: "ProcedureCall", name: id, args: [], line };
  }

  private parseExpressionList(): Expression[] {
    const exprs = [this.parseExpression()];
    while (this.match(TokenType.COMMA)) exprs.push(this.parseExpression());
    return exprs;
  }

  private parseExpression(): Expression {
    const left = this.parseSimpleExpression();
    if (this.check(TokenType.RELOP)) {
      const op = this.peek().value;
      this.pos++;
      const right = this.parseSimpleExpression();
      return { kind: "Binary", op, left, right };
    }
    return left;
  }

  private parseSimpleExpression(): Expression {
    let signOp: string | null = null;
    if (this.check(TokenType.ADDOP) && (this.peek().value === "+" || this.peek().value === "-")) {
      signOp = this.peek().value;
      this.pos++;
    }
    let result: Expression = this.parseTerm();
    if (signOp !== null) result = { kind: "Unary", op: signOp, operand: result };

    while (this.check(TokenType.ADDOP)) {
      const op = this.peek().value;
      this.pos++;
      result = { kind: "Binary", op, left: result, right: this.parseTerm() };
    }
    return result;
  }

  private parseTerm(): Expression {
    let result = this.parseFactor();
    while (this.check(TokenType.MULOP)) {
      const op = this.peek().value;
      this.pos++;
      result = { kind: "Binary", op, left: result, right: this.parseFactor() };
    }
    return result;
  }

  private parseFactor(): Expression {
    if (this.match(TokenType.NOT)) {
      return { kind: "Unary", op: "not", operand: this.parseFactor() };
    }
    if (this.match(TokenType.LPAREN)) {
      const e = this.parseExpression();
      this.expect(TokenType.RPAREN);
      return e;
    }
    const num = this.match(TokenType.NUM);
    if (num) return { kind: "Number", value: num.value };

    const idTok = this.expect(TokenType.ID);
    if (this.match(TokenType.LPAREN)) {
      const args = this.parseExpressionList();
      this.expect(TokenType.RPAREN);
      return { kind: "Call", name: idTok.value, args, line: idTok.line };
    }
    return { kind: "VarRef", name: idTok.value, line: idTok.line };
  }
}

export function parse(source: string): ProgramNode {
  const tokens = new Lexer(source).tokenize();
  return new Parser(tokens).parse();
}
