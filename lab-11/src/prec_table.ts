// Lab 11 — Operator Precedence Table for Pascal expression subset
//
// Grammar (operator grammar — no ε, no adjacent non-terminals):
//   E → E relop E
//   E → E + E | E - E | E or E          (binary addop)
//   E → E * E | E / E | E div E
//       | E mod E | E and E              (mulop)
//   E → not E | -E | +E                 (unary prefix)
//   E → ( E )
//   E → id | num
//
// Operator precedence levels (low → high):
//   1. relop : =  <>  <  <=  >=  >
//   2. addop : +  -  or
//   3. mulop : *  /  div  mod  and
//   4. unary : not  unary-  unary+       (right-associative prefix)
//
// LEADING / TRAILING sets (derived from the grammar above):
//   LEADING(E)  = { relop, +, -, or, *, /, div, mod, and, not, (, id, num }
//   TRAILING(E) = { relop, +, -, or, *, /, div, mod, and, ), id, num }
//
// All terminals are folded into 8 table indices:
//   0 = relop   1 = addop   2 = mulop   3 = unary (not/uminus/uplus)
//   4 = (       5 = )       6 = id/num  7 = $

import { TokenKind } from "./lexer";

export type Relation = "LT" | "EQ" | "GT" | "ERR" | "ACC";
//  LT  ≡  <.   (yield — shift next symbol)
//  EQ  ≡  =.   (equal priority — shift, used for matching parens)
//  GT  ≡  .>   (takes precedence — reduce)
//  ERR ≡  parse error
//  ACC ≡  accept

export const TIDX: Record<TokenKind, number> = {
  relop:  0,
  addop:  1,
  mulop:  2,
  not:    3,  // all unary prefix operators share one table row
  uminus: 3,
  uplus:  3,
  lparen: 4,
  rparen: 5,
  id:     6,
  num:    6,
  dollar: 7,
};

export const TERM_NAMES = ["relop", "addop", "mulop", "unary", "(", ")", "id/num", "$"];

const L = "LT" as Relation;
const E = "EQ" as Relation;
const G = "GT" as Relation;
const X = "ERR" as Relation;
const A = "ACC" as Relation;

//                  relop  addop  mulop  unary   (      )    id/num   $
export const TABLE: Relation[][] = [
/* 0  relop */  [    G,     L,     L,     L,     L,     G,     L,    G  ],
/* 1  addop */  [    G,     G,     L,     L,     L,     G,     L,    G  ],
/* 2  mulop */  [    G,     G,     G,     L,     L,     G,     L,    G  ],
/* 3  unary */  [    G,     G,     G,     L,     L,     G,     L,    G  ],
/* 4  (     */  [    L,     L,     L,     L,     L,     E,     L,    X  ],
/* 5  )     */  [    G,     G,     G,     X,     X,     G,     X,    G  ],
/* 6  id/num*/  [    G,     G,     G,     X,     X,     G,     X,    G  ],
/* 7  $     */  [    L,     L,     L,     L,     L,     X,     L,    A  ],
];

export function getRelation(a: TokenKind, b: TokenKind): Relation {
  return TABLE[TIDX[a]][TIDX[b]];
}

export function relSymbol(r: Relation): string {
  switch (r) {
    case "LT":  return "<.";
    case "EQ":  return "=.";
    case "GT":  return ".>";
    case "ACC": return "=";
    default:    return "?";
  }
}
