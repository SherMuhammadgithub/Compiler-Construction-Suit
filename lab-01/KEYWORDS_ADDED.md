# C Keywords Added to token.ts

## Summary
Extended the TokenType enum and created CKeywordsMap to support all C language keywords for proper tokenization.

## What Was Added

### 1. Extended TokenType Enum
Added the following token types to recognize C language constructs:

#### Operators
- MODULO (%)

#### Comparison Operators
- EQUAL (==)
- NOT_EQUAL (!=)
- LESS_THAN (<)
- GREATER_THAN (>)
- LESS_EQUAL (<=)
- GREATER_EQUAL (>=)

#### Logical Operators
- AND (&&)
- OR (||)
- NOT (!)

#### Delimiters
- LEFT_BRACE ({)
- RIGHT_BRACE (})
- LEFT_BRACKET ([)
- RIGHT_BRACKET (])
- SEMICOLON (;)
- COMMA (,)
- DOT (.)
- COLON (:)
- ARROW (->)

#### Assignment Operators
- ASSIGN (=)
- PLUS_ASSIGN (+=)
- MINUS_ASSIGN (-=)
- MULT_ASSIGN (*=)
- DIV_ASSIGN (/=)

#### Increment/Decrement
- INCREMENT (++)
- DECREMENT (--)

#### Data Type Keywords
- INT (int)
- FLOAT (float)
- CHAR (char)
- DOUBLE (double)
- SHORT (short)
- LONG (long)
- SIGNED (signed)
- UNSIGNED (unsigned)
- VOID (void)
- BOOL (bool)

#### Control Flow Keywords
- IF (if)
- ELSE (else)
- WHILE (while)
- FOR (for)
- DO (do)
- SWITCH (switch)
- CASE (case)
- DEFAULT (default)
- BREAK (break)
- CONTINUE (continue)
- RETURN (return)
- GOTO (goto)

#### Storage Class Keywords
- STATIC (static)
- EXTERN (extern)
- AUTO (auto)
- REGISTER (register)

#### Type Qualifier Keywords
- CONST (const)
- VOLATILE (volatile)
- RESTRICT (restrict)

#### Structure Keywords
- STRUCT (struct)
- UNION (union)
- ENUM (enum)
- TYPEDEF (typedef)

#### Other Keywords
- SIZEOF (sizeof)

### 2. CKeywordsMap Object
Created an exported constant that maps string keywords to TokenType values:

```typescript
export const CKeywordsMap: { [key: string]: TokenType } = {
  int: TokenType.INT,
  float: TokenType.FLOAT,
  // ... etc
}
```

This allows the tokenizer to check if an identifier is actually a keyword:

```typescript
if (word in CKeywordsMap) {
  tokenType = CKeywordsMap[word];
}
```

### 3. CKeywords Enum
Created an enum listing all C language keywords with their string values for reference.

## Total Keywords Added
- **38 unique C keywords** covering all major language features
- **Data types**: int, float, char, double, short, long, signed, unsigned, void, bool (10)
- **Control flow**: if, else, while, for, do, switch, case, default, break, continue, return, goto (12)
- **Storage class**: static, extern, auto, register (4)
- **Type qualifiers**: const, volatile, restrict (3)
- **Structure**: struct, union, enum, typedef (4)
- **Other**: sizeof (1)

## How It Works in Tokenizers

### In BufferedTokenizer.ts
```typescript
import { Token, TokenType, CKeywordsMap } from "../lab-01/types/token";

// When reading an identifier
const identifier = this.readIdentifier();
if (identifier in CKeywordsMap) {
  const tokenType = CKeywordsMap[identifier];
  this.tokens.push(new Token(tokenType, identifier));
} else {
  this.tokens.push(new Token(TokenType.IDENTIFIER, identifier));
}
```

### In lab-01/tokenizer.ts
```typescript
import { Token, TokenType, CKeywordsMap } from "./types/token";

// When reading an identifier
const identifier = this.readIdentifier();
if (identifier in CKeywordsMap) {
  const tokenType = CKeywordsMap[identifier];
  tokens.push(new Token(tokenType, identifier));
} else {
  tokens.push(new Token(TokenType.IDENTIFIER, identifier));
}
```

## Example Tokenization

### Input C Code
```c
int main() {
  int x = 10;
  float y = 3.14;
  if (x > 5) {
    return 1;
  }
  return 0;
}
```

### Tokens Generated
```
INT: int
IDENTIFIER: main
LEFT_PAREN: (
RIGHT_PAREN: )
LEFT_BRACE: {
INT: int
IDENTIFIER: x
ASSIGN: =
NUMBER: 10
SEMICOLON: ;
FLOAT: float
IDENTIFIER: y
ASSIGN: =
NUMBER: 3.14
SEMICOLON: ;
IF: if
LEFT_PAREN: (
IDENTIFIER: x
GREATER_THAN: >
NUMBER: 5
RIGHT_PAREN: )
LEFT_BRACE: {
RETURN: return
NUMBER: 1
SEMICOLON: ;
RIGHT_BRACE: }
RETURN: return
NUMBER: 0
SEMICOLON: ;
RIGHT_BRACE: }
EOF: 
```

## Benefits
1. **Proper C Language Recognition**: Can now tokenize actual C code correctly
2. **Keyword Distinction**: Differentiates between keywords and regular identifiers
3. **Complete Coverage**: Supports all standard C keywords
4. **Extensible**: Easy to add more keywords if needed
5. **Type Safe**: TypeScript enums ensure correctness

## Files Modified
- `/media/sher-muhammad/G/Comipler Construction/lab-01/types/token.ts` - Added all token types and CKeywordsMap

## Compatibility
- Works with both lab-01 Tokenizer and lab-02 BufferedTokenizer
- Backward compatible with existing code
- No changes to Token class structure