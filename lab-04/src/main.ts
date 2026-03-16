import * as fs from 'fs';
import * as path from 'path';

import {LexerState} from './LexerState';
import {LexerStateless} from './LexerStateless';
import {LexerTable} from './LexerTable';

const filePath = path.join(__dirname, '../program.txt');
const input = fs.readFileSync(filePath, 'utf-8');

console.log('=== Approach 1: State-Based (Direct Coded) ===');
const lexer1 = new LexerState(input);
lexer1.getAllTokens().forEach(t => console.log(t.toString()));

console.log('\n=== Approach 2: Stateless Approach ===');
const lexer2 = new LexerStateless(input);
lexer2.getAllTokens().forEach(t => console.log(t.toString()));

console.log('\n=== Approach 3: Transition Table Based ===');
const lexer3 = new LexerTable(input);
lexer3.getAllTokens().forEach(t => console.log(t.toString()));
