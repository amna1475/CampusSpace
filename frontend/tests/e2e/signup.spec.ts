import { expect, test } from "@playwright/test";
import { book, slot } from "./helpers";

test("a new student signs up, books a room, and the username is then taken", async ({ page, browser }) => {
  const username = `e2e-${Date.now().toString(36)}`;
  const booking = slot(4, 5);
  const signUp = async (target: typeof page) => {
    await target.goto("/login");
    await target.getByRole("main").getByRole("link", { name: "Sign up" }).click();
    // The login page has the same fields, so wait until it has been replaced.
    await expect(target.getByRole("heading", { name: "Create your account" })).toBeVisible();
    await target.getByLabel("Username").fill(username);
    await target.getByLabel("Password", { exact: true }).fill("quiet-table-9");
    await target.getByLabel("Confirm password").fill("quiet-table-9");
    await target.getByRole("button", { name: "Sign up" }).click();
  };

  await signUp(page);
  await expect(page.getByRole("heading", { name: `Welcome back, ${username}` })).toBeVisible();

  await page.getByLabel("Study room").selectOption({ label: "Library Study Room B (seats 6)" });
  await book(page, booking);
  await expect(page.getByText("Booking requested")).toBeVisible();
  await page.reload();
  await expect(page.getByText(booking.text)).toBeVisible();

  await page.goto("/staff");
  await expect(page).toHaveURL(/\/dashboard$/);

  const other = await (await browser.newContext()).newPage();
  await signUp(other);
  await expect(other.getByText("This username is already taken.")).toBeVisible();
});
