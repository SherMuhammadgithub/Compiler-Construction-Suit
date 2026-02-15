export class Token {
  type!: TokenType;
  value!: string | number;

  constructor(type: TokenType, value: string | number) {
    this.type = type;
    this.value = value;
  }
}

export enum TokenType {
  NUMBER = "NUMBER",
  IDENTIFIER = "IDENTIFIER",
  PLUS = "PLUS",
  MINUS = "MINUS",
  MULTIPLY = "MULTIPLY",
  DIVIDE = "DIVIDE",
  LEFT_PAREN = "LEFT_PAREN",
  RIGHT_PAREN = "RIGHT_PAREN",
  EQUAL = "EQUAL",
  EOF = "EOF",
}
