import { Token, TokenType, CKeywordsMap } from "./types/token";

export class Tokenizer {
  private text!: string;
  private position!: number;
  private currentChar!: string | null;

  constructor(text: string) {
    this.text = text;
    this.position = 0;
    if (this.position >= this.text.length) {
      this.currentChar = null;
    } else {
      this.currentChar = this.text.charAt(this.position);
    }
  }

  advance() {
    this.position++;
    if (this.position >= this.text.length) {
      this.currentChar = null;
    } else {
      this.currentChar = this.text.charAt(this.position);
    }
  }

  skipWhiteSpace() {
    while (
      this.currentChar === " " ||
      this.currentChar === "\t" ||
      this.currentChar === "\n" ||
      this.currentChar === "\r"
    ) {
      this.advance();
    }
  }

  readNumber() {
    let result = "";
    let hasDot = false;
    while (
      this.currentChar !== null &&
      (this.currentChar.match(/[0-9]/) || (this.currentChar === "." && !hasDot))
    ) {
      result += this.currentChar;
      if (this.currentChar === ".") {
        hasDot = true;
      }
      this.advance();
    }
    return hasDot ? parseFloat(result) : parseInt(result);
  }

  readIdentifier() {
    let result = "";
    while (
      this.currentChar !== null &&
      this.currentChar.match(/[a-zA-Z0-9_]/)
    ) {
      result += this.currentChar;
      this.advance();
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

  tokenize(): Token[] {
    let tokens = new Array<Token>();
    while (this.currentChar !== null) {
      this.skipWhiteSpace();
      if (this.currentChar === null) {
        break;
      } else if (this.currentChar === "+") {
        this.advance();
        if (this.currentChar === "+") {
          this.advance();
          tokens.push(new Token(TokenType.INCREMENT, "++"));
        } else if (this.currentChar === "=") {
          this.advance();
          tokens.push(new Token(TokenType.PLUS_ASSIGN, "+="));
        } else {
          tokens.push(new Token(TokenType.PLUS, "+"));
        }
      } else if (this.currentChar === "-") {
        this.advance();
        if (this.currentChar === "-") {
          this.advance();
          tokens.push(new Token(TokenType.DECREMENT, "--"));
        } else if (this.currentChar === "=") {
          this.advance();
          tokens.push(new Token(TokenType.MINUS_ASSIGN, "-="));
        } else if (this.currentChar === ">") {
          this.advance();
          tokens.push(new Token(TokenType.ARROW, "->"));
        } else {
          tokens.push(new Token(TokenType.MINUS, "-"));
        }
      } else if (this.currentChar === "*") {
        this.advance();
        if (this.currentChar === "=") {
          this.advance();
          tokens.push(new Token(TokenType.MULT_ASSIGN, "*="));
        } else {
          tokens.push(new Token(TokenType.MULTIPLY, "*"));
        }
      } else if (this.currentChar === "/") {
        this.advance();
        if (this.currentChar === "=") {
          this.advance();
          tokens.push(new Token(TokenType.DIV_ASSIGN, "/="));
        } else {
          tokens.push(new Token(TokenType.DIVIDE, "/"));
        }
      } else if (this.currentChar === "%") {
        this.advance();
        tokens.push(new Token(TokenType.MODULO, "%"));
      } else if (this.currentChar === "(") {
        tokens.push(new Token(TokenType.LEFT_PAREN, "("));
        this.advance();
      } else if (this.currentChar === ")") {
        tokens.push(new Token(TokenType.RIGHT_PAREN, ")"));
        this.advance();
      } else if (this.currentChar === "{") {
        tokens.push(new Token(TokenType.LEFT_BRACE, "{"));
        this.advance();
      } else if (this.currentChar === "}") {
        tokens.push(new Token(TokenType.RIGHT_BRACE, "}"));
        this.advance();
      } else if (this.currentChar === "[") {
        tokens.push(new Token(TokenType.LEFT_BRACKET, "["));
        this.advance();
      } else if (this.currentChar === "]") {
        tokens.push(new Token(TokenType.RIGHT_BRACKET, "]"));
        this.advance();
      } else if (this.currentChar === ";") {
        tokens.push(new Token(TokenType.SEMICOLON, ";"));
        this.advance();
      } else if (this.currentChar === ",") {
        tokens.push(new Token(TokenType.COMMA, ","));
        this.advance();
      } else if (this.currentChar === ".") {
        tokens.push(new Token(TokenType.DOT, "."));
        this.advance();
      } else if (this.currentChar === ":") {
        tokens.push(new Token(TokenType.COLON, ":"));
        this.advance();
      } else if (this.currentChar === "=") {
        this.advance();
        if (this.currentChar === "=") {
          this.advance();
          tokens.push(new Token(TokenType.EQUAL, "=="));
        } else {
          tokens.push(new Token(TokenType.ASSIGN, "="));
        }
      } else if (this.currentChar === "!") {
        this.advance();
        if (this.currentChar === "=") {
          this.advance();
          tokens.push(new Token(TokenType.NOT_EQUAL, "!="));
        } else {
          tokens.push(new Token(TokenType.NOT, "!"));
        }
      } else if (this.currentChar === "<") {
        this.advance();
        if (this.currentChar === "=") {
          this.advance();
          tokens.push(new Token(TokenType.LESS_EQUAL, "<="));
        } else {
          tokens.push(new Token(TokenType.LESS_THAN, "<"));
        }
      } else if (this.currentChar === ">") {
        this.advance();
        if (this.currentChar === "=") {
          this.advance();
          tokens.push(new Token(TokenType.GREATER_EQUAL, ">="));
        } else {
          tokens.push(new Token(TokenType.GREATER_THAN, ">"));
        }
      } else if (this.currentChar === "&") {
        this.advance();
        if (this.currentChar === "&") {
          this.advance();
          tokens.push(new Token(TokenType.AND, "&&"));
        } else {
          tokens.push(new Token(TokenType.AND, "&"));
        }
      } else if (this.currentChar === "|") {
        this.advance();
        if (this.currentChar === "|") {
          this.advance();
          tokens.push(new Token(TokenType.OR, "||"));
        } else {
          tokens.push(new Token(TokenType.OR, "|"));
        }
      } else if (this.currentChar.match(/[0-9]/)) {
        tokens.push(new Token(TokenType.NUMBER, this.readNumber()));
      } else if (this.currentChar.match(/[a-zA-Z_]/)) {
        const identifier = this.readIdentifier();
        // Check if it's a C keyword
        if (this.isKeyword(identifier)) {
          const tokenType = this.getKeywordTokenType(identifier);
          tokens.push(new Token(tokenType, identifier));
        } else {
          tokens.push(new Token(TokenType.IDENTIFIER, identifier));
        }
      } else {
        throw new Error(`Unexpected character: ${this.currentChar}`);
      }
    }
    tokens.push(new Token(TokenType.EOF, ""));
    return tokens;
  }
}
