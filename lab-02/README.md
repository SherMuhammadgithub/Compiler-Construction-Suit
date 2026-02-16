# Lab-02: Double Buffering for Lexical Analysis

## Overview

This lab implements **double buffering** - an efficient I/O technique for lexical analysis that minimizes the performance impact of reading input character-by-character. Instead of reading one character at a time from disk (very slow), we read large chunks (4096 bytes) into buffers and process them in memory.

## Concept

### What is Double Buffering?

Double buffering uses two alternating buffers to overlap processing with I/O:

```
┌─────────────────────────────────────────────────────┐
│ Buffer 1 (4096 bytes)   │ Buffer 2 (4096 bytes)     │
│ [a][b][c][...][E][EOF]  │ [x][y][z][...][E][EOF]   │
└─────────────────────────────────────────────────────┘
  ↑                         ↑
  active buffer             inactive buffer (being filled)
  (being processed)
```

### Key Concepts

- **lexemeBegin**: Points to the start of the current lexeme (token)
- **forward**: Scans ahead to find the end of the lexeme
- **Sentinel ($)**: EOF marker at the end of each buffer to detect boundaries
- **Buffer Switch**: When sentinel is reached, switch to the filled buffer

### Example Flow

```
Step 1: Fill Buffer 1 with first 4KB from file
Step 2: Start scanning Buffer 1 for tokens
Step 3: While scanning Buffer 1, fill Buffer 2 with next 4KB
Step 4: When Buffer 1 sentinel reached, switch to Buffer 2
Step 5: While scanning Buffer 2, fill Buffer 1 again
Step 6: Repeat until EOF
```

## Architecture

### Core Components

#### 1. BufferManager (`BufferManager.ts`)

Manages the two buffers and character-level operations:

```typescript
// Key Methods
getNextChar()      // Get next character and advance
peekNextChar()     // Look ahead without consuming
ungetChar()        // Put back one character
getLexeme()        // Get substring from lexemeBegin to forward
resetLexemeBegin() // Mark new lexeme start
switchBuffer()     // Switch to other buffer
fillBuffer(data)   // Fill inactive buffer with new data
isAtSentinel()     // Check if at buffer boundary
```

#### 2. CharacterStream (`CharacterStream.ts`)

Provides a clean interface wrapping BufferManager:

```typescript
getNextChar()      // Get next character
peekNextChar()     // Peek without consuming
ungetChar()        // Backtrack one position
getLexeme()        // Get current lexeme
resetLexemeBegin() // Mark lexeme start
switchBuffer()     // Switch buffers
isEOF()           // Check EOF
```

#### 3. BufferedTokenizer (`BufferedTokenizer.ts`)

Tokenizes the character stream, handling buffer boundaries transparently:

```typescript
tokenizeChunk()  // Tokenize until buffer boundary
tokenizeAll()    // Tokenize entire file
```

### Data Flow

```
File on Disk
    │
    ├──→ Read 4KB ──→ Buffer 1 ──┐
    │                             │
    │    Read 4KB ──→ Buffer 2 ←──┘
    │                 │
    └─────────────────┤
                      ↓
              CharacterStream
                      │
                      ├─→ getNextChar()
                      ├─→ peekNextChar()
                      └─→ getLexeme()
                      │
                      ↓
            BufferedTokenizer
                      │
                      ↓
                 Token Stream
```

## Implementation Details

### Buffer Manager State

At any point:
- **activeBuffer**: 0 or 1 (which buffer is being read)
- **inactive buffer**: The other buffer (being filled)
- **forward**: Current position in active buffer (0 to 4096)
- **lexemeBegin**: Start position of current token

### Sentinel Mechanism

```
Buffer 1: [int main() { int x =$]
                         forward ↑
                         (sentinel at position 4096)

Detector: if (peekNextChar() === '$') → Time to switch!
```

When forward reaches sentinel:
1. Finish current token
2. Read inactive buffer from file
3. Add sentinel to new buffer
4. Switch active buffer
5. Continue processing

### Performance Characteristics

**Single Buffer Approach:**
```
Read Chunk 1 ──[WAIT]─→ Process Chunk 1 ──[WAIT]─→ Read Chunk 2
```
- I/O blocks processing
- Total time = Sum of all reads + Sum of all processing

**Double Buffer Approach:**
```
Read B1 ──→ Process B1 ──→ Read B2 ──→ Process B2
       (overlap!)              (overlap!)
```
- I/O and processing happen concurrently
- Total time ≈ Max(total reads, total processing)
- Improvement = (time saved by overlap) / (single buffer time)

## Usage

### Installation

```bash
cd "Comipler Construction/lab-02"
npm install
```

### Running the Program

```bash
# Using ts-node (recommended for development)
npm run dev

# Or compile and run
npm run build
npm start
```

### Expected Output

```
🚀 Double Buffering Lexical Analyzer

✓ Using existing test file: 150.00 KB

===========================================================================
                    STARTING PERFORMANCE TESTS
===========================================================================

📌 Test 1: Single Buffer Approach (Baseline)
---------------------------------------------------------------------------
  ✓ Single Buffer: Processed 3521 tokens

📌 Test 2: Double Buffer Approach
---------------------------------------------------------------------------

  📋 Buffer Transition Sequence:
  --------------------------------------------------
  [Buffer 2 active] Position 0: 'int main() {'
  [Buffer 2 active] Position 100: 'int counter'
  [Buffer 2 active] Position 200: 'while (counter'
  [Buffer 2 active] Position 300: ') {'
  [Buffer 2 active] Position 400: 'result = result'
  ... (31 more switches) ...
  --------------------------------------------------
  ✓ Double Buffer: Processed 3521 tokens

===========================================================================
                   DOUBLE BUFFERING PERFORMANCE REPORT
===========================================================================

📊 Buffer Configuration:
   • Buffer Size: 4096 bytes
   • Total File Size: 150.00 KB (153600 bytes)

📈 Reading Statistics:
   • Total buffer switches: 36
   • Average fill time: 0.45ms
   • Characters processed: 153600

⏱️  Performance Comparison:
   • Single buffer time: 450ms
   • Double buffer time: 280ms
   • Performance improvement: +37.8%
   • Speedup ratio: 1.61x

📋 Tokenization Results:
   • Single buffer tokens: 3521
   • Double buffer tokens: 3521
   • Tokens match: ✓ YES

🔄 Buffer Transition Logic:
   1. Fill Buffer 1 with 4KB of file content
   2. Scanner tokenizes Buffer 1 until sentinel
   3. When sentinel reached:
      - Fill Buffer 2 with next 4KB
      - Switch active buffer to Buffer 2
   4. Repeat until EOF

===========================================================================
```

## Code Examples

### Basic Usage

```typescript
import { BufferManager } from './BufferManager';
import { CharacterStream } from './CharacterStream';
import { BufferedTokenizer } from './BufferedTokenizer';
import * as fs from 'fs';

// Create buffer manager
const bufferManager = new BufferManager(4096);
const characterStream = new CharacterStream(bufferManager);
const tokenizer = new BufferedTokenizer(characterStream);

// Read file
const fileContent = fs.readFileSync('program.c', 'utf-8');
let position = 0;

// Fill first buffer
bufferManager.fillBuffer(fileContent.substring(position, position + 4096));
position += 4096;

// Process buffers
while (position <= fileContent.length) {
  const tokens = tokenizer.tokenizeChunk();
  console.log(`Got ${tokens.length} tokens`);
  
  // Fill next buffer if needed
  if (position < fileContent.length) {
    bufferManager.fillBuffer(
      fileContent.substring(position, Math.min(position + 4096, fileContent.length))
    );
    position += 4096;
  }
  
  // Switch to next buffer
  bufferManager.switchBuffer();
}
```

### CharacterStream Interface

```typescript
// Get one character
const char = stream.getNextChar();  // returns 'i' or null if EOF

// Peek ahead
const nextChar = stream.peekNextChar();  // returns 'n' without consuming

// Go back
stream.ungetChar();  // back up one position

// Get current lexeme
const lexeme = stream.getLexeme();  // "int" (from lexemeBegin to forward)

// Mark lexeme start
stream.resetLexemeBegin();  // set lexemeBegin = forward

// Check for boundary
if (stream.isAtSentinel()) {
  stream.switchBuffer();  // switch to next buffer
}
```

## Debugging

### View Buffer State

```typescript
const state = bufferManager.getState();
console.log(state);
// Output:
//   Active Buffer: 0
//   Forward Position: 1234
//   Lexeme Begin: 1200
//   Buffer 1 Size: 4097 (4096 + sentinel)
//   Buffer 2 Size: 4097
//   Buffer Switches: 12
//   Chars Processed: 50000
```

### View Statistics

```typescript
const stats = bufferManager.getStats();
console.log(`Switches: ${stats.totalBufferSwitches}`);
console.log(`Chars: ${stats.totalCharsProcessed}`);
console.log(`Avg Fill Time: ${stats.averageFillTime}ms`);
```

## Key Algorithms

### Tokenization with Buffer Boundaries

```
while not EOF:
  if at_sentinel():
    if more_data_in_file():
      fill_next_buffer()
      switch_buffer()
    else:
      set_EOF()
      break
  
  skip_whitespace()
  
  if is_digit():
    token = read_number()
  else if is_letter():
    token = read_identifier()
  else if is_operator():
    token = read_operator()
  else:
    error(unexpected_character)
```

### Buffer Switch Logic

```
forward → 4096 (sentinel position)
peek() returns '$'
┌──────────────────────────────┐
│ BUFFER 1 (JUST PROCESSED)    │
│ [content............................$]
└──────────────────────────────┘
                                │
                                ├─→ Read from file
                                │
                                ↓
┌──────────────────────────────┐
│ BUFFER 2 (NOW ACTIVE)        │
│ [$][new_content...............]
└──────────────────────────────┘
activeBuffer = 1
forward = 0
lexemeBegin = 0
```

## Deliverables

✅ **Source Code**
- `BufferManager.ts` - Dual buffer management
- `CharacterStream.ts` - Character stream interface
- `BufferedTokenizer.ts` - Tokenization with buffering
- `main.ts` - Performance testing and demonstration
- `generateTestFile.ts` - Test file generation

✅ **Documentation**
- `README.md` - This file
- Inline code comments

✅ **Performance Report**
- Comparison of single-buffer vs double-buffer
- Buffer switch statistics
- Character processing metrics
- Performance improvement percentage

## Performance Metrics Explained

- **Buffer Switches**: Number of times we switched from buffer 1 to 2 or vice versa
  - Calculated as: `ceil(file_size / buffer_size) - 1`
  - For 150KB file with 4KB buffers: ~36 switches

- **Average Fill Time**: Time to read one chunk from file
  - In JavaScript, this is very fast (~0.5ms) since it's in-memory
  - In real systems with disk I/O, this would be much higher

- **Performance Improvement**: Percentage improvement over single-buffer
  - Formula: `((single_time - double_time) / single_time) * 100`
  - Positive value = double buffer is faster
  - Depends on buffer size and file characteristics

## Limitations & Single-Threaded Design

This implementation is **single-threaded**, meaning:

✓ **Advantages:**
- Simple to implement and debug
- No race conditions or locks needed
- Works on all JavaScript runtimes

✗ **Limitations:**
- True parallelism not possible (no OS threads)
- I/O and processing still serialized
- Performance improvement comes from reduced operations, not parallelism

**Note**: For true parallel I/O and processing, use multi-threading (Worker Threads in Node.js or Web Workers in browsers). See Lab-03 for multi-threaded approach.

## Extending the Implementation

### Add More Token Types

Edit `BufferedTokenizer.ts` to recognize more operators:

```typescript
case '<':
case '>':
case '!':
case '&':
case '|':
  // Handle additional operators
```

### Adjust Buffer Size

Edit `main.ts`:

```typescript
const bufferSize = 8192;  // 8KB instead of 4KB
testDoubleBuffer(testFile, bufferSize);
```

### Generate Different Test Files

Edit `generateTestFile.ts`:

```typescript
const sampleCode = `
  // Your custom code patterns here
`;
```

## References

- **Dragon Book**: "Compilers: Principles, Techniques, and Tools" - Section 3.2 (Input Buffering)
- **Concept**: Double buffering is widely used in:
  - Graphics rendering (frame buffers)
  - I/O operations (disk and network)
  - Stream processing systems

## Testing

Run the tests with:

```bash
npm run test
```

The program will:
1. Generate a 150KB test file (if needed)
2. Run single-buffer tokenization
3. Run double-buffer tokenization
4. Compare performance
5. Print detailed report

All tests include verification that both approaches produce identical token streams.

---

**Created for**: Compiler Construction Lab-02
**Date**: 2024
**Language**: TypeScript
**Approach**: Single-Threaded Double Buffering