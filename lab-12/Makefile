TS_NODE = npx ts-node
TESTS   = test01_valid test02_duplicate test03_undeclared test04_nested_scopes test05_mixed

build:
	npx tsc

test: $(addprefix run-,$(TESTS))

run-%:
	@echo "=== $* ==="
	-$(TS_NODE) src/index.ts test/$*.pas > output/$*.txt 2>&1
	@cat output/$*.txt
	@echo ""

output:
	mkdir output

clean:
	rmdir /s /q dist 2>nul || true

.PHONY: build test clean output
