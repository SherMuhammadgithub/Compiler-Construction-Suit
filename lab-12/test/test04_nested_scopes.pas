{ Test 04 — nested function scope with variable shadowing }
program test04 (input, output) ;
var x : integer ;
var y : integer ;
function compute (n : integer) : integer ;
var x : integer ;
begin
  x := n + 1
end ;
begin
  x := 10 ;
  y := compute(x)
end .
