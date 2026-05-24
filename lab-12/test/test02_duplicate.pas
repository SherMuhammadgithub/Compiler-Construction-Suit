{ Test 02 — duplicate variable declaration in the same scope }
program test02 (input, output) ;
var x : integer ;
var y : real ;
var x : real ;
begin
  x := 1
end .
