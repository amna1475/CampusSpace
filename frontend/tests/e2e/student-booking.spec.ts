import { expect, test } from "@playwright/test";
import { book, login, slot } from "./helpers";

// Uses the real backend and database. booking.spec.ts can run at the same time: it books a
// different room, and only one-hour slots, so this 45-minute slot never looks the same.
test("student1 logs in, books a study room and sees it on the dashboard", async ({ page }) => {
  const booking = slot(2, 2.75);

  await page.goto("/login");
  await login(page, "student1");
  await expect(page.getByRole("heading", { name: "Welcome back, student1" })).toBeVisible();

  await page.getByRole("banner").getByRole("link", { name: "Explore Rooms" }).click();
  await page.getByLabel("Search rooms").fill("CS Discussion Room");
  await page.getByRole("link", { name: "View CS Discussion Room" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "CS Discussion Room" })).toBeVisible();

  await book(page, booking);
  await expect(page.getByText("Booking requested")).toBeVisible();

  await page.getByRole("banner").getByRole("link", { name: "My Bookings" }).click();
  await expect(page.getByRole("heading", { name: "Upcoming bookings" })).toBeVisible();
  // Reload, so that the list can only come from the backend and not from the browser's cache.
  await page.reload();
  const item = page
    .getByRole("listitem")
    .filter({ hasText: "CS Discussion Room" })
    .filter({ hasText: booking.text });
  await expect(item).toHaveCount(1);
  await expect(item).toContainText("pending");
});
