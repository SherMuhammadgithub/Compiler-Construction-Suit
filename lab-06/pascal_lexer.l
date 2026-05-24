%{
#include <stdio.h>
%}

%%
"program"    { printf("KEYWORD: %s\n", yytext); }
"var"        { printf("KEYWORD: %s\n", yytext); }
"begin"      { printf("KEYWORD: %s\n", yytext); }
"end"        { printf("KEYWORD: %s\n", yytext); }
"integer"    { printf("KEYWORD: %s\n", yytext); }
"real"       { printf("KEYWORD: %s\n", yytext); }
"if"         { printf("KEYWORD: %s\n", yytext); }
"then"       { printf("KEYWORD: %s\n", yytext); }
"else"       { printf("KEYWORD: %s\n", yytext); }
"while"      { printf("KEYWORD: %s\n", yytext); }
"do"         { printf("KEYWORD: %s\n", yytext); }

[0-9]+       { printf("NUMBER: %s\n", yytext); }
[a-zA-Z_][a-zA-Z0-9_]* { printf("IDENTIFIER: %s\n", yytext); }

":="         { printf("OPERATOR: %s\n", yytext); }
"+"          { printf("OPERATOR: %s\n", yytext); }
"-"          { printf("OPERATOR: %s\n", yytext); }
"*"          { printf("OPERATOR: %s\n", yytext); }
"/"          { printf("OPERATOR: %s\n", yytext); }
"="          { printf("OPERATOR: %s\n", yytext); }
"<>"         { printf("OPERATOR: %s\n", yytext); }
"<"          { printf("OPERATOR: %s\n", yytext); }
">"          { printf("OPERATOR: %s\n", yytext); }
"<="         { printf("OPERATOR: %s\n", yytext); }
">="         { printf("OPERATOR: %s\n", yytext); }

";"          { printf("SYMBOL: %s\n", yytext); }
","          { printf("COMMA: %s\n", yytext); }
":"          { printf("SYMBOL: %s\n", yytext); }
"."          { printf("SYMBOL: %s\n", yytext); }
"("          { printf("SYMBOL: %s\n", yytext); }
")"          { printf("SYMBOL: %s\n", yytext); }


[ \t\n]+     ;   // ignore whitespace

.            { printf("UNKNOWN: %s\n", yytext); }
%%

int main() {
    printf("Enter Pascal code:\n");
    yylex();
    return 0;
}

int yywrap() {
    return 1;  // Signal end of input
}
