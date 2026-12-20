import { expect, test } from "@playwright/test";

// 投票のテストはローカル D1 の票数を増やす。本番に向けて実行しないこと
const UUID = "l456071_5";

test("トップページから作品を見られる", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("美術館");
  await page.getByRole("link", { name: "美術館に入る" }).click();
  await expect(page.getByText("評価額")).toBeVisible();
});

test("詳細ページのいいねが保存される", async ({ page }) => {
  await page.goto(`/hotsnack/${UUID}`);
  const count = page.getByTestId("like-count");
  const before = Number((await count.innerText()).replace(/,/g, ""));
  await page.getByRole("button", { name: /いいね/ }).click();
  await expect(count).toHaveText((before + 1).toLocaleString());
  await page.reload();
  await expect(count).toHaveText((before + 1).toLocaleString());
});

test("ランキングのいいねが一覧・再表示・順位に反映される", async ({ page }) => {
  await page.goto("/categories");
  const card = page.getByTestId(`likes-${UUID}`);
  const before = Number((await card.innerText()).replace(/,/g, ""));
  const after = (before + 1).toLocaleString();
  await card.click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: /いいね/ }).click();
  await expect(dialog.getByTestId("like-count")).toHaveText(after);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(card).toHaveText(after);
  await expect(page.locator("li", { has: card })).toContainText("位");
  await card.click();
  await expect(dialog.getByTestId("like-count")).toHaveText(after);
});

test("API: 一覧とランダム", async ({ request }) => {
  const list = await request.get("/api/v1/hotsnacks");
  expect((await list.json()).length).toBeGreaterThan(0);
  const random = await request.get("/api/v1/random");
  expect(await random.json()).toBeTruthy();
});
