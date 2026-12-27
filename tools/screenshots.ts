import { chromium } from "@playwright/test";
import { preview } from "vite";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { root, templates } from "./cli/create.ts";

const browser = await chromium.launch({
  channel:
    process.env.FORGE_BROWSER ||
    (existsSync(chromium.executablePath()) ? undefined : "chrome"),
});
try {
  for (const name of templates) {
    const server = await preview({
      root: join(root, "templates", name),
      preview: { host: "127.0.0.1", port: 4380 },
    });
    try {
      for (const [device, width, height] of [
        ["desktop", 1360, 900],
        ["mobile", 390, 844],
      ] as const) {
        const page = await browser.newPage({ viewport: { width, height } });
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await page.goto(server.resolvedUrls!.local[0]!, {
          waitUntil: "networkidle",
        });
        if (name === "game-2d") await page.locator("canvas").waitFor();
        if (name === "admin") await page.locator("tbody tr").first().waitFor();
        if (name === "multiplayer") {
          await page.locator("#network.live").waitFor();
        }
        if (await page.evaluate(() => "__forge" in window))
          throw new Error("Production debug API");
        if (errors.length) throw new Error(errors.join("\n"));
        const path = join(root, "test-results", name + "-" + device + ".png");
        await page.screenshot({ path, fullPage: true });
        console.log(path);
        if (name === "multiplayer") {
          await page.locator("#create").click();
          await page.locator("#code").waitFor();
          const guest = await browser.newPage({ viewport: { width, height } });
          await guest.goto(page.url());
          await guest
            .locator("input")
            .fill(await page.locator("#code").innerText());
          await guest.locator("#join").click();
          await page.locator("#actions").waitFor();
          const match = join(
            root,
            "test-results",
            `multiplayer-match-${device}.png`,
          );
          await page.screenshot({ path: match, fullPage: true });
          console.log(match);
          await guest.close();
        }
        await page.close();
      }
    } finally {
      server.httpServer.close();
    }
  }
} finally {
  await browser.close();
}
