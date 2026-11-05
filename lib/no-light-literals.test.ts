import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The dark design must not leave white panels or the old light gradients
// behind. (Halloween components are seasonal and excluded.)
const LIGHT = /bg-white|#fdecea|#fff7f5/;

function tsxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name === "halloween" ? [] : tsxFiles(p);
    return e.name.endsWith(".tsx") ? [p] : [];
  });
}

describe("dark design", () => {
  it("uses no light panel colours in components", () => {
    const offenders = tsxFiles(join(process.cwd(), "components")).flatMap((file) =>
      readFileSync(file, "utf8")
        .split(/\r?\n/)
        .map((line, i) => ({ line, i }))
        .filter(({ line }) => LIGHT.test(line))
        .map(({ i }) => `${file.replace(process.cwd(), "")}:${i + 1}`),
    );
    expect(offenders).toEqual([]);
  });
});
