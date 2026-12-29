import type { Page } from "@playwright/test";
import { formatSlot } from "../../src/lib/time";

const HOUR = 60 * 60 * 1000;

export async function login(page: Page, username: string, password = "pass1234") {
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

// A random minute within 30 years from 2030, so repeated or simultaneous runs do not collide.
const YEARS_30_IN_MINUTES = 30 * 365 * 24 * 60;
const base = Date.UTC(2030, 0, 1) + Math.floor(Math.random() * YEARS_30_IN_MINUTES) * 60_000;

/** A slot starting and ending this many hours after this run's random start. */
export function slot(startHours: number, endHours: number) {
  const [start, end] = [startHours, endHours].map((hours) => new Date(base + hours * HOUR));
  // datetime-local inputs take campus time (UTC+5)
  const toInput = (date: Date) => new Date(date.getTime() + 5 * HOUR).toISOString().slice(0, 16);
  return {
    start: toInput(start),
    end: toInput(end),
    text: formatSlot(start.toISOString(), end.toISOString()),
  };
}

export async function book(page: Page, { start, end }: { start: string; end: string }) {
  await page.getByLabel("Start date and time").fill(start);
  await page.getByLabel("End date and time").fill(end);
  await page.getByRole("button", { name: "Confirm booking" }).click();
}
