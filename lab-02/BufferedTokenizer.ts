import { Token, TokenType, CKeywordsMap } from "../lab-01/types/token";
import { CharacterStream } from "./CharacterStream";

export class BufferedTokenizer {
  private stream: CharacterStream;
  private tokens: Token[] = [];

  constructor(stream: CharacterStream) {
    this.stream = stream;
  }

  /**
   * Skip whitespace characters
   */
  private skipWhiteSpace(): void {
    while (this.stream.peekNextChar() !== null) {
      const char = this.stream.peekNextChar();
      if (char === " " || char === "\t" || char === "\n" || char === "\r") {
        this.stream.getNextChar();
      } else {
        break;
      }
    }
  }

  /**
   * Read a number (integer or float)
   */
  private readNumber(): number {
    let result = "";
    let hasDot = false;

    while (this.stream.peekNextChar() !== null) {
      const char = this.stream.peekNextChar()!;

      if (/[0-9]/.test(char)) {
        result += this.stream.getNextChar();
      } else if (char === "." && !hasDot) {
        hasDot = true;
        result += this.stream.getNextChar();
      } else {
        break;
      }
    }

    return hasDot ? parseFloat(result) : parseInt(result);
  }

  /**
   * Read an identifier or keyword
   */
  private readIdentifier(): string {
    let result = "";

    while (this.stream.peekNextChar() !== null) {
      const char = this.stream.peekNextChar()!;

      if (/[a-zA-Z0-9_]/.test(char)) {
        result += this.stream.getNextChar();
      } else {
        break;
      }
    }

    return result;
  }

  /**
   * Check if a string is a C keyword
   */
  private isKeyword(word: string): boolean {
    return word in CKeywordsMap;
  }

  /**
   * Get the token type for a keyword
   */
  private getKeywordTokenType(word: string): TokenType {
    return CKeywordsMap[word] || TokenType.IDENTIFIER;
  }

  /**
   * Tokenize one chunk of the stream until buffer boundary
   */
  tokenizeChunk(): Token[] {
    this.tokens = [];

    while (true) {
      // Check if we hit sentinel (buffer boundary)
      if (this.stream.isAtSentinel()) {
        const char = this.stream.getNextChar();
        // If we've consumed the sentinel and EOF, we're done
        if (this.stream.isEOF()) {
          break;
        }
        // Otherwise, switch buffer and continue
        if (char === "$") {
          this.stream.switchBuffer();
          break; // Exit this chunk to allow buffer switch
        }
      }

      this.skipWhiteSpace();

      const char = this.stream.peekNextChar();

      if (char === null || char === "$") {
        break;
      }

      this.stream.resetLexemeBegin();

      switch (char) {
        case "(":
          this.stream.getNextChar();
          this.tokens.push(new Token(TokenType.LEFT_PAREN, "("));
          break;

        case ")":
          this.stream.getNextChar();
          this.tokens.push(new Token(TokenType.RIGHT_PAREN, ")"));
          break;

        case "*":
          this.stream.getNextChar();
          if (this.stream.peekNextChar() === "=") {
            this.stream.getNextChar();
            this.tokens.push(new Token(TokenType.MULT_ASSIGN, "*="));
          } else {
            this.tokens.push(new Token(TokenType.MULTIPLY, "*"));
          }
          break;

        case "/":
          this.stream.getNextChar();
          if (this.stream.peekNextChar() === "=") {
            this.stream.getNextChar();
            this.tokens.push(new Token(TokenType.DIV_ASSIGN, "/="));
          } else {
            this.tokens.push(new Token(TokenType.DIVIDE, "/"));
          }
          break;

        case "=":
          this.stream.getNextChar();
          if (this.stream.peekNextChar() === "=") {
            this.stream.getNextChar();
            this.tokens.push(new Token(TokenType.EQUAL, "=="));
          } else {
            this.tokens.push(new Token(TokenType.ASSIGN, "="));
          }
          break;

        case ";":
          this.stream.getNextChar();
          this.tokens.push(new Token(TokenType.SEMICOLON, ";"));
          break;

        case ",":
          this.stream.getNextChar();
          this.tokens.push(new Token(TokenType.COMMA, ","));
          break;

        case "{":
          this.stream.getNextChar();
          this.tokens.push(new Token(TokenType.LEFT_BRACE, "{"));
          break;

        case "}":
          this.stream.getNextChar();
          this.tokens.push(new Token(TokenType.RIGHT_BRACE, "}"));
          break;

        case "[":
          this.stream.getNextChar();
          this.tokens.push(new Token(TokenType.LEFT_BRACKET, "["));
          break;

        case "]":
          this.stream.getNextChar();
          this.tokens.push(new Token(TokenType.RIGHT_BRACKET, "]"));
          break;

        case ".":
          this.stream.getNextChar();
          this.tokens.push(new Token(TokenType.DOT, "."));
          break;

        case ":":
          this.stream.getNextChar();
          this.tokens.push(new Token(TokenType.COLON, ":"));
          break;

        case "&":
          this.stream.getNextChar();
          if (this.stream.peekNextChar() === "&") {
            this.stream.getNextChar();
            this.tokens.push(new Token(TokenType.AND, "&&"));
          } else {
            this.tokens.push(new Token(TokenType.AND, "&"));
          }
          break;

        case "|":
          this.stream.getNextChar();
          if (this.stream.peekNextChar() === "|") {
            this.stream.getNextChar();
            this.tokens.push(new Token(TokenType.OR, "||"));
          } else {
            this.tokens.push(new Token(TokenType.OR, "|"));
          }
          break;

        case "!":
          this.stream.getNextChar();
          if (this.stream.peekNextChar() === "=") {
            this.stream.getNextChar();
            this.tokens.push(new Token(TokenType.NOT_EQUAL, "!="));
          } else {
            this.tokens.push(new Token(TokenType.NOT, "!"));
          }
          break;

        case "<":
          this.stream.getNextChar();
          if (this.stream.peekNextChar() === "=") {
            this.stream.getNextChar();
            this.tokens.push(new Token(TokenType.LESS_EQUAL, "<="));
          } else {
            this.tokens.push(new Token(TokenType.LESS_THAN, "<"));
          }
          break;

        case ">":
          this.stream.getNextChar();
          if (this.stream.peekNextChar() === "=") {
            this.stream.getNextChar();
            this.tokens.push(new Token(TokenType.GREATER_EQUAL, ">="));
          } else {
            this.tokens.push(new Token(TokenType.GREATER_THAN, ">"));
          }
          break;

        case "%":
          this.stream.getNextChar();
          this.tokens.push(new Token(TokenType.MODULO, "%"));
          break;

        case "+":
          this.stream.getNextChar();
          if (this.stream.peekNextChar() === "+") {
            this.stream.getNextChar();
            this.tokens.push(new Token(TokenType.INCREMENT, "++"));
          } else if (this.stream.peekNextChar() === "=") {
            this.stream.getNextChar();
            this.tokens.push(new Token(TokenType.PLUS_ASSIGN, "+="));
          } else {
            this.tokens.push(new Token(TokenType.PLUS, "+"));
          }
          break;

        case "-":
          this.stream.getNextChar();
          if (this.stream.peekNextChar() === "-") {
            this.stream.getNextChar();
            this.tokens.push(new Token(TokenType.DECREMENT, "--"));
          } else if (this.stream.peekNextChar() === "=") {
            this.stream.getNextChar();
            this.tokens.push(new Token(TokenType.MINUS_ASSIGN, "-="));
          } else if (this.stream.peekNextChar() === ">") {
            this.stream.getNextChar();
            this.tokens.push(new Token(TokenType.ARROW, "->"));
          } else {
            this.tokens.push(new Token(TokenType.MINUS, "-"));
          }
          break;

        default:
          if (/[0-9]/.test(char)) {
            const num = this.readNumber();
            this.tokens.push(new Token(TokenType.NUMBER, num));
          } else if (/[a-zA-Z_]/.test(char)) {
            const identifier = this.readIdentifier();
            // Check if it's a keyword
            if (this.isKeyword(identifier)) {
              const tokenType = this.getKeywordTokenType(identifier);
              this.tokens.push(new Token(tokenType, identifier));
            } else {
              this.tokens.push(new Token(TokenType.IDENTIFIER, identifier));
            }
          } else {
            this.stream.getNextChar();
            throw new Error(`Unexpected character: ${char}`);
          }
      }
    }

    return this.tokens;
  }

  /**
   * Tokenize entire stream
   */
  tokenizeAll(): Token[] {
    let allTokens: Token[] = [];

    while (!this.stream.isEOF()) {
      const chunkTokens = this.tokenizeChunk();
      allTokens = allTokens.concat(chunkTokens);
    }

    allTokens.push(new Token(TokenType.EOF, ""));
    return allTokens;
  }
}
