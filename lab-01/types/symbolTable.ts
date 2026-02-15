export class SymbolTable {
  private table: Map<string, number>;

  constructor() {
    this.table = new Map<string, number>();
  }

  addSymbol(symbol: string, value: number): void {
    this.table.set(symbol, value);
  }

  getSymbolValue(symbol: string): number | undefined {
    return this.table.get(symbol);
  }
}
