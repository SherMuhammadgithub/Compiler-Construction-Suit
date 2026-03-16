import * as fs from "fs";
import * as path from "path";

/**
 * Generate a large test file for performance testing
 */
export function generateTestFile(
  filename: string,
  sizeInKB: number = 150
): void {
  const sampleCode = `int main() {
    int counter = 0;
    float result = 3.14159;
    while (counter < 1000000) {
        result = result + 0.001;
        counter = counter + 1;
    }
    return 0;
}

void processData() {
    int x = 10;
    int y = 20;
    int z = x + y;
    float data = 3.14 * 2.71;
    return;
}

float calculate(int a, int b) {
    float sum = a + b;
    float product = a * b;
    float division = sum / product;
    return division;
}

int fibonacci(int n) {
    if (n <= 1) {
        return n;
    }
    return fibonacci(n - 1) + fibonacci(n - 2);
}

void loop_test() {
    int i = 0;
    while (i < 100) {
        i = i + 1;
    }
    return;
}

`;

  let content = "";
  let currentSize = 0;
  const targetSize = sizeInKB * 1024;

  while (currentSize < targetSize) {
    content += sampleCode;
    currentSize = content.length;
  }

  // Trim to exact size if needed
  content = content.substring(0, targetSize);

  fs.writeFileSync(filename, content);
  console.log(`✓ Generated test file: ${filename}`);
  console.log(`  Size: ${(content.length / 1024).toFixed(2)} KB`);
}
