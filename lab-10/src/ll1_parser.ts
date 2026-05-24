// Algorithm 4.34 — Table-driven predictive (LL(1)) parser.
// Reference: Compilers: Principles, Techniques, and Tools (Dragon Book) §4.4.4
//
// Input : a token stream + a prebuilt LL(1) parse table
// Output: a sequence of ParseStep records describing the leftmost derivation,
//         ending with an "accept" step, or a thrown ParseError on failure.

import { isNonTerminal, EPSILON, END_MARKER } from "./grammar";
import { ParseTable, fmtProduction } from "./parse_table";

export interface Token {
  type:  string;
  value: string;
  line:  number;
  col:   number;
}

export interface ParseStep {
  stack:  string;   // stack contents, bottom→top (left→right), truncated if long
  input:  string;   // remaining input from current token, truncated
  action: string;   // "match X", "output: A → α", or "accept"
}

export class ParseError extends Error {
  constructor(message: string, public readonly token: Token) {
    super(message);
  }
}

export class LL1Parser {
  constructor(private readonly table: ParseTable) {}

  // Run Algorithm 4.34.
  // Returns the list of parse steps (the derivation trace).
  parse(tokens: Token[]): ParseStep[] {
    // Build input sequence: token types, terminated by END_MARKER
    const input: string[] = tokens.map(t =>
      t.type === "EOF" ? END_MARKER : t.type
    );
    // Ensure the stream ends with END_MARKER
    if (input[input.length - 1] !== END_MARKER) input.push(END_MARKER);

    const steps: ParseStep[] = [];
    const stack: string[] = [END_MARKER, "program"]; // $ bottom, start-symbol on top
    let ip = 0;

    const snapshot = (): ParseStep => ({
      stack: fmtStack(stack),
      input: input.slice(ip, ip + 8).join(" ") + (input.length - ip > 8 ? " …" : ""),
      action: "",
    });

    while (stack[stack.length - 1] !== END_MARKER) {
      const X = stack[stack.length - 1]!;
      const a = input[ip]!;

      const step = snapshot();

      if (!isNonTerminal(X)) {
        // X is a terminal — must match current input symbol
        if (X === a) {
          stack.pop();
          ip++;
          step.action = `match  ${a}`;
        } else {
          const tok = tokenAt(tokens, ip);
          throw new ParseError(
            `Parse error at ${tok.line}:${tok.col}: ` +
            `expected terminal '${X}', got '${a}' (value: '${tok.value}')`,
            tok
          );
        }
      } else {
        // X is a non-terminal — look up M[X, a]
        const row = this.table.get(X);
        const prod = row?.get(a);

        if (!prod) {
          const tok = tokenAt(tokens, ip);
          throw new ParseError(
            `Parse error at ${tok.line}:${tok.col}: ` +
            `no parse-table entry for M[${X}, ${a}] (value: '${tok.value}')`,
            tok
          );
        }

        // Output the production and replace X on the stack with its rhs
        stack.pop();
        for (let i = prod.rhs.length - 1; i >= 0; i--) {
          stack.push(prod.rhs[i]);
        }
        step.action = `output ${prod.id.toString().padStart(2)}: ${fmtProduction(prod)}`;
      }

      steps.push(step);
    }

    // Verify input is also exhausted
    if (input[ip] !== END_MARKER) {
      const tok = tokenAt(tokens, ip);
      throw new ParseError(
        `Parse error at ${tok.line}:${tok.col}: ` +
        `expected end of input, got '${input[ip]}'`,
        tok
      );
    }

    steps.push({ stack: "$", input: "$", action: "accept" });
    return steps;
  }
}

// ---------- helpers -------------------------------------------------------

function tokenAt(tokens: Token[], ip: number): Token {
  return tokens[ip] ?? tokens[tokens.length - 1] ?? { type: "?", value: "?", line: 0, col: 0 };
}

// Display stack contents bottom→top (left→right), capped at ~60 chars
function fmtStack(stack: string[]): string {
  const s = [...stack].reverse().join(" ");
  if (s.length <= 60) return s;
  return "… " + s.slice(s.length - 58);
}
