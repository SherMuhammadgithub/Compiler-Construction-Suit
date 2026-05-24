// Lab 11 — Lexer for Pascal expression subset
// Produces tokens for the operator precedence parser.
// Unary + / - are detected contextually and emitted as 'uplus' / 'uminus'.

export type TokenKind =
  | "id"     | "num"
  | "relop"  // =  <>  <  <=  >=  >
  | "addop"  // binary + - or
  | "mulop"  // * / div mod and
  | "not"    // unary prefix not
  | "uminus" // unary -
  | "uplus"  // unary +
  | "lparen" | "rparen"
  | "dollar";

export interface Token {
  kind: TokenKind;
  lexeme: string;
}

const MULOP_KW  = new Set(["div", "mod", "and"]);
const ADDOP_KW  = new Set(["or"]);
const NOT_KW    = new Set(["not"]);

export function tokenize(src: string): Token[] {
  const raw: Token[] = [];
  let i = 0;

  while (i < src.length) {
    if (/\s/.test(src[i])) { i++; continue; }

    // number (integer or real)
    if (/[0-9]/.test(src[i])) {
      let s = "";
      while (i < src.length && /[0-9.]/.test(src[i])) s += src[i++];
      raw.push({ kind: "num", lexeme: s });
      continue;
    }

    // identifier or keyword
    if (/[a-zA-Z_]/.test(src[i])) {
      let s = "";
      while (i < src.length && /[a-zA-Z0-9_]/.test(src[i])) s += src[i++];
      const lower = s.toLowerCase();
      if (MULOP_KW.has(lower))     raw.push({ kind: "mulop",  lexeme: lower });
      else if (ADDOP_KW.has(lower)) raw.push({ kind: "addop",  lexeme: lower });
      else if (NOT_KW.has(lower))   raw.push({ kind: "not",    lexeme: lower });
      else                          raw.push({ kind: "id",     lexeme: s     });
      continue;
    }

    // two-char operators
    if (i + 1 < src.length) {
      const two = src.slice(i, i + 2);
      if (["<>", "<=", ">="].includes(two)) {
        raw.push({ kind: "relop", lexeme: two }); i += 2; continue;
      }
    }

    // single-char
    const ch = src[i++];
    switch (ch) {
      case "=": raw.push({ kind: "relop",  lexeme: ch }); break;
      case "<": raw.push({ kind: "relop",  lexeme: ch }); break;
      case ">": raw.push({ kind: "relop",  lexeme: ch }); break;
      case "+": raw.push({ kind: "addop",  lexeme: ch }); break;
      case "-": raw.push({ kind: "addop",  lexeme: ch }); break;
      case "*": raw.push({ kind: "mulop",  lexeme: ch }); break;
      case "/": raw.push({ kind: "mulop",  lexeme: ch }); break;
      case "(": raw.push({ kind: "lparen", lexeme: ch }); break;
      case ")": raw.push({ kind: "rparen", lexeme: ch }); break;
      default:
        throw new Error(`Unknown character: '${ch}'`);
    }
  }

  // Resolve unary + / -:
  // A + or - is unary when it appears at the start or immediately after
  // an operator, 'not', or '('.
  const tokens: Token[] = [];
  for (const t of raw) {
    if ((t.lexeme === "+" || t.lexeme === "-") && t.kind === "addop") {
      const prev = tokens[tokens.length - 1];
      const isUnary =
        prev === undefined ||
        ["addop", "mulop", "relop", "not", "uminus", "uplus", "lparen"].includes(prev.kind);
      if (isUnary) {
        tokens.push({ kind: t.lexeme === "-" ? "uminus" : "uplus", lexeme: t.lexeme });
        continue;
      }
    }
    tokens.push(t);
  }

  tokens.push({ kind: "dollar", lexeme: "$" });
  return tokens;
}
