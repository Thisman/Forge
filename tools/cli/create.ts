import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { execFileSync } from "node:child_process";

export const root = resolve(import.meta.dirname, "../..");
export const templates = [
  "landing",
  "admin",
  "game-2d",
  "multiplayer",
] as const;
const readJson = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const writeJson = (file: string, value: unknown) =>
  writeFileSync(file, JSON.stringify(value, null, 2) + "\n");

export function create(template: string, destination: string, git = true) {
  const name = basename(resolve(destination));
  if (!templates.some((item) => item === template))
    throw new Error("Unknown template: " + template);
  if (
    !/^[a-z0-9][a-z0-9_-]{0,99}$/i.test(name) ||
    /^(con|prn|aux|nul|com\d|lpt\d|node_modules)$/i.test(name)
  )
    throw new Error("Use a folder name with Latin letters, digits, _ or -");
  const dir = resolve(destination);
  const source = join(root, "templates", template);
  const manifest = readJson(join(source, "package.json"));
  const copy = (from: string, to: string) =>
    cpSync(from, join(dir, to), {
      recursive: true,
      errorOnExist: true,
      force: false,
    });
  // Exclusive creation protects existing folders, even if they look empty.
  mkdirSync(dir);
  for (const entry of [
    "src",
    "index.html",
    "e2e",
    "AGENTS.md",
    "README.md",
    "playwright.config.ts",
    ...(template === "multiplayer" ? ["vite.config.ts"] : []),
  ])
    copy(join(source, entry), entry);
  for (const entry of [
    ".gitignore",
    ".gitattributes",
    "eslint.config.js",
    ".prettierignore",
  ])
    copy(join(root, entry), entry);
  copy(join(root, "configs/tsconfig.base.json"), "tsconfig.base.json");
  writeJson(join(dir, "tsconfig.json"), {
    ...readJson(join(source, "tsconfig.json")),
    extends: "./tsconfig.base.json",
  });
  writeFileSync(
    join(dir, "pnpm-workspace.yaml"),
    "packages: []\nonlyBuiltDependencies:\n  - esbuild\n",
  );
  manifest.name = name.toLowerCase();
  manifest.scripts.format = "prettier --write .";
  const packages: Record<string, string> = {};
  for (const group of [manifest.dependencies, manifest.devDependencies]) {
    for (const [dep, spec] of Object.entries(group)) {
      if (spec !== "workspace:*") continue;
      const id = dep.slice("@forge/".length);
      const folder = join(root, "packages", id);
      const version = readJson(join(folder, "package.json")).version;
      const local = "vendor/" + id + "-" + version;
      for (const entry of ["package.json", "src", "README.md"])
        copy(join(folder, entry), local + "/" + entry);
      packages[dep] = version;
      group[dep] = "link:./" + local;
    }
  }
  writeJson(join(dir, "package.json"), manifest);
  writeJson(join(dir, "forge.json"), {
    template,
    forge: readJson(join(root, "package.json")).version,
    packages,
  });
  if (git) execFileSync("git", ["init", "-q", "-b", "main"], { cwd: dir });
  return dir;
}
