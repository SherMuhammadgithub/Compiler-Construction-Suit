import { BufferManager } from "./BufferManager";

export class CharacterStream {
  private bufferManager: BufferManager;

  constructor(bufferManager: BufferManager) {
    this.bufferManager = bufferManager;
  }

  /**
   * Get next character and advance position
   */
  getNextChar(): string | null {
    return this.bufferManager.getNextChar();
  }

  /**
   * Peek at next character without consuming it
   */
  peekNextChar(): string | null {
    return this.bufferManager.peekNextChar();
  }

  /**
   * Put back one character
   */
  ungetChar(): void {
    this.bufferManager.ungetChar();
  }

  /**
   * Get current lexeme (from lexemeBegin to forward)
   */
  getLexeme(): string {
    return this.bufferManager.getLexeme();
  }

  /**
   * Reset lexeme begin marker to current position
   */
  resetLexemeBegin(): void {
    this.bufferManager.resetLexemeBegin();
  }

  /**
   * Check if at sentinel (buffer boundary)
   */
  isAtSentinel(): boolean {
    return this.bufferManager.isAtSentinel();
  }

  /**
   * Switch to next buffer
   */
  switchBuffer(): void {
    this.bufferManager.switchBuffer();
  }

  /**
   * Check if EOF reached
   */
  isEOF(): boolean {
    return this.bufferManager.getIsEOF();
  }

  /**
   * Get buffer manager reference
   */
  getBufferManager(): BufferManager {
    return this.bufferManager;
  }
}
