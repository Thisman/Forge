import { test, expect } from "@forge/testing";
test("browse posters", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Следующий плакат").click();
  await expect(page.locator("output")).toContainText("Призма");
  await page.getByLabel("Предыдущий плакат").click();
  await expect(page.locator("output")).toContainText("Орбита");
  await expect(page.getByText("Обсудить тираж")).toHaveAttribute(
    "href",
    /^mailto:/,
  );
});
