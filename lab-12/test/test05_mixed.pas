{ Test 05 — mix: valid code + duplicate declaration + undeclared variable }
program test05 (input, output) ;
var x : integer ;
var y : integer ;
var x : real ;
procedure show (val : integer) ;
begin
  val := val + 1
end ;
begin
  x := 5 ;
  y := z + 1 ;
  show(x)
end .
