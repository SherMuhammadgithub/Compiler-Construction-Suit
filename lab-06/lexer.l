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