import * as fs from "fs";

export interface BufferStats {
  totalBufferSwitches: number;
  totalCharsProcessed: number;
  averageFillTime: number;
  processingTime: number;
  totalTime: number;
  performanceImprovement: string;
}

export class BufferManager {
  private buffer1: string;
  private buffer2: string;
  private activeBuffer: number; // 0 or 1
  private forward: number; // Current position in active buffer
  private lexemeBegin: number; // Start of current lexeme in active buffer
  private bufferSize: number;
  private sentinel: string = "$";
  private bufferSwitchCount: number = 0;
  private charsProcessed: number = 0;
  private fillTimes: number[] = [];
  private isEOF: boolean = false;

  constructor(bufferSize: number = 4096) {
    this.buffer1 = "";
    this.buffer2 = "";
    this.activeBuffer = 0; // Start with buffer 0
    this.forward = 0;
    this.lexemeBegin = 0;
    this.bufferSize = bufferSize;
  }

  /**
   * Get next character from active buffer
   */
  getNextChar(): string | null {
    const activeBufferContent =
      this.activeBuffer === 0 ? this.buffer1 : this.buffer2;

    if (this.forward >= activeBufferContent.length) {
      return null;
    }

    const char = activeBufferContent[this.forward];
    this.forward++;
    this.charsProcessed++;

    return char;
  }

  /**
   * Look at next character without consuming it
   */
  peekNextChar(): string | null {
    const activeBufferContent =
      this.activeBuffer === 0 ? this.buffer1 : this.buffer2;

    if (this.forward >= activeBufferContent.length) {
      return null;
    }

    return activeBufferContent[this.forward];
  }

  /**
   * Go back one character
   */
  ungetChar(): void {
    if (this.forward > 0) {
      this.forward--;
      this.charsProcessed--;
    }
  }

  /**
   * Get current lexeme (substring from lexemeBegin to forward)
   */
  getLexeme(): string {
    const activeBufferContent =
      this.activeBuffer === 0 ? this.buffer1 : this.buffer2;
    return activeBufferContent.substring(this.lexemeBegin, this.forward);
  }

  /**
   * Mark the beginning of a new lexeme
   */
  resetLexemeBegin(): void {
    this.lexemeBegin = this.forward;
  }

  /**
   * Check if we've reached the sentinel character
   */
  isAtSentinel(): boolean {
    const char = this.peekNextChar();
    return char === this.sentinel;
  }

  /**
   * Switch to the other buffer
   */
  switchBuffer(): void {
    this.activeBuffer = this.activeBuffer === 0 ? 1 : 0;
    this.forward = 0;
    this.lexemeBegin = 0;
    this.bufferSwitchCount++;
  }

  /**
   * Fill inactive buffer with data
   */
  fillBuffer(data: string): void {
    const inactiveBuffer = this.activeBuffer === 0 ? 1 : 0;

    // Add sentinel at the end
    const bufferData = data.length > 0 ? data + this.sentinel : this.sentinel;

    if (inactiveBuffer === 0) {
      this.buffer1 = bufferData;
    } else {
      this.buffer2 = bufferData;
    }
  }

  /**
   * Get the inactive buffer number
   */
  getInactiveBuffer(): number {
    return this.activeBuffer === 0 ? 1 : 0;
  }

  /**
   * Record fill time (in milliseconds)
   */
  recordFillTime(time: number): void {
    this.fillTimes.push(time);
  }

  /**
   * Set EOF flag
   */
  setEOF(): void {
    this.isEOF = true;
  }

  /**
   * Check if EOF
   */
  getIsEOF(): boolean {
    return this.isEOF;
  }

  /**
   * Get statistics
   */
  getStats(): BufferStats {
    const avgFillTime =
      this.fillTimes.length > 0
        ? this.fillTimes.reduce((a, b) => a + b, 0) / this.fillTimes.length
        : 0;

    return {
      totalBufferSwitches: this.bufferSwitchCount,
      totalCharsProcessed: this.charsProcessed,
      averageFillTime: avgFillTime,
      processingTime: 0,
      totalTime: 0,
      performanceImprovement: "0%",
    };
  }

  /**
   * Get current state (for debugging)
   */
  getState(): string {
    return `
      Active Buffer: ${this.activeBuffer}
      Forward Position: ${this.forward}
      Lexeme Begin: ${this.lexemeBegin}
      Buffer 1 Size: ${this.buffer1.length}
      Buffer 2 Size: ${this.buffer2.length}
      Buffer Switches: ${this.bufferSwitchCount}
      Chars Processed: ${this.charsProcessed}
    `;
  }

  /**
   * Reset the manager (for testing)
   */
  reset(): void {
    this.buffer1 = "";
    this.buffer2 = "";
    this.activeBuffer = 0;
    this.forward = 0;
    this.lexemeBegin = 0;
    this.bufferSwitchCount = 0;
    this.charsProcessed = 0;
    this.fillTimes = [];
    this.isEOF = false;
  }

  /**
   * Get active buffer content (for debugging)
   */
  getActiveBufferContent(): string {
    return this.activeBuffer === 0 ? this.buffer1 : this.buffer2;
  }

  /**
   * Get inactive buffer content (for debugging)
   */
  getInactiveBufferContent(): string {
    return this.activeBuffer === 0 ? this.buffer2 : this.buffer1;
  }
}
