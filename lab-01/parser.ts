import { ASTNode, BinaryNode, NumberNode, VariableNode } from "./types/astNode";
import { Token, TokenType } from "./types/token";

export class Parser {
  private tokens!: Token[];
  private position!: number;
  private currentToken!: Token;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
    this.position = 0;
    this.currentToken = this.tokens[this.position];
  }

  advance() {
    this.position++;

    if (this.position < this.tokens.length) {
      this.currentToken = this.tokens[this.position];
    }
  }

  expect(type: TokenType) {
    if (this.currentToken.type === type) {
      this.advance();
    } else {
      throw new Error(`Unexpected token ${this.currentToken.type}`);
    }
  }

  parseExpression(): ASTNode {
    let left = this.parseTerm();

    while (
      this.currentToken.type === TokenType.PLUS ||
      this.currentToken.type === TokenType.MINUS
    ) {
      const operator = this.currentToken.type;
      this.advance();
      const right = this.parseTerm();
      left = new BinaryNode(operator, left, right);
    }

    return left;
  }

  parseTerm(): ASTNode {
    let left = this.parseFactor();

    while (
      this.currentToken.type === TokenType.MULTIPLY ||
      this.currentToken.type === TokenType.DIVIDE
    ) {
      const operator = this.currentToken.type;
      this.advance();
      const right = this.parseFactor();
      left = new BinaryNode(operator, left, right);
    }

    return left;
  }

  parseFactor(): ASTNode {
    if (this.currentToken.type === TokenType.NUMBER) {
      const value = this.currentToken.value;
      this.advance();
      return new NumberNode(value as number);
    } else if (this.currentToken.type === TokenType.IDENTIFIER) {
      const name = this.currentToken.value;
      this.advance();
      return new VariableNode(name as string);
    } else if (this.currentToken.type === TokenType.LEFT_PAREN) {
      this.advance();
      const expression = this.parseExpression(); // recursion
      this.expect(TokenType.RIGHT_PAREN);
      return expression;
    }
    throw new Error(`Unexpected token ${this.currentToken.type}`);
  }

  parse() {
    const ast = this.parseExpression();
    this.expect(TokenType.EOF);
    return ast;
  }
}
