// Lexer for the subset of Pascal described in subset_pascal_cfg.md.
// Produces a flat token stream consumed by the recursive-descent parser.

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

const KEYWORDS: Record<string, { type: TokenType; value: string }> = {
  program:   { type: TokenType.PROGRAM,   value: "program" },
  var:       { type: TokenType.VAR,       value: "var" },
  array:     { type: TokenType.ARRAY,     value: "array" },
  of:        { type: TokenType.OF,        value: "of" },
  integer:   { type: TokenType.INTEGER,   value: "integer" },
  real:      { type: TokenType.REAL,      value: "real" },
  function:  { type: TokenType.FUNCTION,  value: "function" },
  procedure: { type: TokenType.PROCEDURE, value: "procedure" },
  begin:     { type: TokenType.BEGIN,     value: "begin" },
  end:       { type: TokenType.END,       value: "end" },
  if:        { type: TokenType.IF,        value: "if" },
  then:      { type: TokenType.THEN,      value: "then" },
  else:      { type: TokenType.ELSE,      value: "else" },
  while:     { type: TokenType.WHILE,     value: "while" },
  do:        { type: TokenType.DO,        value: "do" },
  not:       { type: TokenType.NOT,       value: "not" },
  // 'or' is an addop, 'div'/'mod'/'and' are mulops — surfaced as operator tokens
  or:  { type: TokenType.ADDOP, value: "or" },
  div: { type: TokenType.MULOP, value: "div" },
  mod: { type: TokenType.MULOP, value: "mod" },
  and: { type: TokenType.MULOP, value: "and" },
};

export class LexError extends Error {
  constructor(message: string, public line: number, public col: number) {
    super(`Lex error at ${line}:${col}: ${message}`);
  }
}

export class Lexer {
  private pos = 0;
  private line = 1;
  private col = 1;

  constructor(private readonly src: string) {}

  tokenize(): Token[] {
    const out: Token[] = [];
    while (true) {
      const t = this.nextToken();
      out.push(t);
      if (t.type === TokenType.EOF) return out;
    }
  }

  private peek(offset = 0): string {
    return this.src[this.pos + offset] ?? "";
  }

  private advance(): string {
    const ch = this.src[this.pos++]!;
    if (ch === "\n") { this.line++; this.col = 1; }
    else             { this.col++; }
    return ch;
  }

  private eof(): boolean {
    return this.pos >= this.src.length;
  }

  private skipTrivia(): void {
    while (!this.eof()) {
      const ch = this.peek();
      if (ch === " " || ch === "\t" || ch === "\r" || ch === "\n") {
        this.advance();
      } else if (ch === "{") {
        // Comment runs until the matching '}'. Nested '{' is forbidden.
        const startLine = this.line, startCol = this.col;
        this.advance();
        while (!this.eof() && this.peek() !== "}") {
          if (this.peek() === "{") {
            throw new LexError("'{' not allowed inside a comment", this.line, this.col);
          }
          this.advance();
        }
        if (this.eof()) throw new LexError("unterminated comment", startLine, startCol);
        this.advance(); // consume '}'
      } else {
        return;
      }
    }
  }

  private nextToken(): Token {
    this.skipTrivia();
    if (this.eof()) {
      return { type: TokenType.EOF, value: "", line: this.line, col: this.col };
    }

    const startLine = this.line, startCol = this.col;
    const ch = this.peek();

    if (isLetter(ch)) return this.readWord(startLine, startCol);
    if (isDigit(ch))  return this.readNumber(startLine, startCol);

    // Single- and multi-character operators / punctuation
    switch (ch) {
      case "(": this.advance(); return tok(TokenType.LPAREN,    "(", startLine, startCol);
      case ")": this.advance(); return tok(TokenType.RPAREN,    ")", startLine, startCol);
      case "[": this.advance(); return tok(TokenType.LBRACKET,  "[", startLine, startCol);
      case "]": this.advance(); return tok(TokenType.RBRACKET,  "]", startLine, startCol);
      case ",": this.advance(); return tok(TokenType.COMMA,     ",", startLine, startCol);
      case ";": this.advance(); return tok(TokenType.SEMICOLON, ";", startLine, startCol);
      case "+": case "-":
        this.advance();
        return tok(TokenType.ADDOP, ch, startLine, startCol);
      case "*": case "/":
        this.advance();
        return tok(TokenType.MULOP, ch, startLine, startCol);
      case "=":
        this.advance();
        return tok(TokenType.RELOP, "=", startLine, startCol);
      case "<":
        this.advance();
        if (this.peek() === "=") { this.advance(); return tok(TokenType.RELOP, "<=", startLine, startCol); }
        if (this.peek() === ">") { this.advance(); return tok(TokenType.RELOP, "<>", startLine, startCol); }
        return tok(TokenType.RELOP, "<", startLine, startCol);
      case ">":
        this.advance();
        if (this.peek() === "=") { this.advance(); return tok(TokenType.RELOP, ">=", startLine, startCol); }
        return tok(TokenType.RELOP, ">", startLine, startCol);
      case ":":
        this.advance();
        if (this.peek() === "=") { this.advance(); return tok(TokenType.ASSIGNOP, ":=", startLine, startCol); }
        return tok(TokenType.COLON, ":", startLine, startCol);
      case ".":
        this.advance();
        if (this.peek() === ".") { this.advance(); return tok(TokenType.DOTDOT, "..", startLine, startCol); }
        return tok(TokenType.DOT, ".", startLine, startCol);
    }

    throw new LexError(`unexpected character '${ch}'`, startLine, startCol);
  }

  // id → letter ( letter | digit )*
  private readWord(line: number, col: number): Token {
    let lex = "";
    while (!this.eof() && isLetterOrDigit(this.peek())) lex += this.advance();
    const kw = KEYWORDS[lex.toLowerCase()];
    if (kw) return { type: kw.type, value: kw.value, line, col };
    return { type: TokenType.ID, value: lex, line, col };
  }

  // num → digits (. digits)? (E (+|-)? digits)?
  // Care: ".." (array range) must NOT be eaten as a fractional part.
  private readNumber(line: number, col: number): Token {
    let lex = "";
    while (isDigit(this.peek())) lex += this.advance();

    if (this.peek() === "." && this.peek(1) !== "." && isDigit(this.peek(1))) {
      lex += this.advance();
      while (isDigit(this.peek())) lex += this.advance();
    }

    if (this.peek() === "E" || this.peek() === "e") {
      lex += this.advance();
      if (this.peek() === "+" || this.peek() === "-") lex += this.advance();
      if (!isDigit(this.peek())) {
        throw new LexError("malformed number: exponent has no digits", this.line, this.col);
      }
      while (isDigit(this.peek())) lex += this.advance();
    }

    return { type: TokenType.NUM, value: lex, line, col };
  }
}

function tok(type: TokenType, value: string, line: number, col: number): Token {
  return { type, value, line, col };
}

function isLetter(c: string): boolean {
  return (c >= "a" && c <= "z") || (c >= "A" && c <= "Z");
}
function isDigit(c: string): boolean {
  return c >= "0" && c <= "9";
}
function isLetterOrDigit(c: string): boolean {
  return isLetter(c) || isDigit(c);
}
