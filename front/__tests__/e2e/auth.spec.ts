import { expect, test } from "@playwright/test";
import { appAlert, createUser, newUser, signInUI, waitForHydration } from "./utils";

test.describe("Auth pages", () => {
  test("the home page redirects to /sign-in when you are not signed in", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/sign-in/);
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  });

  test("you can switch between sign in and sign up", async ({ page }) => {
    await page.goto("/sign-in");
    await page.getByRole("link", { name: "Sign up" }).click();
    await expect(page).toHaveURL("/sign-up");
    await expect(page.getByRole("button", { name: "Create account" })).toBeVisible();

    await page.getByRole("link", { name: "Sign in" }).click();
    await expect(page).toHaveURL("/sign-in");
  });

  test("sign up creates the account and opens your empty todo list", async ({ page }) => {
    const user = newUser();
    await page.goto("/sign-up", { waitUntil: "networkidle" });
    await page.getByLabel("Name").fill(user.name);
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password").fill(user.password);
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(`Hello, ${user.name}`);
    await expect(page.getByText(user.email)).toBeVisible();
    await expect(page.getByText("No tasks yet")).toBeVisible();
  });

  test("sign up with an existing email shows 'Email already exists!'", async ({ page, request }) => {
    const user = await createUser(request);
    await page.goto("/sign-up", { waitUntil: "networkidle" });
    await page.getByLabel("Name").fill(user.name);
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password").fill(user.password);
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(appAlert(page)).toHaveText("Email already exists!");
    await expect(page).toHaveURL("/sign-up");
  });

  test("sign up with a short password shows the error under the field", async ({ page }) => {
    await page.goto("/sign-up", { waitUntil: "networkidle" });
    await page.getByLabel("Name").fill("Tester");
    await page.getByLabel("Email").fill(newUser().email);
    await page.getByLabel("Password").fill("123");
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(appAlert(page)).toHaveText("Password's minimum length must be 6");
  });

  test("sign in with a wrong password shows 'Password is incorrect!'", async ({ page, request }) => {
    const user = await createUser(request);
    await page.goto("/sign-in", { waitUntil: "networkidle" });
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password").fill("wrong-password");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(appAlert(page)).toHaveText("Password is incorrect!");
    await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled();
  });

  test("sign in with an unknown email shows 'User not found!'", async ({ page }) => {
    await page.goto("/sign-in", { waitUntil: "networkidle" });
    await page.getByLabel("Email").fill(newUser().email);
    await page.getByLabel("Password").fill("secret123");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(appAlert(page)).toHaveText("User not found!");
  });

  test("the sign in button shows a spinner while waiting", async ({ page, request }) => {
    const user = await createUser(request);
    // make next-auth answer 1 second later, so the loading state is visible
    await page.route("**/api/auth/callback/credentials", async (route) => {
      await new Promise((r) => setTimeout(r, 1000));
      await route.continue();
    });

    await page.goto("/sign-in", { waitUntil: "networkidle" });
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password").fill(user.password);
    const button = page.getByRole("button", { name: "Sign in" });
    await button.click();

    await expect(button).toBeDisabled();
    await expect(button.locator("svg.animate-spin")).toBeVisible();
    await expect(page).toHaveURL("/");
  });

  test("sign in, stay signed in after reload, then sign out", async ({ page, request }) => {
    const user = await createUser(request);
    await signInUI(page, user);

    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(user.name);
    await waitForHydration(page);

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/sign-in/);

    // after signing out the home page is protected again
    await page.goto("/");
    await expect(page).toHaveURL(/\/sign-in/);
  });
});
