import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import TodoList from "@/components/todos/TodoList";
import type { Todo } from "@/types/todo";
import { API, AUTH_HEADERS, TOKEN } from "../helpers";

const { refresh } = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

vi.mock("axios", async (importOriginal) => {
  const actual = await importOriginal<typeof import("axios")>();
  return { ...actual, default: { ...actual.default, patch: vi.fn(), post: vi.fn(), delete: vi.fn() } };
});

const now = new Date().toISOString();
const todos: Todo[] = [
  { _id: "1", task: "Buy milk", completed: true, userId: "u1", createdAt: now },
  { _id: "2", task: "Learn Prisma", completed: false, userId: "u1", createdAt: now },
  { _id: "3", task: "Walk the dog", completed: false, userId: "u1", createdAt: now },
];

const shownTasks = () =>
  screen.queryAllByRole("listitem").map((li) => li.querySelector("p")?.textContent);
const filter = (name: string) => screen.getByRole("button", { name });

beforeEach(() => {
  vi.clearAllMocks();
});

describe("TodoList", () => {
  it("shows every todo and the total count", () => {
    render(<TodoList todos={todos} accessToken={TOKEN} />);
    expect(shownTasks()).toEqual(["Buy milk", "Learn Prisma", "Walk the dog"]);
    expect(screen.getByRole("heading", { name: /my tasks/i })).toHaveTextContent("3");
  });

  it("Active shows only tasks that are not done", async () => {
    render(<TodoList todos={todos} accessToken={TOKEN} />);
    await userEvent.click(filter("Active"));
    expect(shownTasks()).toEqual(["Learn Prisma", "Walk the dog"]);
  });

  it("Completed shows only done tasks", async () => {
    render(<TodoList todos={todos} accessToken={TOKEN} />);
    await userEvent.click(filter("Completed"));
    expect(shownTasks()).toEqual(["Buy milk"]);
  });

  it("All shows everything again", async () => {
    render(<TodoList todos={todos} accessToken={TOKEN} />);
    await userEvent.click(filter("Completed"));
    await userEvent.click(filter("All"));
    expect(shownTasks()).toHaveLength(3);
  });

  it("shows the empty state when there are no todos", () => {
    render(<TodoList todos={[]} accessToken={TOKEN} />);
    expect(screen.getByText("No tasks yet")).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("shows the empty state when the filter matches nothing", async () => {
    const allActive = todos.map((t) => ({ ...t, completed: false }));
    render(<TodoList todos={allActive} accessToken={TOKEN} />);
    await userEvent.click(filter("Completed"));
    expect(screen.getByText("No tasks yet")).toBeInTheDocument();
  });

  it("passes the token and the right id down to each TodoItem", async () => {
    vi.mocked(axios.patch).mockResolvedValue({ data: {} });
    render(<TodoList todos={todos} accessToken={TOKEN} />);

    const learn = screen.getByText("Learn Prisma").closest("li")!;
    await userEvent.click(within(learn).getByRole("button", { name: "Mark as done" }));

    expect(axios.patch).toHaveBeenCalledWith(`${API}/todos/2`, { completed: true }, AUTH_HEADERS);
  });

  it("passes the token down to the add form", async () => {
    vi.mocked(axios.post).mockResolvedValue({ data: {} });
    render(<TodoList todos={todos} accessToken={TOKEN} />);

    await userEvent.type(screen.getByLabelText("New task"), "New{Enter}");

    expect(axios.post).toHaveBeenCalledWith(`${API}/todos`, { task: "New" }, AUTH_HEADERS);
  });
});
