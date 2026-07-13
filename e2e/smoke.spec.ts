import { expect, test } from "@playwright/test";

test.describe("smoke", () => {
  test("home page loads", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("learn page shows current stretch path", async ({ page }) => {
    await page.goto("/learn");
    await expect(page.getByRole("heading", { name: /Next.js \+ FastAPI learning path/i })).toBeVisible();
    await expect(page.getByText(/Phase 29/i).first()).toBeVisible();
  });

  test("quotes page reaches the API", async ({ page }) => {
    await page.goto("/quotes");
    await expect(page.getByRole("heading", { name: "Quotes" })).toBeVisible();
    await expect(page.getByText(/Backend status:/i)).toBeVisible();
    await expect(page.getByText("connected")).toBeVisible({ timeout: 15_000 });
  });
});
