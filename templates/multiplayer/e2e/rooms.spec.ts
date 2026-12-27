import { test, expect } from "@forge/testing";
import type { Page } from "@playwright/test";

async function join(page: Page, code: string) {
  await page.getByLabel("Код комнаты", { exact: true }).fill(code);
  await page.getByRole("button", { name: "Войти" }).click();
}
test("two browsers, room code, full room, win, rematch, disconnect and leave", async ({
  page,
  browser,
}) => {
  await page.goto("/");
  const errors: string[] = [];
  const makeGuest = async () => {
    const guest = await browser.newPage({ viewport: page.viewportSize() });
    guest.on("pageerror", (err) => errors.push(err.message));
    guest.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await guest.goto(page.url());
    return guest;
  };
  const guest = await makeGuest();
  const third = await makeGuest();
  try {
    await join(guest, "000000");
    await expect(guest.getByRole("alert")).toHaveText("Комната не найдена");
    await page.getByRole("button", { name: "Создать комнату" }).click();
    await expect(page.locator("#code")).toHaveText(/^[A-Z2-9]{6}$/);
    const code = await page.locator("#code").innerText();
    await join(guest, code.toLowerCase());
    await expect(guest.locator("#code")).toHaveText(code);
    await join(third, code);
    await expect(third.getByRole("alert")).toHaveText("Комната заполнена");
    for (let round = 1; round <= 3; round++) {
      await page.getByRole("button", { name: "Камень" }).click();
      await expect(guest.getByRole("status")).toContainText("Соперник готов");
      await guest.getByRole("button", { name: "Ножницы" }).click();
      for (const player of [page, guest])
        await expect(player.locator("#score")).toHaveText(round + " : 0");
    }
    await expect(page.getByRole("status")).toHaveText("Вы победили!");
    await expect(guest.getByRole("status")).toHaveText("Победил соперник");
    await guest.getByText("Реванш", { exact: true }).click();
    await page.getByText("Принять реванш").click();
    await expect(page.locator("#score")).toHaveText("0 : 0");
    await guest.close();
    await expect(page.getByRole("status")).toHaveText("Соперник вышел");
    await join(third, code);
    await expect(third.getByRole("status")).toHaveText("Выберите жест");
    await page.getByText("Выйти из комнаты").click();
    await expect(third.getByRole("status")).toHaveText("Соперник вышел");
    await third.getByText("Выйти из комнаты").click();
    await expect(third.locator("#create")).toBeVisible();
    await join(page, code);
    await expect(page.getByRole("alert")).toHaveText("Комната не найдена");
    expect(errors).toEqual([]);
  } finally {
    await guest.close();
    await third.close();
  }
});
