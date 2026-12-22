import { expect, type APIRequestContext, type Page } from "@playwright/test";

export const API = process.env.E2E_API_URL ?? "http://localhost:5001/api";

export type TestUser = { name: string; email: string; password: string };

// every test gets its own user, so tests can run in parallel without touching each other.
// "@e2e.test" emails are deleted after the run (global-teardown.ts)
export function newUser(): TestUser {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return { name: "Tester", email: `user-${id}@e2e.test`, password: "secret123" };
}

export async function createUser(request: APIRequestContext, user = newUser()) {
  const res = await request.post(`${API}/users`, { data: user });
  expect(res.status()).toBe(201);
  return user;
}

export async function getToken(request: APIRequestContext, user: TestUser) {
  const res = await request.post(`${API}/users/signIn`, {
    data: { email: user.email, password: user.password },
  });
  expect(res.status()).toBe(200);
  return (await res.json()).token as string;
}

export function bearer(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export async function createTodo(request: APIRequestContext, token: string, task: string) {
  const res = await request.post(`${API}/todos`, { data: { task }, headers: bearer(token) });
  expect(res.status()).toBe(201);
  return (await res.json()).newTodo as { _id: string; task: string; completed: boolean };
}

export async function signInUI(page: Page, user: TestUser) {
  await page.goto("/sign-in", { waitUntil: "networkidle" });
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password").fill(user.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(user.name);
  await waitForHydration(page);
}

// The HTML comes from the server first; React attaches the click/submit handlers a moment later
// ("hydration"). Typing before that would submit the form the plain HTML way and reload the page.
// TodayDate is filled only in the browser, so when the date is visible, React is ready.
export async function waitForHydration(page: Page) {
  await expect(
    page.getByText(/^(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day, \d{1,2} [A-Z][a-z]+$/),
  ).toBeVisible();
}

// one todo row on the home page
export function todoRow(page: Page, task: string) {
  return page.locator("li.group").filter({ hasText: task });
}

// the app's error box. Next.js has its own hidden role="alert" (route announcer), so skip that one
export function appAlert(page: Page) {
  return page.locator('[role="alert"]:not(#__next-route-announcer__)');
}
