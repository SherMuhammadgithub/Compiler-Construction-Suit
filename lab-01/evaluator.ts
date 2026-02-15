import {
  ASTNode,
  BinaryNode,
  NodeType,
  NumberNode,
  VariableNode,
} from "./types/astNode";
import { SymbolTable } from "./types/symbolTable";
import { TokenType } from "./types/token";

export class Evaluator {
  private symbolTable!: SymbolTable;

  constructor(symbolTable: SymbolTable) {
    this.symbolTable = symbolTable;
  }

  evaluate(node: ASTNode): number {
    if (node.type === NodeType.NUMBER) {
      return (node as NumberNode).value;
    } else if (node.type === NodeType.VARIABLE) {
      const value = this.symbolTable.getSymbolValue(
        (node as VariableNode).name,
      );
      if (value === undefined) {
        throw new Error(`Undefined variable: ${(node as VariableNode).name}`);
      }
      return value;
    } else if (node.type === NodeType.BINARY) {
      const leftValue = this.evaluate((node as BinaryNode).left);
      const rightValue = this.evaluate((node as BinaryNode).right);
      switch ((node as BinaryNode).operator) {
        case TokenType.PLUS:
          return leftValue + rightValue;
        case TokenType.MINUS:
          return leftValue - rightValue;
        case TokenType.MULTIPLY:
          return leftValue * rightValue;
        case TokenType.DIVIDE:
          return leftValue / rightValue;
        default:
          throw new Error(`Unknown operator: ${(node as BinaryNode).operator}`);
      }
    }

    throw new Error(`Unknown node type: ${node.type}`);
  }
}
