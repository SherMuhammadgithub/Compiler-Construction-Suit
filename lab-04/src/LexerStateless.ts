import {Token, TokenType} from './Token';

export class LexerStateless {
  private input: string;
  private pos: number;
  private line: number;
  private keywords = new Set([
    'program',   'var',      'begin', 'end',  'integer', 'real',
    'string',    'if',       'then',  'else', 'while',   'do',
    'procedure', 'function', 'array', 'of',   'record',  'const',
    'type',      'not',      'and',   'or',   'div',     'mod'
  ]);

  constructor(input: string) {
    this.input = input;
    this.pos = 0;
    this.line = 1;
  }

  private peek(offset: number = 0): string|null {
    if (this.pos + offset >= this.input.length) return null;
    return this.input[this.pos + offset];
  }

  private advance(): string|null {
    if (this.pos >= this.input.length) return null;
    const char = this.input[this.pos++];
    if (char === '\n') this.line++;
    return char;
  }

  private isAlpha(char: string): boolean {
    return /[a-zA-Z_]/.test(char);
  }

  private isDigit(char: string): boolean {
    return /[0-9]/.test(char);
  }

  private isAlphanumeric(char: string): boolean {
    return /[a-zA-Z0-9_]/.test(char);
  }

  private skipWhitespace() {
    while (true) {
      const char = this.peek();
      if (char === null) break;
      if (char === ' ' || char === '\t' || char === '\r') {
        this.advance();
      } else if (char === '\n') {
        this.advance();  // Line increment is handled in advance
      } else {
        break;
      }
    }
  }

  public getAllTokens(): Token[] {
    const tokens: Token[] = [];
    let token: Token;
    while (true) {
      token = this.nextToken();
      if (token.type === TokenType.EOF) break;
      tokens.push(token);
    }
    return tokens;
  }

  public nextToken(): Token {
    this.skipWhitespace();
    const char = this.peek();

    if (char === null) {
      return new Token(TokenType.EOF, '', null, this.line);
    }

    if (this.isAlpha(char)) {
      return this.scanIdentifier();
    } else if (this.isDigit(char)) {
      return this.scanNumber();
    } else if (char === '\'') {
      return this.scanString();
    } else if (char === '{') {
      return this.scanComment();
    } else {
      return this.scanOperatorOrDelimiter();
    }
  }

  private scanIdentifier(): Token {
    let lexeme = '';
    const startLine = this.line;
    while (true) {
      const char = this.peek();
      if (char !== null && this.isAlphanumeric(char)) {
        lexeme += this.advance();
      } else {
        break;
      }
    }

    if (this.keywords.has(lexeme.toLowerCase())) {
      return new Token(TokenType.KEYWORD, lexeme, null, startLine);
    } else {
      return new Token(TokenType.IDENTIFIER, lexeme, null, startLine);
    }
  }

  private scanNumber(): Token {
    let lexeme = '';
    let isFloat = false;
    const startLine = this.line;

    while (true) {
      const char = this.peek();
      if (char !== null && this.isDigit(char)) {
        lexeme += this.advance();
      } else {
        break;
      }
    }

    if (this.peek() === '.') {
      // Check if it's a range ..
      if (this.peek(1) === '.') {
        // It is a range, return integer
        return new Token(
            TokenType.INTEGER, lexeme, parseInt(lexeme), startLine);
      }

      isFloat = true;
      lexeme += this.advance();  // consume dot
      while (true) {
        const char = this.peek();
        if (char !== null && this.isDigit(char)) {
          lexeme += this.advance();
        } else {
          break;
        }
      }
    }

    return new Token(
        isFloat ? TokenType.FLOAT : TokenType.INTEGER, lexeme,
        isFloat ? parseFloat(lexeme) : parseInt(lexeme), startLine);
  }

  private scanString(): Token {
    let lexeme = '\'';
    this.advance();  // consume opening quote
    const startLine = this.line;

    let value = '';
    while (true) {
      const char = this.peek();
      if (char === null) {
        return new Token(
            TokenType.ERROR, lexeme, 'Unterminated string', startLine);
      }
      if (char === '\'') {
        lexeme += this.advance();
        break;
      }
      if (char === '\n') {
        // Pascal strings usually don't adhere to newlines unless valid
      }
      value += char;
      lexeme += this.advance();
    }

    return new Token(TokenType.STRING, lexeme, value, startLine);
  }

  private scanComment(): Token {
    let lexeme = '{';
    this.advance();  // consume {
    const startLine = this.line;

    while (true) {
      const char = this.peek();
      if (char === null) {
        return new Token(
            TokenType.ERROR, lexeme, 'Unterminated comment', startLine);
      }
      if (char === '}') {
        lexeme += this.advance();
        break;
      }
      lexeme += this.advance();
    }

    return new Token(TokenType.COMMENT, lexeme, null, startLine);
  }

  private scanOperatorOrDelimiter(): Token {
    const char = this.advance();
    const startLine = this.line;
    if (char === null) return new Token(TokenType.EOF, '', null, startLine);

    const next = this.peek();

    // Two-char operators
    if (char === ':' && next === '=') {
      this.advance();
      return new Token(TokenType.OPERATOR, ':=', null, startLine);
    }
    if (char === '<' && next === '>') {
      this.advance();
      return new Token(TokenType.OPERATOR, '<>', null, startLine);
    }
    if (char === '<' && next === '=') {
      this.advance();
      return new Token(TokenType.OPERATOR, '<=', null, startLine);
    }
    if (char === '>' && next === '=') {
      this.advance();
      return new Token(TokenType.OPERATOR, '>=', null, startLine);
    }
    if (char === '.' && next === '.') {
      this.advance();
      return new Token(TokenType.OPERATOR, '..', null, startLine);
    }

    // Single-char operators
    if (['+', '-', '*', '/', '=', '<', '>'].includes(char)) {
      return new Token(TokenType.OPERATOR, char, null, startLine);
    }

    // Delimiters
    if (['(', ')', '[', ']', ';', ',', ':', '.'].includes(char)) {
      return new Token(TokenType.DELIMITER, char, null, startLine);
    }

    return new Token(TokenType.ERROR, char, 'Unknown character', startLine);
  }
}