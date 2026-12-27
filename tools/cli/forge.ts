import { readFileSync } from "node:fs";
import { join } from "node:path";
import { create, root, templates } from "./create.ts";

const [command, ...args] = process.argv.slice(2);
const help =
  `forge create <${templates.join("|")}> <directory> [--no-git]\nforge list\nforge docs <core|testing|game-debug>`;
try {
  if (!command || ["help", "--help", "-h"].includes(command)) console.log(help);
  else if (command === "list") console.log(templates.join("\n"));
  else if (
    command === "docs" &&
    args.length === 1 &&
    ["core", "testing", "game-debug"].includes(args[0]!)
  )
    console.log(
      readFileSync(join(root, "packages", args[0]!, "README.md"), "utf8"),
    );
  else if (
    command === "create" &&
    args[0] &&
    args[1] &&
    (args.length === 2 || (args.length === 3 && args[2] === "--no-git"))
  ) {
    const dir = create(args[0], args[1], !args[2]);
    console.log(
      "Created " +
        dir +
        '\ncd "' +
        dir +
        '"\npnpm install\npnpm verify\npnpm dev',
    );
  } else throw new Error(help);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
