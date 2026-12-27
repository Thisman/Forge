import { existsSync } from "node:fs";
import { chromium, defineConfig, expect, test as base } from "@playwright/test";

export { expect };
export function browserConfig(port: number) {
  const baseURL = "http://127.0.0.1:" + port;
  const channel =
    process.env.FORGE_BROWSER ||
    (existsSync(chromium.executablePath()) ? undefined : "chrome");
  return defineConfig({
    testDir: "./e2e",
    workers: 1,
    use: {
      baseURL,
      channel,
      trace: "retain-on-failure",
      screenshot: "only-on-failure",
    },
    projects: [
      { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
      {
        name: "mobile",
        use: { viewport: { width: 390, height: 844 }, hasTouch: true },
      },
    ],
    webServer: {
      command: "pnpm dev --host 127.0.0.1 --strictPort --port " + port,
      url: baseURL,
    },
  });
}

export const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await use(page);
    expect(errors).toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  },
});
