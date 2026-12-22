import { expect, test } from "@playwright/test";
import {
  API,
  appAlert,
  bearer,
  createTodo,
  createUser,
  getToken,
  signInUI,
  todoRow,
  waitForHydration,
} from "./utils";

test.describe("Todos (real browser + backend + database)", () => {
  test.beforeEach(async ({ page, request }) => {
    await signInUI(page, await createUser(request));
  });

  const addInput = (page: import("@playwright/test").Page) => page.getByLabel("New task");
  const progress = (page: import("@playwright/test").Page) => page.getByText(/\d+ of \d+ tasks done/);

  test("add a task with Enter and with the button; the input is cleared", async ({ page }) => {
    await addInput(page).fill("First task");
    await addInput(page).press("Enter");
    await expect(todoRow(page, "First task")).toBeVisible();
    await expect(addInput(page)).toHaveValue("");

    await addInput(page).fill("Second task");
    await page.getByRole("button", { name: /add task/i }).click();
    await expect(todoRow(page, "Second task")).toBeVisible();
    await expect(addInput(page)).toHaveValue("");

    await expect(page.getByRole("heading", { name: /my tasks/i })).toContainText("2");
    await expect(progress(page)).toHaveText("0 of 2 tasks done");
    await expect(todoRow(page, "First task")).toContainText(/Today, \d\d:\d\d/);
  });

  test("typing the next task while the first is saving does not lose it", async ({ page }) => {
    await page.route("**/api/todos", async (route) => {
      if (route.request().method() === "POST") await new Promise((r) => setTimeout(r, 1000));
      await route.continue();
    });

    await addInput(page).fill("Fast one");
    await addInput(page).press("Enter");
    await addInput(page).fill("Fast two");

    await expect(todoRow(page, "Fast one")).toBeVisible();
    await expect(addInput(page)).toHaveValue("Fast two");

    await addInput(page).press("Enter");
    await expect(todoRow(page, "Fast two")).toBeVisible();
    await expect(addInput(page)).toHaveValue("");
  });

  test("an empty task shows an error and nothing is added", async ({ page }) => {
    await addInput(page).fill("   ");
    await addInput(page).press("Enter");
    await expect(appAlert(page)).toHaveText("Please fill the task field");
    await expect(page.getByText("No tasks yet")).toBeVisible();
  });

  test("HTML in a task is shown as text, not run (no XSS)", async ({ page }) => {
    let alerted = false;
    page.on("dialog", async (dialog) => {
      alerted = true;
      await dialog.dismiss();
    });

    const evil = `<img src=x onerror="alert('xss')">`;
    await addInput(page).fill(evil);
    await addInput(page).press("Enter");

    await expect(todoRow(page, evil)).toBeVisible();
    expect(alerted).toBe(false);
  });

  test("toggle a task: progress goes up, and it stays done after reload", async ({ page }) => {
    await addInput(page).fill("Toggle me");
    await addInput(page).press("Enter");
    const row = todoRow(page, "Toggle me");

    await row.getByRole("button", { name: "Mark as done" }).click();
    await expect(row.getByRole("button", { name: "Mark as not done" })).toBeVisible();
    await expect(page.getByText("100%")).toBeVisible();
    await expect(progress(page)).toHaveText("1 of 1 tasks done");

    await page.reload();
    await waitForHydration(page);
    await expect(todoRow(page, "Toggle me").getByRole("button", { name: "Mark as not done" })).toBeVisible();

    await todoRow(page, "Toggle me").getByRole("button", { name: "Mark as not done" }).click();
    await expect(page.getByText("0%", { exact: true })).toBeVisible();
  });

  test("edit a task with Enter and with the save button; it is saved in the database", async ({ page }) => {
    await addInput(page).fill("Old text");
    await addInput(page).press("Enter");

    await todoRow(page, "Old text").getByRole("button", { name: "Edit task" }).click();
    const input = page.locator("li.group input");
    await expect(input).toHaveValue("Old text");
    await expect(input).toBeFocused();
    await input.fill("New text");
    await input.press("Enter");

    await expect(todoRow(page, "New text")).toBeVisible();
    await expect(page.locator("li.group input")).toHaveCount(0);

    await todoRow(page, "New text").getByRole("button", { name: "Edit task" }).click();
    await page.locator("li.group input").fill("Newest text");
    await page.getByRole("button", { name: "Save task" }).click();
    await expect(todoRow(page, "Newest text")).toBeVisible();

    await page.reload();
    await waitForHydration(page);
    await expect(todoRow(page, "Newest text")).toBeVisible();
    await expect(todoRow(page, "Old text")).toHaveCount(0);
  });

  test("editing to an empty text shows an error and keeps the input open", async ({ page }) => {
    await addInput(page).fill("Do not empty me");
    await addInput(page).press("Enter");

    const row = todoRow(page, "Do not empty me");
    await row.getByRole("button", { name: "Edit task" }).click();
    await page.locator("li.group input").fill("");
    await page.locator("li.group input").press("Enter");

    await expect(page.locator("li.group").getByText("Please fill the task field")).toBeVisible();
    await expect(page.locator("li.group input")).toBeVisible();
  });

  test("delete a task: it disappears and stays deleted after reload", async ({ page }) => {
    await addInput(page).fill("Delete me");
    await addInput(page).press("Enter");
    await expect(todoRow(page, "Delete me")).toBeVisible();
    await addInput(page).fill("Keep me");
    await addInput(page).press("Enter");
    await expect(todoRow(page, "Keep me")).toBeVisible();

    await todoRow(page, "Delete me").getByRole("button", { name: "Delete task" }).click();
    await expect(todoRow(page, "Delete me")).toHaveCount(0);
    await expect(todoRow(page, "Keep me")).toBeVisible();

    await page.reload();
    await waitForHydration(page);
    await expect(todoRow(page, "Delete me")).toHaveCount(0);
  });

  test("deleting the last task shows the empty state", async ({ page }) => {
    await addInput(page).fill("Only task");
    await addInput(page).press("Enter");
    await todoRow(page, "Only task").getByRole("button", { name: "Delete task" }).click();
    await expect(page.getByText("No tasks yet")).toBeVisible();
  });

  test("filters: All / Active / Completed", async ({ page }) => {
    for (const task of ["Active one", "Done one", "Active two"]) {
      await addInput(page).fill(task);
      await addInput(page).press("Enter");
      await expect(todoRow(page, task)).toBeVisible();
    }
    await todoRow(page, "Done one").getByRole("button", { name: "Mark as done" }).click();
    await expect(todoRow(page, "Done one").getByRole("button", { name: "Mark as not done" })).toBeVisible();

    await page.getByRole("button", { name: "Active", exact: true }).click();
    await expect(page.locator("li.group")).toHaveCount(2);
    await expect(todoRow(page, "Done one")).toHaveCount(0);

    await page.getByRole("button", { name: "Completed", exact: true }).click();
    await expect(page.locator("li.group")).toHaveCount(1);
    await expect(todoRow(page, "Done one")).toBeVisible();

    await page.getByRole("button", { name: "All", exact: true }).click();
    await expect(page.locator("li.group")).toHaveCount(3);
  });

  test("loading: spinners while the backend answers slowly", async ({ page }) => {
    await page.route("**/api/todos**", async (route) => {
      if (route.request().method() !== "GET") await new Promise((r) => setTimeout(r, 1200));
      await route.continue();
    });

    await addInput(page).fill("Slow task");
    await addInput(page).press("Enter");
    await expect(page.getByRole("button", { name: /adding/i })).toBeDisabled();
    await expect(todoRow(page, "Slow task")).toBeVisible();

    const row = todoRow(page, "Slow task");
    await row.getByRole("button", { name: "Mark as done" }).click();
    await expect(row.getByRole("button", { name: /mark as/i }).locator("svg.animate-spin")).toBeVisible();
    await expect(row.getByRole("button", { name: "Delete task" })).toBeDisabled();
    await expect(row.getByRole("button", { name: "Mark as not done" })).toBeVisible();

    await row.getByRole("button", { name: "Delete task" }).click();
    await expect(row).toHaveClass(/opacity-50/);
    await expect(row).toHaveCount(0);
  });

  test("a task deleted somewhere else shows 'Todo not found!' when you click it", async ({ page, request }) => {
    await addInput(page).fill("Ghost task");
    await addInput(page).press("Enter");
    await expect(todoRow(page, "Ghost task")).toBeVisible();

    // delete it straight in the backend, like from another tab or phone
    const email = (await page.getByText(/@e2e\.test$/).textContent())!;
    const token = await getToken(request, { name: "", email, password: "secret123" });
    const [todo] = await (await request.get(`${API}/todos`, { headers: bearer(token) })).json();
    await request.delete(`${API}/todos/${todo._id}`, { headers: bearer(token) });

    await todoRow(page, "Ghost task").getByRole("button", { name: "Mark as done" }).click();
    await expect(todoRow(page, "Ghost task")).toContainText("Todo not found!");
  });

  test("you only see your own todos", async ({ page, request }) => {
    const other = await createUser(request);
    await createTodo(request, await getToken(request, other), "Someone else's task");

    await page.reload();
    await waitForHydration(page);
    await expect(page.getByText("Someone else's task")).toHaveCount(0);
  });
});
