import { expect, test } from "@playwright/test";

// A click before the page's JavaScript has loaded would be lost, so buttons must wait for it.
test("pagination waits for the page's JavaScript", async ({ page }) => {
  let load = () => {};
  const loaded = new Promise<void>((resolve) => (load = resolve));
  await page.route("**/_next/static/**/*.js*", async (route) => {
    await loaded;
    await route.continue();
  });

  await page.goto("/resources", { waitUntil: "commit" });
  const next = page.getByRole("button", { name: "Next" });
  await expect(next).toBeVisible();
  await expect(next).toBeDisabled();

  load();
  await next.click();
  await expect(page.getByText("Page 2 of")).toBeVisible();
});
