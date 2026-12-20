import { expect, test, type Locator } from "@playwright/test";

// 投票のテストはローカル D1 の票数を増やす。本番に向けて実行しないこと
const UUID = "l456071_5";
const count = async (l: Locator) => Number((await l.innerText()).replace(/\D/g, ""));

test("入館券をもぎって第1室に入り、次の部屋へ進む", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /入館する/ }).click();
  await expect(page).toHaveURL(/\/rooms\/1$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("からあげクン");
  await page.getByRole("link", { name: /順路/ }).click();
  await expect(page).toHaveURL(/\/rooms\/2$/);
});

test("作品に近づいていいねし、下がると元の位置で票数が変わっている", async ({ page }) => {
  await page.goto("/rooms/1");
  const likes = page.getByTestId(`likes-${UUID}`);
  const before = await count(likes);
  await likes.click();
  await expect(page).toHaveURL(new RegExp(UUID));
  await page.getByRole("button", { name: /いいね/ }).click();
  await expect(page.getByTestId("like-count")).toHaveText((before + 1).toLocaleString());
  await expect(page.getByLabel("いいね済み")).toBeVisible();

  await page.getByRole("link", { name: /下がる/ }).click();
  await expect(page).toHaveURL(/\/rooms\/1$/);
  expect(await count(likes)).toBe(before + 1);
  await expect(page.locator("li", { has: likes })).toContainText("位");

  await page.getByRole("link", { name: "名品選" }).first().click();
  await expect(page.getByRole("link", { name: /からあげクン.*レギュラー/ })).toBeVisible();
  await page.goto(`/hotsnack/${UUID}`);
  await expect(page.getByTestId("like-count")).toHaveText((before + 1).toLocaleString());
});

test("作品の前で矢印キーと Esc が使える", async ({ page }) => {
  await page.goto(`/hotsnack/${UUID}`);
  await expect(page.getByTestId("like-count")).toBeVisible();
  const next = page.getByRole("link", { name: "右の作品" });
  const href = await next.getAttribute("href");
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/rooms\/1$/);
});

test("館内図を開いて別の部屋へ移動できる", async ({ page }) => {
  await page.goto("/rooms/1");
  await page.getByRole("button", { name: "館内図" }).click();
  const map = page.getByRole("dialog", { name: "館内図" });
  await expect(map.getByText("現在地")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(map).toBeHidden();
  await page.getByRole("button", { name: "館内図" }).click();
  await map.getByRole("link", { name: /第10室/ }).click();
  await expect(page).toHaveURL(/\/rooms\/10$/);
  await expect(map).toBeHidden();
});
