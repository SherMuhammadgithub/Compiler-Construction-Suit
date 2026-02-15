import { TokenType } from "./token";

export class NumberNode {
  type: NodeType = NodeType.NUMBER;
  value!: number;

  constructor(value: number) {
    this.value = value;
  }
}

export class BinaryNode {
  type: NodeType = NodeType.BINARY;
  operator!: TokenType;
  left!: ASTNode;
  right!: ASTNode;

  constructor(operator: TokenType, left: ASTNode, right: ASTNode) {
    this.operator = operator;
    this.left = left;
    this.right = right;
  }
}

export class VariableNode {
  type: NodeType = NodeType.VARIABLE;
  name!: string;

  constructor(name: string) {
    this.name = name;
  }
}

export type ASTNode = NumberNode | BinaryNode | VariableNode;

export enum NodeType {
  NUMBER = "NUMBER",
  BINARY = "BINARY",
  VARIABLE = "VARIABLE",
}
