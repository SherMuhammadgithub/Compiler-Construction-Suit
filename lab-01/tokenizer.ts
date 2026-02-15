import { Token, TokenType } from "./types/token";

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
    while (this.currentChar !== null && this.currentChar.match(/[a-zA-Z_]/)) {
      result += this.currentChar;
      this.advance();
    }
    return result;
  }

  tokenize(): Token[] {
    let tokens = new Array<Token>();
    while (this.currentChar !== null) {
      this.skipWhiteSpace();
      if (this.currentChar === null) {
        break; // Exit the loop instead of pushing EOF here
      } else if (this.currentChar === "+") {
        tokens.push(new Token(TokenType.PLUS, "+"));
        this.advance();
      } else if (this.currentChar === "-") {
        tokens.push(new Token(TokenType.MINUS, "-"));
        this.advance();
      } else if (this.currentChar === "*") {
        tokens.push(new Token(TokenType.MULTIPLY, "*"));
        this.advance();
      } else if (this.currentChar === "/") {
        tokens.push(new Token(TokenType.DIVIDE, "/"));
        this.advance();
      } else if (this.currentChar === "(") {
        tokens.push(new Token(TokenType.LEFT_PAREN, "("));
        this.advance();
      } else if (this.currentChar === ")") {
        tokens.push(new Token(TokenType.RIGHT_PAREN, ")"));
        this.advance();
      } else if (this.currentChar === "=") {
        tokens.push(new Token(TokenType.EQUAL, "="));
        this.advance();
      } else if (this.currentChar.match(/[0-9]/)) {
        tokens.push(new Token(TokenType.NUMBER, this.readNumber()));
        // readNumber already advances
      } else if (this.currentChar.match(/[a-zA-Z_]/)) {
        tokens.push(new Token(TokenType.IDENTIFIER, this.readIdentifier()));
        // readIdentifier already advances
      } else {
        throw new Error(`Unexpected character: ${this.currentChar}`);
      }
    }
    tokens.push(new Token(TokenType.EOF, ""));
    return tokens;
  }
}
