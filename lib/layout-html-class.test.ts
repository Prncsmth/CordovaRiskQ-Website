import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("root layout", () => {
  it("ships <html> without the halloween class (the inline script adds it in season)", () => {
    const src = readFileSync(join(process.cwd(), "app/layout.tsx"), "utf8");
    expect(src).not.toMatch(/className=\{`halloween /);
  });
});
