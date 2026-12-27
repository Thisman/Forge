import { test, expect } from "vitest";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { create, templates } from "./create.ts";

test("each exported project is independent and protected against overwrite", () => {
  const scratch = mkdtempSync(join(tmpdir(), "forge-test-"));
  try {
    expect(() => create("../bad", join(scratch, "demo"), false)).toThrow(
      "Unknown template",
    );
    expect(() => create("admin", join(scratch, "bad name"), false)).toThrow(
      "folder name",
    );
    for (const template of templates) {
      const path = join(scratch, template);
      create(template, path, false);
      const manifest = readFileSync(join(path, "package.json"), "utf8");
      expect(manifest).not.toContain("workspace:");
      expect(manifest).toContain("link:./vendor/testing-");
      expect(() => create(template, path, false)).toThrow(/EEXIST/);
      expect(readFileSync(join(path, "package.json"), "utf8")).toBe(manifest);
    }
  } finally {
    rmSync(scratch, { recursive: true });
  }
});
