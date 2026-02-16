# Expression Evaluator

A simple yet functional expression evaluator and interpreter built with TypeScript that supports variable assignment and arithmetic operations.

## Overview

This project implements a complete lexical analysis and parsing pipeline to evaluate mathematical expressions. It uses a traditional compiler architecture with three main stages: tokenization, parsing, and evaluation.

## Architecture

### Tokenizer

Converts raw input strings into a sequence of tokens. Recognizes:

- **Numbers**: Integer and decimal values
- **Identifiers**: Variable names
- **Operators**: `+`, `-`, `*`, `/`
- **Delimiters**: `(`, `)`, `=`

### Parser

Builds an Abstract Syntax Tree (AST) from tokens using recursive descent parsing. Implements operator precedence:

- **Multiplication** and **division** have higher precedence
- **Addition** and **subtraction** have lower precedence
- **Parentheses** for explicit grouping

### Evaluator

Traverses the AST and computes the result. Supports:

- Arithmetic operations on numeric values
- Variable lookup from the symbol table
- Expression evaluation

## Features

- ✓ Variable assignment: `x = 10`
- ✓ Arithmetic expressions: `x + 5 * 2`
- ✓ Proper operator precedence
- ✓ Parentheses support: `(x + 5) * 2`
- ✓ Interactive REPL mode

## Usage

```bash
bun main.ts
```

Then enter expressions at the prompt:

```
Enter something or 'exit' to quit:
x = 10
Variable assigned: x = 10
x + 5
Result: 15
(x * 2) - 3
Result: 17
exit
```

## Technology Stack

- **Language**: TypeScript
- **Runtime**: Bun
