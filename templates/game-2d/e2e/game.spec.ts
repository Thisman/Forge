import { test, expect } from "@forge/testing";
import type { State } from "../src/game";
declare global {
  interface Window {
    __forge: { getState(): State };
  }
}
test("collect stars via the canvas, then restart", async ({ page }, info) => {
  await page.goto("/");
  await page.waitForFunction(() => !!window.__forge);
  const canvas = page.locator("canvas");
  const box = await canvas.boundingBox();
  if (!box) throw new Error("No game canvas");
  const stars = await page.evaluate(() => window.__forge.getState().stars);
  for (const [i, star] of stars.entries()) {
    const x = box.x + (star.x * box.width) / 800,
      y = box.y + (star.y * box.height) / 500;
    if (info.project.name === "mobile") await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
    await expect
      .poll(() => page.evaluate(() => window.__forge.getState().stars.length))
      .toBeLessThan(6 - i);
  }
  await expect(page.getByText("Все звёзды собраны!")).toBeVisible();
  await page.getByText("Заново").click();
  await expect(page.locator("#score")).toHaveText("0 / 6");
  await page.keyboard.press("ArrowUp", { delay: 120 });
  await expect
    .poll(() => page.evaluate(() => window.__forge.getState().ship.y))
    .toBeLessThan(250);
});
