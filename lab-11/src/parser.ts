// Lab 11 — Operator Precedence Parser (Dragon Book §4.6)
//
// Algorithm (Aho et al., Algorithm 4.3):
//   push $;
//   loop:
//     let a = topmost terminal on stack, b = *ip;
//     if a <. b  or  a =. b  → shift b, advance ip
//     if a .>  b              → reduce: pop until top-terminal <. last-popped-terminal
//     if a == $ and b == $    → accept
//     else                    → error

import { Token, TokenKind } from "./lexer";
import { getRelation, relSymbol, Relation } from "./prec_table";

export interface ParseStep {
  stack:    string;
  input:    string;
  relation: string;
  action:   string;
}

export interface ParseResult {
  accepted: boolean;
  steps:    ParseStep[];
  error?:   string;
}

interface StackEntry {
  symbol: string;   // lexeme or "E" for generic non-terminal
  isTerm: boolean;
  kind?:  TokenKind;
}

function topTerminal(stack: StackEntry[]): { entry: StackEntry; idx: number } | null {
  for (let i = stack.length - 1; i >= 0; i--) {
    if (stack[i].isTerm) return { entry: stack[i], idx: i };
  }
  return null;
}

function stackStr(stack: StackEntry[]): string {
  return stack.map(e => e.symbol).join(" ");
}

function inputStr(tokens: Token[], ip: number): string {
  return tokens.slice(ip).map(t => t.lexeme).join(" ");
}

export function parse(tokens: Token[]): ParseResult {
  const steps: ParseStep[] = [];
  const stack: StackEntry[] = [
    { symbol: "$", isTerm: true, kind: "dollar" },
  ];
  let ip = 0;

  function step(rel: string, action: string) {
    steps.push({
      stack:    stackStr(stack),
      input:    inputStr(tokens, ip),
      relation: rel,
      action,
    });
  }

  while (true) {
    const top = topTerminal(stack);
    if (!top) {
      return { accepted: false, steps, error: "Internal error: no terminal on stack" };
    }

    const a = top.entry.kind!;
    const b = tokens[ip].kind;
    const rel: Relation = getRelation(a, b);

    if (rel === "ACC") {
      step("$ =. $", "ACCEPT");
      return { accepted: true, steps };
    }

    if (rel === "ERR") {
      step("ERR", `ERROR — no relation between '${top.entry.symbol}' and '${tokens[ip].lexeme}'`);
      return {
        accepted: false,
        steps,
        error: `Syntax error near '${tokens[ip].lexeme}'`,
      };
    }

    if (rel === "LT" || rel === "EQ") {
      step(relSymbol(rel), `Shift  ${tokens[ip].lexeme}`);
      stack.push({ symbol: tokens[ip].lexeme, isTerm: true, kind: tokens[ip].kind });
      ip++;
      continue;
    }

    // rel === "GT" — reduce
    // Pop symbols until the topmost remaining terminal has <. to the last
    // popped terminal.  Then also strip any non-terminals sitting above the
    // boundary terminal (they are the left-hand operands of the handle).
    let lastPoppedTermKind: TokenKind | undefined;

    step(".>", "Reduce");

    while (stack.length > 0) {
      const popped = stack.pop()!;

      if (popped.isTerm) {
        lastPoppedTermKind = popped.kind!;
      }

      const newTop = topTerminal(stack);
      if (!newTop) break;

      if (lastPoppedTermKind !== undefined) {
        const r = getRelation(newTop.entry.kind!, lastPoppedTermKind);
        if (r === "LT") break;
      }
    }

    // Also remove non-terminals that sit above the boundary terminal
    // (the left-hand operand of a binary or chained expression).
    while (stack.length > 0 && !stack[stack.length - 1].isTerm) {
      stack.pop();
    }

    // Push a generic non-terminal E in place of the reduced handle
    stack.push({ symbol: "E", isTerm: false });
  }
}
