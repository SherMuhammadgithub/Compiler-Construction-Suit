export enum TokenType {
  KEYWORD = 'KEYWORD',
  IDENTIFIER = 'IDENTIFIER',
  INTEGER = 'INTEGER',
  FLOAT = 'FLOAT',
  OPERATOR = 'OPERATOR',
  DELIMITER = 'DELIMITER',
  STRING = 'STRING',
  COMMENT = 'COMMENT',
  EOF = 'EOF',
  ERROR = 'ERROR'
}

export class Token {
  type: TokenType;
  lexeme: string;
  value: any;
  line: number;

  constructor(type: TokenType, lexeme: string, value: any, line: number) {
    this.type = type;
    this.lexeme = lexeme;
    this.value = value;
    this.line = line;
  }

  toString(): string {
    return `Token(${this.type}, "${this.lexeme}", ${this.value}, Line: ${
        this.line})`;
  }
}
