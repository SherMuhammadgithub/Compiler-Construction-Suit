import * as fs from "fs";
import * as path from "path";
import { BufferManager } from "./BufferManager";
import { CharacterStream } from "./CharacterStream";
import { BufferedTokenizer } from "./BufferedTokenizer";
import { generateTestFile } from "./generateTestFile";
import { Tokenizer } from "../lab-01/tokenizer";
import { Token } from "../lab-01/types/token";

/**
 * Test single-buffer approach
 */
function testSingleBuffer(filePath: string): Token[] {
  try {
    const fileContent = fs.readFileSync(filePath, "utf-8");
    const tokenizer = new Tokenizer(fileContent);
    const tokens = tokenizer.tokenize();
    return tokens;
  } catch (error) {
    console.error("Error in single buffer test:", error);
    return [];
  }
}

/**
 * Test double-buffer approach
 */
function testDoubleBuffer(
  filePath: string,
  bufferSize: number = 4096,
): Token[] {
  try {
    const bufferManager = new BufferManager(bufferSize);
    const characterStream = new CharacterStream(bufferManager);
    const tokenizer = new BufferedTokenizer(characterStream);

    const fileContent = fs.readFileSync(filePath, "utf-8");
    let filePosition = 0;
    let totalTokens: Token[] = [];

    // Fill first buffer
    const firstChunk = fileContent.substring(0, bufferSize);
    bufferManager.fillBuffer(firstChunk);
    filePosition += bufferSize;

    // Process file with double buffering
    while (filePosition <= fileContent.length || !bufferManager.getIsEOF()) {
      const chunkTokens = tokenizer.tokenizeChunk();
      totalTokens = totalTokens.concat(chunkTokens);

      if (bufferManager.isAtSentinel()) {
        if (filePosition < fileContent.length) {
          characterStream.getNextChar();

          const nextChunk = fileContent.substring(
            filePosition,
            Math.min(filePosition + bufferSize, fileContent.length),
          );
          bufferManager.fillBuffer(nextChunk);
          filePosition += bufferSize;

          bufferManager.switchBuffer();
        } else {
          bufferManager.setEOF();
          characterStream.getNextChar();
          break;
        }
      }
    }

    return totalTokens;
  } catch (error) {
    console.error("Error in double buffer test:", error);
    return [];
  }
}

/**
 * Main execution
 */
function main(): void {
  const testFile = path.join(__dirname, "test_program.txt");

  // Generate test file if it doesn't exist
  if (!fs.existsSync(testFile)) {
    generateTestFile(testFile, 150);
  }

  console.log("=== SINGLE BUFFER TOKENS ===");
  const singleTokens = testSingleBuffer(testFile);
  singleTokens.forEach((token) => {
    console.log(`${token.type}: ${token.value}`);
  });

  console.log("\n=== DOUBLE BUFFER TOKENS ===");
  const doubleTokens = testDoubleBuffer(testFile);
  doubleTokens.forEach((token) => {
    console.log(`${token.type}: ${token.value}`);
  });

  console.log(`\nTotal Single Buffer Tokens: ${singleTokens.length}`);
  console.log(`Total Double Buffer Tokens: ${doubleTokens.length}`);
}

main();
