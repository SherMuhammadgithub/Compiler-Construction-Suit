# Compiler Construction Lab 06: Lexical Analysis using Lex/Flex

**Student Name:** Sher Muhammad  
**Registration Number:** 2023-CS-15  
**Course:** Compiler Construction  
**Instructor:** Madam Aliya Farooq  
**Date:** April 2, 2026

---

## 1. Introduction to Lex/Flex

### What is Lex/Flex?

**Lex (Lexical Analyzer Generator)** and **Flex (Fast Lexical Analyzer Generator)** are tools that automatically generate lexical analyzers (scanners) from a set of regular expression patterns.

- **Lex** is the original tool (Unix/Linux)
- **Flex** is the improved, faster version of Lex
- Both read patterns and generate a C program that tokenizes input text

**Purpose:** Break down source code into meaningful tokens (keywords, identifiers, numbers, operators, etc.)

### Why Use Flex?

Without Flex, you would need to manually write complex state machines and pattern matching logic. Flex automates this process by:
- Accepting simple pattern descriptions
- Generating efficient C code
- Handling complex tokenization automatically

---

## 2. Core Concepts

### What is a Token?

A **token** is the smallest meaningful unit of source code. Examples:

| Token Type | Examples |
|-----------|----------|
| **Keyword** | `int`, `float`, `if`, `else`, `while` |
| **Identifier** | Variable names like `x`, `count`, `myVar` |
| **Number** | `123`, `45`, `999` |
| **Operator** | `=`, `+`, `-`, `*`, `/` |
| **Symbol/Delimiter** | `;`, `{`, `}`, `(`, `)` |
| **Whitespace** | Spaces, tabs, newlines (usually ignored) |

### Example: Converting Source Code to Tokens

**Input Code:**
```c
int x = 5;
```

**Tokens Generated:**
```
KEYWORD: int
IDENTIFIER: x
OPERATOR: =
NUMBER: 5
SYMBOL: ;
```

---

## 3. How Lex/Flex Rules Work

### Rule Structure

Each rule in a Flex file has the syntax:

```
pattern { action }
```

- **Pattern:** Regular expression describing what to match
- **Action:** C code to execute when pattern matches

### Common Regular Expression Patterns

| Pattern | Meaning | Examples |
|---------|---------|----------|
| `[0-9]+` | One or more digits | `123`, `0`, `999` |
| `[a-zA-Z_][a-zA-Z0-9_]*` | Identifier (letter/underscore start) | `x`, `count`, `_var` |
| `"int"` | Exact literal string | Matches `int` |
| `[ \t\n]+` | Whitespace characters | Spaces, tabs, newlines |
| `.` | Any single character | Catch-all pattern |

### Special Variable: `yytext`

When a pattern matches, the matched text is stored in `yytext`, which you can use in your action:

```c
[0-9]+  { printf("Found number: %s\n", yytext); }
```

---

## 4. How Lex/Flex Works (Simple Overview)

### File Structure

A Flex file has three sections:

```
%{
  /* Definitions: C headers, includes */
%}

%%
  /* Rules: pattern-action pairs */
%%

/* User Code: main function and helper functions */
```

### Processing Steps

1. **Input:** User provides Flex file (`lexer.l`)
2. **Flex Processing:** Flex reads patterns and generates C code
3. **Compilation:** Compile generated C code with GCC
4. **Execution:** Run the lexer and feed it input
5. **Output:** Tokenized stream of the input

### Simple Diagram

```
lexer.l
   ↓
 flex
   ↓
lex.yy.c (generated C code)
   ↓
 gcc
   ↓
lexer (executable)
   ↓
source code input
   ↓
Tokenized Output
```

---

## 5. Assignment Implementation

### 5.1 Lex File (`lexer.l`)

```flex
%{
#include <stdio.h>
%}

%%
"int"        { printf("KEYWORD: %s\n", yytext); }
"float"      { printf("KEYWORD: %s\n", yytext); }
"if"         { printf("KEYWORD: %s\n", yytext); }
"else"       { printf("KEYWORD: %s\n", yytext); }

[0-9]+       { printf("NUMBER: %s\n", yytext); }
[a-zA-Z_][a-zA-Z0-9_]* { printf("IDENTIFIER: %s\n", yytext); }

"="          { printf("OPERATOR: %s\n", yytext); }
"+"          { printf("OPERATOR: %s\n", yytext); }
"-"          { printf("OPERATOR: %s\n", yytext); }
"*"          { printf("OPERATOR: %s\n", yytext); }
"/"          { printf("OPERATOR: %s\n", yytext); }

";"          { printf("SYMBOL: %s\n", yytext); }

[ \t\n]+     ;   // ignore whitespace

.            { printf("UNKNOWN: %s\n", yytext); }
%%

int main() {
    printf("Enter code:\n");
    yylex();
    return 0;
}

int yywrap() {
    return 1;  // Signal end of input
}
```

### Explanation of Rules

| Rule | Purpose |
|------|---------|
| `"int"`, `"float"`, `"if"`, `"else"` | Match C language keywords |
| `[0-9]+` | Match numeric literals |
| `[a-zA-Z_][a-zA-Z0-9_]*` | Match valid identifiers |
| `=`, `+`, `-`, `*`, `/` | Match arithmetic operators |
| `;` | Match statement terminator |
| `[ \t\n]+` | Skip whitespace (no action) |
| `.` | Catch unrecognized characters |

### 5.2 Commands Used

```bash
# Step 1: Generate C code from Lex file
flex lexer.l

# Step 2: Compile the generated C code
gcc lex.yy.c -o lexer

# Step 3: Run the lexer
./lexer
```

**What each command does:**

1. `flex lexer.l` → Creates `lex.yy.c` (C source code for the lexer)
2. `gcc lex.yy.c -o lexer` → Compiles the C code into executable `lexer`
3. `./lexer` → Runs the lexer, waiting for input

---

## 6. Sample Input and Output

### Test Case 1: Simple Variable Declaration

**Input:**
```
int x = 5;
```

**Output:**
```
Enter code:
KEYWORD: int
IDENTIFIER: x
OPERATOR: =
NUMBER: 5
SYMBOL: ;
```

**Explanation:** The lexer identifies each token correctly:
- `int` → keyword
- `x` → identifier
- `=` → operator
- `5` → number
- `;` → symbol

### Test Case 2: Expression with Multiple Operators

**Input:**
```
float result = x + y * 2;
```

**Output:**
```
Enter code:
KEYWORD: float
IDENTIFIER: result
OPERATOR: =
IDENTIFIER: x
OPERATOR: +
IDENTIFIER: y
OPERATOR: *
NUMBER: 2
SYMBOL: ;
```

### Test Case 3: If Statement

**Input:**
```
if x = 10
```

**Output:**
```
Enter code:
KEYWORD: if
IDENTIFIER: x
OPERATOR: =
NUMBER: 10
```

---

## 7. Key Concepts Demonstrated

### Pattern Matching
- **Exact matches:** `"int"` matches the literal string "int"
- **Character classes:** `[0-9]+` matches one or more digits
- **Complex patterns:** `[a-zA-Z_][a-zA-Z0-9_]*` for valid identifiers

### Token Recognition
- Keywords are recognized before identifiers (order matters in Flex rules)
- `yytext` contains the matched text for output or processing

### Whitespace Handling
- Rule `[ \t\n]+ ;` ignores all whitespace without producing output
- Important for real lexers to skip insignificant characters

### Error Handling
- Catch-all rule `.` handles unknown/unexpected characters
- Prints warning for unrecognized input

---

## 8. Files Generated/Used

| File | Purpose |
|------|---------|
| `lexer.l` | Source Flex file (our input) |
| `lex.yy.c` | Generated C code by Flex (~1700 lines) |
| `lexer` | Final compiled executable |

---

## 9. Lessons Learned

1. **Flex automates tokenization** - Regular expressions are compiled to efficient state machines
2. **Pattern order matters** - More specific patterns should come before general ones
3. **Token types are flexible** - We can extend this lexer by adding more keywords, operators, or symbols
4. **Foundation for compilation** - This is the first phase (lexical analysis) of a compiler
5. **Error recovery** - The catch-all rule `.` ensures we handle unexpected input gracefully

---

## 10. Conclusion

This lab demonstrates the practical use of **Flex** for building lexical analyzers. By defining simple pattern-action rules, we automatically generated a tokenizer that can break down source code into meaningful tokens. This is a crucial first step in compiler construction.

The lexer successfully:
- ✅ Recognizes keywords
- ✅ Identifies identifiers and numbers
- ✅ Detects operators and symbols
- ✅ Ignores whitespace
- ✅ Handles unknown characters gracefully

---

**Submitted by:** Sher Muhammad (2023-CS-15)  
**Course:** Compiler Construction  
**Instructor:** Madam Aliya Farooq
