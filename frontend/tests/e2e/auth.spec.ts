import { expect, type Page, test } from "@playwright/test";
import { login } from "./helpers";

const staffLink = (page: Page) => page.getByRole("banner").getByRole("link", { name: "Staff Panel" });

for (const path of ["/dashboard", "/staff"]) {
  test(`logged-out visitors to ${path} are redirected to login`, async ({ page, request }) => {
    const res = await request.get(path, { maxRedirects: 0 });
    expect(res.status()).toBe(307);

    await page.goto(path);
    await expect(page).toHaveURL(/\/login\?callbackUrl=/);
  });
}

test("a wrong password shows an error", async ({ page }) => {
  await page.goto("/login");
  await login(page, "student1", "wrong");

  await expect(page.getByText("Incorrect username or password.")).toBeVisible();
});

test("login still works when NextAuth rejects the first attempt's CSRF token", async ({ page }) => {
  // On a first visit, parallel session requests can replace the token during login.
  await page.route(
    "**/api/auth/callback/credentials*",
    (route) =>
      route.continue({
        postData: route.request().postData()?.replace(/csrfToken=[^&]*/, "csrfToken=outdated"),
      }),
    { times: 1 },
  );
  await page.goto("/login");
  await login(page, "student1");
  await expect(page.getByRole("heading", { name: "Welcome back, student1" })).toBeVisible();
});

test("student1 reaches the dashboard but nothing for staff", async ({ page }) => {
  await page.goto("/dashboard");
  await login(page, "student1");
  await expect(page.getByRole("heading", { name: "Welcome back, student1" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Logout" })).toBeVisible();
  await expect(staffLink(page)).toHaveCount(0);

  await page.goto("/staff");
  await expect(page).toHaveURL(/\/dashboard$/);

  const patch = await page.request.patch(`/api/bookings/${"f".repeat(24)}/status`, {
    data: { status: "confirmed" },
  });
  expect(patch.status()).toBe(403);
});

test("staff1 reaches the staff page but cannot book", async ({ page }) => {
  await page.goto("/login");
  await login(page, "staff1");
  await expect(page).toHaveURL(/\/staff$/);
  await expect(page.getByRole("heading", { name: "Staff dashboard" })).toBeVisible();
  await expect(staffLink(page)).toBeVisible();

  expect((await page.request.post("/api/bookings", { data: {} })).status()).toBe(403);
});

test("the API token stays out of the browser and logout ends the session", async ({ page, context }) => {
  await page.goto("/login");
  await login(page, "student1");
  await expect(page).toHaveURL(/\/dashboard$/);

  const session = await (await page.request.get("/api/auth/session")).json();
  expect(Object.keys(session.user).sort()).toEqual(["id", "role", "username"]);
  expect(JSON.stringify(session)).not.toContain("accessToken");

  const cookie = (await context.cookies()).find(({ name }) => name.endsWith("next-auth.session-token"));
  expect(cookie).toMatchObject({ httpOnly: true, sameSite: "Lax" });

  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page.getByRole("banner").getByRole("link", { name: "Login" })).toBeVisible();
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
});

for (const target of ["https://example.com/", "//example.com/", "SITE//example.com/"]) {
  test(`login never redirects to another site: ${target}`, async ({ page, baseURL }) => {
    await page.route("https://example.com/**", (route) => route.fulfill({ body: "other site" }));
    const callbackUrl = encodeURIComponent(target.replace("SITE", baseURL ?? ""));
    await page.goto(`/login?callbackUrl=${callbackUrl}`);
    await login(page, "student1");

    await expect(page).not.toHaveURL(/\/login/);
    expect(new URL(page.url()).origin).toBe(baseURL);
  });
}
