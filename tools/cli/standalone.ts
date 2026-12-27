import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { mkdtempSync, rmSync } from "node:fs";
import { root, templates } from "./create.ts";

const pnpm = process.env.npm_execpath;
if (!pnpm) throw new Error("Run pnpm test:standalone");
const scratch = mkdtempSync(join(tmpdir(), "forge-smoke-"));
console.log("Generated repositories:", scratch);
for (const name of templates) {
  execFileSync(
    process.execPath,
    [join(root, "tools/cli/forge.ts"), "create", name, name],
    { cwd: scratch, stdio: "inherit" },
  );
  const cwd = join(scratch, name);
  execFileSync("git", ["status", "--short"], { cwd });
  // The workspace checks Vite. Verify the exported game through its Node server.
  const env = { ...process.env, FORGE_TEST_PRODUCTION: "1" };
  for (const args of [["install", "--prefer-offline"], ["verify"]])
    execFileSync(process.execPath, [pnpm, ...args], {
      cwd,
      env,
      stdio: "inherit",
    });
}

rmSync(scratch, { recursive: true, maxRetries: 3 });
