// Demo: feed a hand-built token stream straight into the parser.
// No lexer is used — for this lab we are testing the parser in isolation.
//
// Run with:   npx ts-node src/index.ts

import { Parser, Token, TokenType } from "./parser";

// Tiny helper so the token list reads almost like source code.
const t = (type: TokenType, value = ""): Token => ({ type, value, line: 0, col: 0 });

// ---------------------------------------------------------------------------
// The token stream below corresponds to this Pascal program:
//
//   program demo(input, output);
//   var x, y : integer;
//   var r    : real;
//
//   begin
//     x := 5;
//     y := x + 10 * 2;
//     if x < y then
//       r := y
//     else
//       r := x;
//     while x < y do
//       x := x + 1
//   end .
// ---------------------------------------------------------------------------

const tokens: Token[] = [
  // program demo ( input , output ) ;
  t(TokenType.PROGRAM,   "program"),
  t(TokenType.ID,        "demo"),
  t(TokenType.LPAREN,    "("),
  t(TokenType.ID,        "input"),
  t(TokenType.COMMA,     ","),
  t(TokenType.ID,        "output"),
  t(TokenType.RPAREN,    ")"),
  t(TokenType.SEMICOLON, ";"),

  // var x , y : integer ;
  t(TokenType.VAR,       "var"),
  t(TokenType.ID,        "x"),
  t(TokenType.COMMA,     ","),
  t(TokenType.ID,        "y"),
  t(TokenType.COLON,     ":"),
  t(TokenType.INTEGER,   "integer"),
  t(TokenType.SEMICOLON, ";"),

  // var r : real ;
  t(TokenType.VAR,       "var"),
  t(TokenType.ID,        "r"),
  t(TokenType.COLON,     ":"),
  t(TokenType.REAL,      "real"),
  t(TokenType.SEMICOLON, ";"),

  // begin
  t(TokenType.BEGIN,     "begin"),

  // x := 5 ;
  t(TokenType.ID,        "x"),
  t(TokenType.ASSIGNOP,  ":="),
  t(TokenType.NUM,       "5"),
  t(TokenType.SEMICOLON, ";"),

  // y := x + 10 * 2 ;
  t(TokenType.ID,        "y"),
  t(TokenType.ASSIGNOP,  ":="),
  t(TokenType.ID,        "x"),
  t(TokenType.ADDOP,     "+"),
  t(TokenType.NUM,       "10"),
  t(TokenType.MULOP,     "*"),
  t(TokenType.NUM,       "2"),
  t(TokenType.SEMICOLON, ";"),

  // if x < y then r := y else r := x ;
  t(TokenType.IF,        "if"),
  t(TokenType.ID,        "x"),
  t(TokenType.RELOP,     "<"),
  t(TokenType.ID,        "y"),
  t(TokenType.THEN,      "then"),
  t(TokenType.ID,        "r"),
  t(TokenType.ASSIGNOP,  ":="),
  t(TokenType.ID,        "y"),
  t(TokenType.ELSE,      "else"),
  t(TokenType.ID,        "r"),
  t(TokenType.ASSIGNOP,  ":="),
  t(TokenType.ID,        "x"),
  t(TokenType.SEMICOLON, ";"),

  // while x < y do x := x + 1
  t(TokenType.WHILE,     "while"),
  t(TokenType.ID,        "x"),
  t(TokenType.RELOP,     "<"),
  t(TokenType.ID,        "y"),
  t(TokenType.DO,        "do"),
  t(TokenType.ID,        "x"),
  t(TokenType.ASSIGNOP,  ":="),
  t(TokenType.ID,        "x"),
  t(TokenType.ADDOP,     "+"),
  t(TokenType.NUM,       "1"),

  // end .
  t(TokenType.END,       "end"),
  t(TokenType.DOT,       "."),

  t(TokenType.EOF,       ""),
];

function main(): void {
  console.log("=== INPUT TOKENS ===");
  for (const tk of tokens) {
    console.log(`  ${tk.type.padEnd(10)} ${tk.value}`);
  }

  console.log("\n=== AST ===");
  const ast = new Parser(tokens).parse();
  console.log(JSON.stringify(ast, null, 2));

  console.log("\nParse OK.");
}

try {
  main();
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
