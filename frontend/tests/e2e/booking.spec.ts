import { expect, type Route, test } from "@playwright/test";
import { book, login, slot } from "./helpers";

const CONFLICT =
  "This room is already booked during the selected time slot. Please choose another time.";

test("book, conflict with rollback, then staff confirmation", async ({ page, browser }) => {
  const [booked, overlapping] = [slot(0, 1), slot(0.5, 1.5)];

  await page.goto("/resources");
  await page.getByRole("link", { name: "View CS Project Room" }).click();
  await page.getByRole("main").getByRole("link", { name: "Log in to book" }).click();
  await login(page, "student1");
  await expect(page.getByRole("heading", { name: "Book Study Room" })).toBeVisible();

  // Hold back each API response until the test has checked the optimistic list.
  const held: Route[] = [];
  await page.route("**/api/bookings", (route) => void held.push(route));
  const release = async () => {
    await expect.poll(() => held.length).toBe(1);
    await held.pop()?.continue();
  };

  await book(page, booked);
  await expect(page.getByText(booked.text)).toBeVisible();
  await expect(page.getByRole("button", { name: "Booking…" })).toBeDisabled();
  await release();
  await expect(page.getByText("Booking requested")).toBeVisible();
  await expect(page.getByText(booked.text)).toHaveCount(1);

  await book(page, overlapping);
  await expect(page.getByText(overlapping.text)).toBeVisible();
  await release();
  await expect(page.getByText("409 — Booking conflict")).toBeVisible();
  await expect(page.getByText(CONFLICT, { exact: true })).toBeVisible();
  await expect(page.getByText(overlapping.text)).toHaveCount(0);
  await expect(page.getByText(booked.text)).toHaveCount(1);

  await page.getByRole("banner").getByRole("link", { name: "My Bookings" }).click();
  await expect(page.getByText(booked.text)).toBeVisible();
  await expect(page.getByText(overlapping.text)).toHaveCount(0);

  // The dashboard has the same form, with a choice of room, next to the list.
  await page.getByLabel("Study room").selectOption({ label: "CS Project Room (seats 8)" });
  await book(page, overlapping);
  await expect(page.getByText(overlapping.text)).toBeVisible();
  await release();
  await expect(page.getByText(CONFLICT, { exact: true })).toBeVisible();
  await expect(page.getByText(overlapping.text)).toHaveCount(0);
  await expect(page.getByText(booked.text)).toHaveCount(1);

  const staffPage = await (await browser.newContext()).newPage();
  await staffPage.goto("/login");
  await login(staffPage, "staff1");
  const row = staffPage.getByRole("row").filter({ hasText: booked.text });
  // The table is paginated, so go through the pages until the booking is found.
  await expect(staffPage.getByRole("heading", { name: "Staff dashboard" })).toBeVisible();
  while ((await row.count()) === 0) await staffPage.getByRole("button", { name: "Next" }).click();
  await row.getByRole("button", { name: "Confirm" }).click();
  await expect(row.getByRole("button", { name: "Mark completed" })).toBeEnabled();
  await expect(row.getByText("confirmed", { exact: true })).toBeVisible();
  await expect(staffPage.getByText("CS Project Room for student1 is now confirmed.")).toBeVisible();

  await staffPage.getByRole("button", { name: "completed", exact: true }).click();
  await expect(row).toHaveCount(0);
  await staffPage.getByRole("button", { name: "all", exact: true }).click();
  await staffPage.getByLabel("Search bookings").fill("no such room");
  await expect(staffPage.getByText("No bookings match your search and filter.")).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole("listitem").filter({ hasText: booked.text }).getByText("confirmed"),
  ).toBeVisible();
});
