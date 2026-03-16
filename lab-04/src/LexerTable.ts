import {Token, TokenType} from './Token';

export class LexerTable {
  private input: string;
  private pos: number;
  private line: number;

  // Character Classes
  private static readonly C_LETTER = 0;
  private static readonly C_DIGIT = 1;
  private static readonly C_QUOTE = 2;    // '
  private static readonly C_LBRACE = 3;   // {
  private static readonly C_COLON = 4;    // :
  private static readonly C_EQUALS = 5;   // =
  private static readonly C_LESS = 6;     // <
  private static readonly C_GREATER = 7;  // >
  private static readonly C_DOT = 8;      // .
  private static readonly C_SPACE = 9;
  private static readonly C_RBRACE = 10;  // }
  private static readonly C_OTHER = 11;

  // States
  private static readonly S_START = 0;
  private static readonly S_ID = 1;
  private static readonly S_INT = 2;
  private static readonly S_PRE_FLOAT = 3;  // Saw dot after int
  private static readonly S_FLOAT = 4;
  private static readonly S_STRING = 5;
  private static readonly S_STRING_END = 6;
  private static readonly S_COMMENT = 7;
  private static readonly S_COMMENT_END = 8;
  private static readonly S_COLON = 9;     // Saw :
  private static readonly S_ASSIGN = 10;   // Saw :=
  private static readonly S_LESS = 11;     // Saw <
  private static readonly S_NEQ = 12;      // Saw <>
  private static readonly S_LEQ = 13;      // Saw <=
  private static readonly S_GREATER = 14;  // Saw >
  private static readonly S_GEQ = 15;      // Saw >=
  private static readonly S_DOT = 16;      // Saw .
  private static readonly S_RANGE = 17;    // Saw ..

  private static readonly S_ERROR = -1;

  private table: number[][] = [];
  private accepting: Map<number, TokenType> = new Map();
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
    this.initTable();
  }

  private initTable() {
    const rows = 20;  // Enough for states
    const cols = 12;
    this.table =
        Array.from({length: rows}, () => Array(cols).fill(LexerTable.S_ERROR));

    // Start transitions
    this.table[LexerTable.S_START][LexerTable.C_LETTER] = LexerTable.S_ID;
    this.table[LexerTable.S_START][LexerTable.C_DIGIT] = LexerTable.S_INT;
    this.table[LexerTable.S_START][LexerTable.C_QUOTE] = LexerTable.S_STRING;
    this.table[LexerTable.S_START][LexerTable.C_LBRACE] = LexerTable.S_COMMENT;
    this.table[LexerTable.S_START][LexerTable.C_COLON] = LexerTable.S_COLON;
    this.table[LexerTable.S_START][LexerTable.C_LESS] = LexerTable.S_LESS;
    this.table[LexerTable.S_START][LexerTable.C_GREATER] = LexerTable.S_GREATER;
    this.table[LexerTable.S_START][LexerTable.C_DOT] = LexerTable.S_DOT;
    this.table[LexerTable.S_START][LexerTable.C_SPACE] = LexerTable.S_START;

    // ID State - loops on letters/digits
    this.table[LexerTable.S_ID][LexerTable.C_LETTER] = LexerTable.S_ID;
    this.table[LexerTable.S_ID][LexerTable.C_DIGIT] = LexerTable.S_ID;

    // Integer State - loops on digits, goes to pre-float on dot
    this.table[LexerTable.S_INT][LexerTable.C_DIGIT] = LexerTable.S_INT;
    this.table[LexerTable.S_INT][LexerTable.C_DOT] = LexerTable.S_PRE_FLOAT;

    // Pre-Float - needs digit to confirm float
    this.table[LexerTable.S_PRE_FLOAT][LexerTable.C_DIGIT] = LexerTable.S_FLOAT;

    // Float - loops on digits
    this.table[LexerTable.S_FLOAT][LexerTable.C_DIGIT] = LexerTable.S_FLOAT;

    // String - loops until quote
    for (let c = 0; c < cols; c++)
      this.table[LexerTable.S_STRING][c] = LexerTable.S_STRING;
    this.table[LexerTable.S_STRING][LexerTable.C_QUOTE] =
        LexerTable.S_STRING_END;

    // Comment - loops until RBrace
    for (let c = 0; c < cols; c++)
      this.table[LexerTable.S_COMMENT][c] = LexerTable.S_COMMENT;
    this.table[LexerTable.S_COMMENT][LexerTable.C_RBRACE] =
        LexerTable.S_COMMENT_END;

    // Colon - : -> = gives :=
    this.table[LexerTable.S_COLON][LexerTable.C_EQUALS] = LexerTable.S_ASSIGN;

    // Less - < -> > gives <>, = gives <=
    this.table[LexerTable.S_LESS][LexerTable.C_GREATER] = LexerTable.S_NEQ;
    this.table[LexerTable.S_LESS][LexerTable.C_EQUALS] = LexerTable.S_LEQ;

    // Greater - > -> = gives >=
    this.table[LexerTable.S_GREATER][LexerTable.C_EQUALS] = LexerTable.S_GEQ;

    // Dot - . -> . gives ..
    this.table[LexerTable.S_DOT][LexerTable.C_DOT] = LexerTable.S_RANGE;

    // Accepting states types
    this.accepting.set(LexerTable.S_ID, TokenType.IDENTIFIER);
    this.accepting.set(LexerTable.S_INT, TokenType.INTEGER);
    this.accepting.set(LexerTable.S_FLOAT, TokenType.FLOAT);
    this.accepting.set(LexerTable.S_STRING_END, TokenType.STRING);
    this.accepting.set(LexerTable.S_COMMENT_END, TokenType.COMMENT);
    this.accepting.set(LexerTable.S_COLON, TokenType.DELIMITER);
    this.accepting.set(LexerTable.S_ASSIGN, TokenType.OPERATOR);
    this.accepting.set(LexerTable.S_LESS, TokenType.OPERATOR);
    this.accepting.set(LexerTable.S_NEQ, TokenType.OPERATOR);
    this.accepting.set(LexerTable.S_LEQ, TokenType.OPERATOR);
    this.accepting.set(LexerTable.S_GREATER, TokenType.OPERATOR);
    this.accepting.set(LexerTable.S_GEQ, TokenType.OPERATOR);
    this.accepting.set(LexerTable.S_DOT, TokenType.DELIMITER);
    this.accepting.set(LexerTable.S_RANGE, TokenType.OPERATOR);
  }

  private getClass(char: string|null): number {
    if (char === null) return -1;  // Special handling
    if (/[a-zA-Z_]/.test(char)) return LexerTable.C_LETTER;
    if (/[0-9]/.test(char)) return LexerTable.C_DIGIT;
    if (char === '\'') return LexerTable.C_QUOTE;
    if (char === '{') return LexerTable.C_LBRACE;
    if (char === '}') return LexerTable.C_RBRACE;
    if (char === ':') return LexerTable.C_COLON;
    if (char === '=') return LexerTable.C_EQUALS;
    if (char === '<') return LexerTable.C_LESS;
    if (char === '>') return LexerTable.C_GREATER;
    if (char === '.') return LexerTable.C_DOT;
    if (/\s/.test(char)) return LexerTable.C_SPACE;
    return LexerTable.C_OTHER;
  }

  public getAllTokens(): Token[] {
    const tokens: Token[] = [];
    let state = LexerTable.S_START;
    let lexeme = '';
    let startLine = this.line;

    while (this.pos <= this.input.length) {
      const char = this.pos < this.input.length ? this.input[this.pos] : null;
      const cClass = char !== null ? this.getClass(char) : -1;

      let nextState = LexerTable.S_ERROR;
      if (cClass !== -1 && state !== LexerTable.S_ERROR) {
        // S_COMMENT loops over C_QUOTE (which is 2) etc.
        nextState = this.table[state][cClass];
      }

      if (state === LexerTable.S_START && cClass === LexerTable.C_SPACE) {
        // Skip space
        this.pos++;
        if (char === '\n') this.line++;
        continue;
      }

      if (state === LexerTable.S_START && char === null) break;

      if (nextState !== LexerTable.S_ERROR) {
        // Check if we are starting a new token
        if (state === LexerTable.S_START) {
          startLine = this.line;
        }
        // Transition valid
        state = nextState;
        lexeme += char;
        this.pos++;
        if (char === '\n') this.line++;  // Handle newlines in strings/comments
      } else {
        // No transition.
        // If we are in START logic handling for single chars not in table:
        if (state === LexerTable.S_START) {
          // It's a single char token (Operator/Delimiter) or Invalid
          if (['+', '-', '*', '/', '(', ')', '[', ']', ';', ','].includes(
                  char!)) {
            tokens.push(new Token(TokenType.DELIMITER, char!, null, this.line));
            this.pos++;
          } else if (char === '=') {  // Equality operator
            tokens.push(new Token(TokenType.OPERATOR, '=', null, this.line));
            this.pos++;
          } else if (char !== null) {
            tokens.push(new Token(
                TokenType.ERROR, char!, 'Unknown character', this.line));
            this.pos++;
          } else {
            break;  // EOF
          }
        } else {
          // We were in a state, but hit a char that stops it.
          // This is an accepting state?
          if (this.accepting.has(state)) {
            const type = this.accepting.get(state)!;
            // Post-processing for Keywords vs Identifiers
            if (type === TokenType.IDENTIFIER &&
                this.keywords.has(lexeme.toLowerCase())) {
              tokens.push(
                  new Token(TokenType.KEYWORD, lexeme, null, startLine));
            } else if (type === TokenType.INTEGER) {
              tokens.push(new Token(type, lexeme, parseInt(lexeme), startLine));
            } else if (type === TokenType.FLOAT) {
              tokens.push(
                  new Token(type, lexeme, parseFloat(lexeme), startLine));
            } else if (type === TokenType.STRING) {
              // strip quotes
              tokens.push(new Token(
                  type, lexeme, lexeme.substring(1, lexeme.length - 1),
                  startLine));
            } else {
              tokens.push(new Token(type, lexeme, null, startLine));
            }
          } else {
            // Special handling for PRE_FLOAT (123.)
            if (state === LexerTable.S_PRE_FLOAT) {
              // Backtrack the dot, emit INTEGER
              this.pos--;
              if (char === '\n')
                this.line--;  // char was the one *causing* the error, but we
                              // consumed 'DOT' before that.
              // Wait, 'char' is the CURRENT char (the one that caused the
              // error/transition fail). It was not consumed yet into lexeme? In
              // my loop: if (nextState !== ERROR) { ... pos++ ... } else { ...
              // logic ... } So 'char' is the Lookahead. it is NOT in lexeme.
              // Lexeme contains "123.".
              // So we need to put back '.'.
              this.pos--;  // Put back '.'
              lexeme = lexeme.slice(0, -1);
              tokens.push(new Token(
                  TokenType.INTEGER, lexeme, parseInt(lexeme), startLine));
            } else {
              tokens.push(new Token(
                  TokenType.ERROR, lexeme, 'Unexpected end of token',
                  startLine));
            }
          }

          // Reset
          state = LexerTable.S_START;
          lexeme = '';
          startLine = this.line;
          // Do NOT consume char, loop again to process it from START
        }
      }
    }
    return tokens;
  }
}