// Recursive-descent parser for the LL(1)-friendly transformed grammar in
// subset_pascal_cfg_transformed.md.
//
// Each non-terminal maps to one private method. Iterative loops replace the
// primed tail non-terminals introduced by left-recursion elimination
// (identifier_list', declarations', statement_list', etc.).

// --- Lexer wiring is disabled for this lab. We feed tokens directly. ---
// import { Lexer, Token, TokenType } from "./lexer";

// ---------- Tokens (normally produced by the lexer) ----------------------
// Token / TokenType are inlined here so the parser is fully self-contained
// and the demo can hand-build a Token[] without depending on lexer.ts.

export enum TokenType {
  // Reserved keywords
  PROGRAM = "PROGRAM",
  VAR = "VAR",
  ARRAY = "ARRAY",
  OF = "OF",
  INTEGER = "INTEGER",
  REAL = "REAL",
  FUNCTION = "FUNCTION",
  PROCEDURE = "PROCEDURE",
  BEGIN = "BEGIN",
  END = "END",
  IF = "IF",
  THEN = "THEN",
  ELSE = "ELSE",
  WHILE = "WHILE",
  DO = "DO",
  NOT = "NOT",

  // Lexical categories
  ID = "ID",
  NUM = "NUM",

  // Operator categories (value carries the actual lexeme: '+', '<=', 'or', ...)
  RELOP = "RELOP",       // =, <>, <, <=, >, >=
  ADDOP = "ADDOP",       // +, -, or
  MULOP = "MULOP",       // *, /, div, mod, and
  ASSIGNOP = "ASSIGNOP", // :=

  // Punctuation
  LPAREN = "LPAREN",
  RPAREN = "RPAREN",
  LBRACKET = "LBRACKET",
  RBRACKET = "RBRACKET",
  COMMA = "COMMA",
  SEMICOLON = "SEMICOLON",
  COLON = "COLON",
  DOT = "DOT",
  DOTDOT = "DOTDOT",

  EOF = "EOF",
}

export interface Token {
  type: TokenType;
  value: string;
  line: number;
  col: number;
}

// ---------- AST -----------------------------------------------------------

export interface ProgramNode {
  kind: "Program";
  name: string;
  params: string[];
  declarations: VarDecl[];
  subprograms: SubprogramDecl[];
  body: CompoundStmt;
}

export interface VarDecl   { kind: "VarDecl"; ids: string[]; type: TypeNode; }
export interface Parameter { kind: "Parameter"; ids: string[]; type: TypeNode; }

export type TypeNode =
  | { kind: "StandardType"; name: "integer" | "real" }
  | { kind: "ArrayType"; lo: string; hi: string; element: TypeNode };

export interface SubprogramDecl {
  kind: "SubprogramDecl";
  head: SubprogramHead;
  declarations: VarDecl[];
  body: CompoundStmt;
}

export type SubprogramHead =
  | { kind: "FunctionHead";  name: string; params: Parameter[]; returnType: TypeNode }
  | { kind: "ProcedureHead"; name: string; params: Parameter[] };

export type Statement =
  | CompoundStmt
  | { kind: "Assign"; target: VariableRef; value: Expression }
  | { kind: "ProcedureCall"; name: string; args: Expression[] }
  | { kind: "If"; cond: Expression; thenBranch: Statement; elseBranch: Statement }
  | { kind: "While"; cond: Expression; body: Statement };

export interface CompoundStmt { kind: "Compound"; statements: Statement[]; }

export interface VariableRef { kind: "Var"; name: string; index?: Expression; }

export type Expression =
  | { kind: "Number"; value: string }
  | { kind: "VarRef"; name: string }
  | { kind: "Call";   name: string; args: Expression[] }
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
  private tokens: Token[];

  // Lexer-based input is disabled for this lab; parser only accepts a Token[].
  // constructor(input: string | Token[]) {
  //   this.tokens = typeof input === "string" ? new Lexer(input).tokenize() : input;
  // }
  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  parse(): ProgramNode {
    const program = this.parseProgram();
    // The grammar omits the conventional final '.', but Section A.4 mentions it.
    // Accept it optionally to stay faithful to real Pascal source.
    this.match(TokenType.DOT);
    this.expect(TokenType.EOF);
    return program;
  }

  // --- token helpers -----------------------------------------------------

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
    const t = this.peek();
    this.pos++;
    return t;
  }

  private expect(type: TokenType, value?: string): Token {
    const t = this.match(type, value);
    if (t) return t;
    const got = this.peek();
    const want = value !== undefined ? `'${value}'` : type;
    throw new ParseError(`expected ${want}, got '${got.value || got.type}'`, got);
  }

  // --- non-terminals -----------------------------------------------------

  // program → program id ( identifier_list ) ; declarations subprogram_declarations compound_statement
  private parseProgram(): ProgramNode {
    this.expect(TokenType.PROGRAM);
    const name = this.expect(TokenType.ID).value;
    this.expect(TokenType.LPAREN);
    const params = this.parseIdentifierList();
    this.expect(TokenType.RPAREN);
    this.expect(TokenType.SEMICOLON);
    const declarations = this.parseDeclarations();
    const subprograms = this.parseSubprogramDeclarations();
    const body = this.parseCompoundStatement();
    return { kind: "Program", name, params, declarations, subprograms, body };
  }

  // identifier_list  → id identifier_list'
  // identifier_list' → , id identifier_list' | ε
  private parseIdentifierList(): string[] {
    const ids = [this.expect(TokenType.ID).value];
    while (this.match(TokenType.COMMA)) {
      ids.push(this.expect(TokenType.ID).value);
    }
    return ids;
  }

  // declarations  → declarations'
  // declarations' → var identifier_list : type ; declarations' | ε
  private parseDeclarations(): VarDecl[] {
    const decls: VarDecl[] = [];
    while (this.match(TokenType.VAR)) {
      const ids = this.parseIdentifierList();
      this.expect(TokenType.COLON);
      const type = this.parseType();
      this.expect(TokenType.SEMICOLON);
      decls.push({ kind: "VarDecl", ids, type });
    }
    return decls;
  }

  // type → standard_type | array [ num .. num ] of standard_type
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

  // standard_type → integer | real
  private parseStandardType(): TypeNode {
    if (this.match(TokenType.INTEGER)) return { kind: "StandardType", name: "integer" };
    if (this.match(TokenType.REAL))    return { kind: "StandardType", name: "real" };
    throw new ParseError("expected 'integer' or 'real'", this.peek());
  }

  // subprogram_declarations  → subprogram_declarations'
  // subprogram_declarations' → subprogram_declaration ; subprogram_declarations' | ε
  private parseSubprogramDeclarations(): SubprogramDecl[] {
    const subs: SubprogramDecl[] = [];
    while (this.check(TokenType.FUNCTION) || this.check(TokenType.PROCEDURE)) {
      subs.push(this.parseSubprogramDeclaration());
      this.expect(TokenType.SEMICOLON);
    }
    return subs;
  }

  // subprogram_declaration → subprogram_head declarations compound_statement
  private parseSubprogramDeclaration(): SubprogramDecl {
    const head = this.parseSubprogramHead();
    const declarations = this.parseDeclarations();
    const body = this.parseCompoundStatement();
    return { kind: "SubprogramDecl", head, declarations, body };
  }

  // subprogram_head → function id arguments : standard_type ;
  //                 | procedure id arguments ;
  private parseSubprogramHead(): SubprogramHead {
    if (this.match(TokenType.FUNCTION)) {
      const name = this.expect(TokenType.ID).value;
      const params = this.parseArguments();
      this.expect(TokenType.COLON);
      const returnType = this.parseStandardType();
      this.expect(TokenType.SEMICOLON);
      return { kind: "FunctionHead", name, params, returnType };
    }
    this.expect(TokenType.PROCEDURE);
    const name = this.expect(TokenType.ID).value;
    const params = this.parseArguments();
    this.expect(TokenType.SEMICOLON);
    return { kind: "ProcedureHead", name, params };
  }

  // arguments → ( parameter_list ) | ε
  private parseArguments(): Parameter[] {
    if (!this.match(TokenType.LPAREN)) return [];
    const params = this.parseParameterList();
    this.expect(TokenType.RPAREN);
    return params;
  }

  // parameter_list  → identifier_list : type parameter_list'
  // parameter_list' → ; identifier_list : type parameter_list' | ε
  private parseParameterList(): Parameter[] {
    const params: Parameter[] = [this.parseOneParameterGroup()];
    while (this.match(TokenType.SEMICOLON)) {
      params.push(this.parseOneParameterGroup());
    }
    return params;
  }

  private parseOneParameterGroup(): Parameter {
    const ids = this.parseIdentifierList();
    this.expect(TokenType.COLON);
    const type = this.parseType();
    return { kind: "Parameter", ids, type };
  }

  // compound_statement → begin optional_statements end
  private parseCompoundStatement(): CompoundStmt {
    this.expect(TokenType.BEGIN);
    const statements = this.parseOptionalStatements();
    this.expect(TokenType.END);
    return { kind: "Compound", statements };
  }

  // optional_statements → statement_list | ε
  private parseOptionalStatements(): Statement[] {
    if (this.check(TokenType.END)) return [];
    return this.parseStatementList();
  }

  // statement_list  → statement statement_list'
  // statement_list' → ; statement statement_list' | ε
  private parseStatementList(): Statement[] {
    const stmts: Statement[] = [this.parseStatement()];
    while (this.match(TokenType.SEMICOLON)) {
      stmts.push(this.parseStatement());
    }
    return stmts;
  }

  // statement → id statement_tail
  //           | compound_statement
  //           | if expression then statement else statement
  //           | while expression do statement
  private parseStatement(): Statement {
    if (this.check(TokenType.BEGIN)) return this.parseCompoundStatement();

    if (this.match(TokenType.IF)) {
      const cond = this.parseExpression();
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

    const id = this.expect(TokenType.ID).value;
    return this.parseStatementTail(id);
  }

  // statement_tail → assignop expression
  //                | [ expression ] assignop expression
  //                | ( expression_list )
  //                | ε
  private parseStatementTail(id: string): Statement {
    if (this.match(TokenType.ASSIGNOP)) {
      const value = this.parseExpression();
      return { kind: "Assign", target: { kind: "Var", name: id }, value };
    }
    if (this.match(TokenType.LBRACKET)) {
      const index = this.parseExpression();
      this.expect(TokenType.RBRACKET);
      this.expect(TokenType.ASSIGNOP);
      const value = this.parseExpression();
      return { kind: "Assign", target: { kind: "Var", name: id, index }, value };
    }
    if (this.match(TokenType.LPAREN)) {
      const args = this.parseExpressionList();
      this.expect(TokenType.RPAREN);
      return { kind: "ProcedureCall", name: id, args };
    }
    return { kind: "ProcedureCall", name: id, args: [] };
  }

  // expression_list  → expression expression_list'
  // expression_list' → , expression expression_list' | ε
  private parseExpressionList(): Expression[] {
    const exprs = [this.parseExpression()];
    while (this.match(TokenType.COMMA)) {
      exprs.push(this.parseExpression());
    }
    return exprs;
  }

  // expression  → simple_expression expression'
  // expression' → relop simple_expression | ε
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

  // simple_expression  → term simple_expression' | sign term simple_expression'
  // simple_expression' → addop term simple_expression' | ε
  // sign → + | -    (i.e. an ADDOP whose value is + or -)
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
      const right = this.parseTerm();
      result = { kind: "Binary", op, left: result, right };
    }
    return result;
  }

  // term  → factor term'
  // term' → mulop factor term' | ε
  private parseTerm(): Expression {
    let result = this.parseFactor();
    while (this.check(TokenType.MULOP)) {
      const op = this.peek().value;
      this.pos++;
      const right = this.parseFactor();
      result = { kind: "Binary", op, left: result, right };
    }
    return result;
  }

  // factor  → id factor' | num | ( expression ) | not factor
  // factor' → ( expression_list ) | ε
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

    const id = this.expect(TokenType.ID).value;
    if (this.match(TokenType.LPAREN)) {
      const args = this.parseExpressionList();
      this.expect(TokenType.RPAREN);
      return { kind: "Call", name: id, args };
    }
    return { kind: "VarRef", name: id };
  }
}

// Convenience entry point. (String-input form needs the lexer; disabled for this lab.)
// export function parse(source: string): ProgramNode {
//   return new Parser(source).parse();
// }
export function parse(tokens: Token[]): ProgramNode {
  return new Parser(tokens).parse();
}
