import {Token, TokenType} from './Token';

enum State {
  START,
  IN_ID,
  IN_NUM,
  IN_FLOAT,
  IN_STRING,
  IN_COMMENT,
  IN_ASSIGN,   // Saw :
  IN_LESS,     // Saw <
  IN_GREATER,  // Saw >
  IN_DOT,      // Saw .
  DONE,
  ERROR
}

export class LexerState {
  private input: string;
  private pos: number;
  private line: number;
  private tokens: Token[] = [];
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

  private advance(): string|null {
    if (this.pos >= this.input.length) return null;
    const c = this.input[this.pos++];
    if (c === '\n') this.line++;
    return c;
  }

  private unget() {
    if (this.pos > 0) {
      this.pos--;
      if (this.input[this.pos] === '\n') this.line--;
    }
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

  public getAllTokens(): Token[] {
    this.tokens = [];
    let state = State.START;
    let lexeme = '';

    while (this.pos <= this.input.length) {
      const char = this.advance();

      if (char === null) {
        if (state !== State.START) {
          if (state === State.IN_ID) {
            this.addToken(TokenType.IDENTIFIER, lexeme);
          } else if (state === State.IN_NUM) {
            this.addToken(TokenType.INTEGER, lexeme);
          } else if (state === State.IN_FLOAT) {
            this.addToken(TokenType.FLOAT, lexeme);
          } else if (state === State.IN_STRING) {
            this.addToken(TokenType.ERROR, lexeme, 'Unterminated string');
          } else if (state === State.IN_COMMENT) {
            this.addToken(TokenType.ERROR, lexeme, 'Unterminated comment');
          } else if (state === State.IN_ASSIGN) {
            this.addToken(TokenType.DELIMITER, ':');
          } else if (state === State.IN_LESS) {
            this.addToken(TokenType.OPERATOR, '<');
          } else if (state === State.IN_GREATER) {
            this.addToken(TokenType.OPERATOR, '>');
          } else if (state === State.IN_DOT) {
            this.addToken(TokenType.DELIMITER, '.');
          }
        }
        break;
      }

      switch (state) {
        case State.START:
          lexeme = '';
          if (this.isAlpha(char)) {
            state = State.IN_ID;
            lexeme += char;
          } else if (this.isDigit(char)) {
            state = State.IN_NUM;
            lexeme += char;
          } else if (char === '\'') {
            state = State.IN_STRING;
            lexeme += char;
          } else if (char === '{') {
            state = State.IN_COMMENT;
            lexeme += char;
          } else if (char === ':') {
            state = State.IN_ASSIGN;
            lexeme += char;
          } else if (char === '<') {
            state = State.IN_LESS;
            lexeme += char;
          } else if (char === '>') {
            state = State.IN_GREATER;
            lexeme += char;
          } else if (char === '.') {
            state = State.IN_DOT;
            lexeme += char;
          } else if (['+', '-', '*', '/', '='].includes(char)) {
            this.addToken(TokenType.OPERATOR, char);
          } else if (['(', ')', '[', ']', ';', ','].includes(char)) {
            this.addToken(TokenType.DELIMITER, char);
          } else if (/\s/.test(char)) {
            // Skip whitespace
          } else {
            this.addToken(TokenType.ERROR, char, 'Unknown char');
          }
          break;

        case State.IN_ID:
          if (this.isAlphanumeric(char)) {
            lexeme += char;
          } else {
            this.unget();
            if (this.keywords.has(lexeme.toLowerCase())) {
              this.addToken(TokenType.KEYWORD, lexeme);
            } else {
              this.addToken(TokenType.IDENTIFIER, lexeme);
            }
            state = State.START;
          }
          break;

        case State.IN_NUM:
          if (this.isDigit(char)) {
            lexeme += char;
          } else if (char === '.') {
            // Check for range ..
            // Need to look ahead one char?
            // With pure state, we transition to IN_DOT? No that's for start
            // state. IN_NUM -> dot -> IN_POSSIBLE_FLOAT If next is dot ->
            // IN_POSSIBLE_FLOAT -> dot -> It was INT + range. This state
            // machine needs to be careful. Let's optimize: peek if possible, or
            // just use state. If we enter IN_FLOAT_START (saw dot), check next.
            state = State.IN_FLOAT;  // Actually IN_FLOAT_START logic needed?
            // If I just jump to IN_FLOAT, and next is '.', it will fail isDigit
            // check. So at IN_FLOAT if char is '.', we have ".." Meaning we
            // should have accepted INTEGER "1" and leftover ".."
            lexeme += char;
          } else {
            this.unget();
            this.addToken(TokenType.INTEGER, lexeme);
            state = State.START;
          }
          break;

        case State.IN_FLOAT:
          // If we just came from IN_NUM and char was '.', lexeme is "123."
          // If current char is digit, good.
          // If current char is '.', we have "123..".
          // This implies "123" was INT and ".." is operator.
          // Since we already consumed '.', we are in a pickle unless we unget 2
          // chars or handle it. Or we check `lexeme` ending with `.`?
          if (this.isDigit(char)) {
            lexeme += char;
          } else if (char === '.' && lexeme.endsWith('.')) {
            // We found ".." immediately after the number part
            // Backtrack!
            this.unget();  // unget the second dot
            this.unget();  // unget the first dot (which is part of lexeme)
            // Reset lexeme to strip dot
            lexeme = lexeme.substring(0, lexeme.length - 1);
            this.addToken(TokenType.INTEGER, lexeme);
            state = State.START;
          } else {
            // If it ends with '.', and next is not digit, it's not a valid
            // float usually? "1." is sometimes valid float, sometimes not. In
            // Pascal "1." is typically invalid without digit? Assuming valid
            // for now or handling as INT? Pascal: "1.2" is real. "1." is not.
            if (lexeme.endsWith('.')) {
              // Error or treat as INT and DOT
              // Let's treat as INT + DOT (delimiter)
              this.unget();  // unget char
              this.unget();  // unget dot
              lexeme = lexeme.substring(0, lexeme.length - 1);
              this.addToken(TokenType.INTEGER, lexeme);
              state = State.START;
            } else {
              this.unget();
              this.addToken(TokenType.FLOAT, lexeme);
              state = State.START;
            }
          }
          break;

        case State.IN_STRING:
          lexeme += char;
          if (char === '\'') {
            this.addToken(
                TokenType.STRING, lexeme,
                lexeme.substring(1, lexeme.length - 1));
            state = State.START;
          }
          break;

        case State.IN_COMMENT:
          lexeme += char;
          if (char === '}') {
            this.addToken(TokenType.COMMENT, lexeme);
            state = State.START;
          }
          break;

        case State.IN_ASSIGN:  // Saw :
          if (char === '=') {
            lexeme += char;
            this.addToken(TokenType.OPERATOR, lexeme);  // :=
          } else {
            this.unget();
            this.addToken(TokenType.DELIMITER, ':');
          }
          state = State.START;
          break;

        case State.IN_LESS:  // Saw <
          if (char === '>' || char === '=') {
            lexeme += char;
            this.addToken(TokenType.OPERATOR, lexeme);  // <> or <=
          } else {
            this.unget();
            this.addToken(TokenType.OPERATOR, '<');
          }
          state = State.START;
          break;

        case State.IN_GREATER:  // Saw >
          if (char === '=') {
            lexeme += char;
            this.addToken(TokenType.OPERATOR, lexeme);  // >=
          } else {
            this.unget();
            this.addToken(TokenType.OPERATOR, '>');
          }
          state = State.START;
          break;

        case State.IN_DOT:  // Saw .
          if (char === '.') {
            lexeme += char;
            this.addToken(TokenType.OPERATOR, lexeme);  // ..
          } else {
            this.unget();
            this.addToken(TokenType.DELIMITER, '.');
          }
          state = State.START;
          break;
      }
    }
    return this.tokens;
  }

  private addToken(type: TokenType, lexeme: string, value: any = null) {
    if (value === null) {
      if (type === TokenType.INTEGER)
        value = parseInt(lexeme);
      else if (type === TokenType.FLOAT)
        value = parseFloat(lexeme);
    }
    this.tokens.push(new Token(type, lexeme, value, this.line));
  }
}