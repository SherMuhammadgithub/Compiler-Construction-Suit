export class Token {
  type!: TokenType;
  value!: string | number;

  constructor(type: TokenType, value: string | number) {
    this.type = type;
    this.value = value;
  }
}

export enum TokenType {
  // Literals
  NUMBER = "NUMBER",
  IDENTIFIER = "IDENTIFIER",

  // Operators
  PLUS = "PLUS",
  MINUS = "MINUS",
  MULTIPLY = "MULTIPLY",
  DIVIDE = "DIVIDE",
  MODULO = "MODULO",

  // Comparison
  EQUAL = "EQUAL",
  NOT_EQUAL = "NOT_EQUAL",
  LESS_THAN = "LESS_THAN",
  GREATER_THAN = "GREATER_THAN",
  LESS_EQUAL = "LESS_EQUAL",
  GREATER_EQUAL = "GREATER_EQUAL",

  // Logical
  AND = "AND",
  OR = "OR",
  NOT = "NOT",

  // Delimiters
  LEFT_PAREN = "LEFT_PAREN",
  RIGHT_PAREN = "RIGHT_PAREN",
  LEFT_BRACE = "LEFT_BRACE",
  RIGHT_BRACE = "RIGHT_BRACE",
  LEFT_BRACKET = "LEFT_BRACKET",
  RIGHT_BRACKET = "RIGHT_BRACKET",
  SEMICOLON = "SEMICOLON",
  COMMA = "COMMA",
  DOT = "DOT",
  COLON = "COLON",
  ARROW = "ARROW",

  // Assignment
  ASSIGN = "ASSIGN",
  PLUS_ASSIGN = "PLUS_ASSIGN",
  MINUS_ASSIGN = "MINUS_ASSIGN",
  MULT_ASSIGN = "MULT_ASSIGN",
  DIV_ASSIGN = "DIV_ASSIGN",

  // Increment/Decrement
  INCREMENT = "INCREMENT",
  DECREMENT = "DECREMENT",

  // Keywords - Data Types
  INT = "INT",
  FLOAT = "FLOAT",
  CHAR = "CHAR",
  DOUBLE = "DOUBLE",
  SHORT = "SHORT",
  LONG = "LONG",
  SIGNED = "SIGNED",
  UNSIGNED = "UNSIGNED",
  VOID = "VOID",
  BOOL = "BOOL",

  // Keywords - Control Flow
  IF = "IF",
  ELSE = "ELSE",
  WHILE = "WHILE",
  FOR = "FOR",
  DO = "DO",
  SWITCH = "SWITCH",
  CASE = "CASE",
  DEFAULT = "DEFAULT",
  BREAK = "BREAK",
  CONTINUE = "CONTINUE",
  RETURN = "RETURN",
  GOTO = "GOTO",

  // Keywords - Storage Class
  STATIC = "STATIC",
  EXTERN = "EXTERN",
  AUTO = "AUTO",
  REGISTER = "REGISTER",

  // Keywords - Type Qualifiers
  CONST = "CONST",
  VOLATILE = "VOLATILE",
  RESTRICT = "RESTRICT",

  // Keywords - Structure
  STRUCT = "STRUCT",
  UNION = "UNION",
  ENUM = "ENUM",
  TYPEDEF = "TYPEDEF",

  // Keywords - Other
  SIZEOF = "SIZEOF",

  // Special
  EOF = "EOF",
}

export const CKeywordsMap: { [key: string]: TokenType } = {
  // Data types
  int: TokenType.INT,
  float: TokenType.FLOAT,
  char: TokenType.CHAR,
  double: TokenType.DOUBLE,
  short: TokenType.SHORT,
  long: TokenType.LONG,
  signed: TokenType.SIGNED,
  unsigned: TokenType.UNSIGNED,
  void: TokenType.VOID,
  bool: TokenType.BOOL,
  _Bool: TokenType.BOOL,

  // Control flow
  if: TokenType.IF,
  else: TokenType.ELSE,
  while: TokenType.WHILE,
  for: TokenType.FOR,
  do: TokenType.DO,
  switch: TokenType.SWITCH,
  case: TokenType.CASE,
  default: TokenType.DEFAULT,
  break: TokenType.BREAK,
  continue: TokenType.CONTINUE,
  return: TokenType.RETURN,
  goto: TokenType.GOTO,

  // Storage class
  static: TokenType.STATIC,
  extern: TokenType.EXTERN,
  auto: TokenType.AUTO,
  register: TokenType.REGISTER,

  // Type qualifiers
  const: TokenType.CONST,
  volatile: TokenType.VOLATILE,
  restrict: TokenType.RESTRICT,

  // Structure
  struct: TokenType.STRUCT,
  union: TokenType.UNION,
  enum: TokenType.ENUM,
  typedef: TokenType.TYPEDEF,

  // Other
  sizeof: TokenType.SIZEOF,
};

export enum CKeywords {
  // All C language keywords
  INT = "int",
  FLOAT = "float",
  CHAR = "char",
  DOUBLE = "double",
  SHORT = "short",
  LONG = "long",
  SIGNED = "signed",
  UNSIGNED = "unsigned",
  VOID = "void",
  BOOL = "bool",

  IF = "if",
  ELSE = "else",
  WHILE = "while",
  FOR = "for",
  DO = "do",
  SWITCH = "switch",
  CASE = "case",
  DEFAULT = "default",
  BREAK = "break",
  CONTINUE = "continue",
  RETURN = "return",
  GOTO = "goto",

  STATIC = "static",
  EXTERN = "extern",
  AUTO = "auto",
  REGISTER = "register",

  CONST = "const",
  VOLATILE = "volatile",
  RESTRICT = "restrict",

  STRUCT = "struct",
  UNION = "union",
  ENUM = "enum",
  TYPEDEF = "typedef",

  SIZEOF = "sizeof",
}
