import { expect, test } from "@playwright/test";

test("home page loads with the footer", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toContainText("FA23-BCS-016");
});
