const readline = require("readline");
import { Evaluator } from "./evaluator";
import { Parser } from "./parser";
import { Tokenizer } from "./tokenizer";
import { SymbolTable } from "./types/symbolTable";
import { TokenType } from "./types/token";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const symbolTable = new SymbolTable();
console.log("Enter something or 'exit' to quit:");

rl.on("line", (input: string) => {
  if (input.trim().toLowerCase() === "exit") {
    console.log("Exiting...");
    rl.close();
    return;
  }

  const tokenizer = new Tokenizer(input);
  const tokens = tokenizer.tokenize();

  console.log("Tokens: ", tokens);

  if (tokens[1] && tokens[1].type === TokenType.EQUAL) {
    const varName = tokens[0].value;
    const assignmentTokens = tokens.slice(2);
    const parser = new Parser(assignmentTokens);
    const ast = parser.parse();

    const evaluator = new Evaluator(symbolTable);
    console.log("AST: ", ast);
    const value = evaluator.evaluate(ast);
    symbolTable.addSymbol(varName as string, value);

    console.log("Variable assigned: ", varName, " = ", value);
  } else {
    const parser = new Parser(tokens);
    const ast = parser.parse();

    console.log("AST: ", ast);
    const evaluator = new Evaluator(symbolTable);
    const result = evaluator.evaluate(ast);

    console.log("Result: ", result);
  }
});
