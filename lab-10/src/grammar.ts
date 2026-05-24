// Grammar for the LL(1) parser.
// Source: transformed CFG from lab-09/subset_pascal_cfg_transformed.md
// (left-recursion eliminated + left-factored for Pascal subset).
//
// Convention:
//   Non-terminals: strings registered in NT_SET (e.g. "program", "identifier_list'")
//   Terminals:     TokenType strings from the lexer (e.g. "ID", "ADDOP", "BEGIN")
//   END_MARKER:    "EOF"  — matches the EOF token at the end of the token stream
//   EPSILON:       "ε"    — used only inside FIRST-set results

export const EPSILON = "ε";
export const END_MARKER = "EOF"; // maps to the actual EOF token type

// ---------- Non-terminal registry -----------------------------------------

const NT_SET = new Set<string>([
  "program",
  "identifier_list",  "identifier_list'",
  "declarations",     "declarations'",
  "type",             "standard_type",
  "subprogram_declarations",  "subprogram_declarations'",
  "subprogram_declaration",   "subprogram_head",
  "arguments",
  "parameter_list",   "parameter_list'",
  "compound_statement",
  "optional_statements",
  "statement_list",   "statement_list'",
  "statement",        "statement_tail",
  "expression_list",  "expression_list'",
  "expression",       "expression'",
  "simple_expression","simple_expression'",
  "term",             "term'",
  "factor",           "factor'",
  "sign",
]);

export function isNonTerminal(sym: string): boolean { return NT_SET.has(sym); }
export function getNonTerminals(): string[] { return [...NT_SET]; }

// ---------- Production type -----------------------------------------------

export interface Production {
  id:  number;
  lhs: string;
  rhs: string[]; // empty = ε production
}

// ---------- Grammar productions -------------------------------------------

let _nextId = 0;
function p(lhs: string, ...rhs: string[]): Production {
  return { id: _nextId++, lhs, rhs };
}

export const PRODUCTIONS: Production[] = [
  // 0  program → PROGRAM ID LPAREN identifier_list RPAREN SEMICOLON
  //              declarations subprogram_declarations compound_statement DOT
  p("program",
    "PROGRAM", "ID", "LPAREN", "identifier_list", "RPAREN", "SEMICOLON",
    "declarations", "subprogram_declarations", "compound_statement", "DOT"),

  // 1  identifier_list → ID identifier_list'
  p("identifier_list", "ID", "identifier_list'"),
  // 2  identifier_list' → COMMA ID identifier_list'
  p("identifier_list'", "COMMA", "ID", "identifier_list'"),
  // 3  identifier_list' → ε
  p("identifier_list'"),

  // 4  declarations → declarations'
  p("declarations", "declarations'"),
  // 5  declarations' → VAR identifier_list COLON type SEMICOLON declarations'
  p("declarations'", "VAR", "identifier_list", "COLON", "type", "SEMICOLON", "declarations'"),
  // 6  declarations' → ε
  p("declarations'"),

  // 7  type → standard_type
  p("type", "standard_type"),
  // 8  type → ARRAY LBRACKET NUM DOTDOT NUM RBRACKET OF standard_type
  p("type", "ARRAY", "LBRACKET", "NUM", "DOTDOT", "NUM", "RBRACKET", "OF", "standard_type"),

  // 9  standard_type → INTEGER
  p("standard_type", "INTEGER"),
  // 10 standard_type → REAL
  p("standard_type", "REAL"),

  // 11 subprogram_declarations → subprogram_declarations'
  p("subprogram_declarations", "subprogram_declarations'"),
  // 12 subprogram_declarations' → subprogram_declaration SEMICOLON subprogram_declarations'
  p("subprogram_declarations'", "subprogram_declaration", "SEMICOLON", "subprogram_declarations'"),
  // 13 subprogram_declarations' → ε
  p("subprogram_declarations'"),

  // 14 subprogram_declaration → subprogram_head declarations compound_statement
  p("subprogram_declaration", "subprogram_head", "declarations", "compound_statement"),

  // 15 subprogram_head → FUNCTION ID arguments COLON standard_type SEMICOLON
  p("subprogram_head", "FUNCTION", "ID", "arguments", "COLON", "standard_type", "SEMICOLON"),
  // 16 subprogram_head → PROCEDURE ID arguments SEMICOLON
  p("subprogram_head", "PROCEDURE", "ID", "arguments", "SEMICOLON"),

  // 17 arguments → LPAREN parameter_list RPAREN
  p("arguments", "LPAREN", "parameter_list", "RPAREN"),
  // 18 arguments → ε
  p("arguments"),

  // 19 parameter_list → identifier_list COLON type parameter_list'
  p("parameter_list", "identifier_list", "COLON", "type", "parameter_list'"),
  // 20 parameter_list' → SEMICOLON identifier_list COLON type parameter_list'
  p("parameter_list'", "SEMICOLON", "identifier_list", "COLON", "type", "parameter_list'"),
  // 21 parameter_list' → ε
  p("parameter_list'"),

  // 22 compound_statement → BEGIN optional_statements END
  p("compound_statement", "BEGIN", "optional_statements", "END"),

  // 23 optional_statements → statement_list
  p("optional_statements", "statement_list"),
  // 24 optional_statements → ε
  p("optional_statements"),

  // 25 statement_list → statement statement_list'
  p("statement_list", "statement", "statement_list'"),
  // 26 statement_list' → SEMICOLON statement statement_list'
  p("statement_list'", "SEMICOLON", "statement", "statement_list'"),
  // 27 statement_list' → ε
  p("statement_list'"),

  // 28 statement → ID statement_tail
  p("statement", "ID", "statement_tail"),
  // 29 statement → compound_statement
  p("statement", "compound_statement"),
  // 30 statement → IF expression THEN statement ELSE statement
  p("statement", "IF", "expression", "THEN", "statement", "ELSE", "statement"),
  // 31 statement → WHILE expression DO statement
  p("statement", "WHILE", "expression", "DO", "statement"),

  // 32 statement_tail → ASSIGNOP expression
  p("statement_tail", "ASSIGNOP", "expression"),
  // 33 statement_tail → LBRACKET expression RBRACKET ASSIGNOP expression
  p("statement_tail", "LBRACKET", "expression", "RBRACKET", "ASSIGNOP", "expression"),
  // 34 statement_tail → LPAREN expression_list RPAREN
  p("statement_tail", "LPAREN", "expression_list", "RPAREN"),
  // 35 statement_tail → ε
  p("statement_tail"),

  // 36 expression_list → expression expression_list'
  p("expression_list", "expression", "expression_list'"),
  // 37 expression_list' → COMMA expression expression_list'
  p("expression_list'", "COMMA", "expression", "expression_list'"),
  // 38 expression_list' → ε
  p("expression_list'"),

  // 39 expression → simple_expression expression'
  p("expression", "simple_expression", "expression'"),
  // 40 expression' → RELOP simple_expression
  p("expression'", "RELOP", "simple_expression"),
  // 41 expression' → ε
  p("expression'"),

  // 42 simple_expression → term simple_expression'
  p("simple_expression", "term", "simple_expression'"),
  // 43 simple_expression → sign term simple_expression'
  p("simple_expression", "sign", "term", "simple_expression'"),

  // 44 simple_expression' → ADDOP term simple_expression'
  p("simple_expression'", "ADDOP", "term", "simple_expression'"),
  // 45 simple_expression' → ε
  p("simple_expression'"),

  // 46 term → factor term'
  p("term", "factor", "term'"),
  // 47 term' → MULOP factor term'
  p("term'", "MULOP", "factor", "term'"),
  // 48 term' → ε
  p("term'"),

  // 49 factor → ID factor'
  p("factor", "ID", "factor'"),
  // 50 factor → NUM
  p("factor", "NUM"),
  // 51 factor → LPAREN expression RPAREN
  p("factor", "LPAREN", "expression", "RPAREN"),
  // 52 factor → NOT factor
  p("factor", "NOT", "factor"),

  // 53 factor' → LPAREN expression_list RPAREN
  p("factor'", "LPAREN", "expression_list", "RPAREN"),
  // 54 factor' → ε
  p("factor'"),

  // 55 sign → ADDOP  (both '+' and '-' are ADDOP tokens; value distinguishes them semantically)
  p("sign", "ADDOP"),
];

// ---------- FIRST-set helpers ----------------------------------------------

// FIRST(sequence of symbols) — including ε if the whole sequence is nullable
export function firstOfString(
  syms: string[],
  firstSets: Map<string, Set<string>>
): Set<string> {
  const result = new Set<string>();
  if (syms.length === 0) { result.add(EPSILON); return result; }

  for (const sym of syms) {
    const symFirst = isNonTerminal(sym) ? firstSets.get(sym)! : new Set([sym]);
    for (const s of symFirst) { if (s !== EPSILON) result.add(s); }
    if (!symFirst.has(EPSILON)) return result;
  }
  result.add(EPSILON); // every symbol was nullable
  return result;
}

// ---------- FIRST-set computation -----------------------------------------

export function computeFirstSets(
  productions: Production[]
): Map<string, Set<string>> {
  const first = new Map<string, Set<string>>();
  for (const nt of NT_SET) first.set(nt, new Set());

  let changed = true;
  while (changed) {
    changed = false;
    for (const { lhs, rhs } of productions) {
      const F = first.get(lhs)!;

      if (rhs.length === 0) {
        if (!F.has(EPSILON)) { F.add(EPSILON); changed = true; }
        continue;
      }

      let allNullable = true;
      for (const sym of rhs) {
        const symFirst = isNonTerminal(sym) ? first.get(sym)! : new Set([sym]);
        for (const s of symFirst) {
          if (s !== EPSILON && !F.has(s)) { F.add(s); changed = true; }
        }
        if (!symFirst.has(EPSILON)) { allNullable = false; break; }
      }
      if (allNullable && !F.has(EPSILON)) { F.add(EPSILON); changed = true; }
    }
  }
  return first;
}

// ---------- FOLLOW-set computation ----------------------------------------

export function computeFollowSets(
  productions: Production[],
  firstSets: Map<string, Set<string>>,
  startSymbol: string
): Map<string, Set<string>> {
  const follow = new Map<string, Set<string>>();
  for (const nt of NT_SET) follow.set(nt, new Set());

  // Rule 1: END_MARKER in FOLLOW(start)
  follow.get(startSymbol)!.add(END_MARKER);

  let changed = true;
  while (changed) {
    changed = false;
    for (const { lhs, rhs } of productions) {
      const followLhs = follow.get(lhs)!;
      for (let i = 0; i < rhs.length; i++) {
        const B = rhs[i];
        if (!isNonTerminal(B)) continue;

        const followB = follow.get(B)!;
        const beta = rhs.slice(i + 1);
        const firstBeta = firstOfString(beta, firstSets);

        // Rule 2: FIRST(β) \ {ε} → FOLLOW(B)
        for (const s of firstBeta) {
          if (s !== EPSILON && !followB.has(s)) { followB.add(s); changed = true; }
        }
        // Rule 3: ε ∈ FIRST(β) → FOLLOW(A) ⊆ FOLLOW(B)
        if (firstBeta.has(EPSILON)) {
          for (const s of followLhs) {
            if (!followB.has(s)) { followB.add(s); changed = true; }
          }
        }
      }
    }
  }
  return follow;
}
