import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import AddTodoForm from "@/components/todos/AddTodoForm";
import { API, AUTH_HEADERS, GENERAL_ERROR, TOKEN, axiosError, deferred, networkError } from "../helpers";

const { refresh } = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

vi.mock("axios", async (importOriginal) => {
  const actual = await importOriginal<typeof import("axios")>();
  return { ...actual, default: { ...actual.default, post: vi.fn() } };
});
const post = vi.mocked(axios.post);

const input = () => screen.getByLabelText("New task");
const addButton = () => screen.getByRole("button", { name: /add/i });

beforeEach(() => {
  vi.clearAllMocks();
});

describe("AddTodoForm", () => {
  it("starts with an empty input and an enabled button", () => {
    render(<AddTodoForm accessToken={TOKEN} />);
    expect(input()).toHaveValue("");
    expect(input()).toHaveAttribute("placeholder", "What do you need to do?");
    expect(addButton()).toBeEnabled();
  });

  it("the button sends the task with the token, refreshes and clears the input", async () => {
    post.mockResolvedValue({ data: {} });
    render(<AddTodoForm accessToken={TOKEN} />);

    await userEvent.type(input(), "Learn Vitest");
    await userEvent.click(addButton());

    expect(post).toHaveBeenCalledWith(`${API}/todos`, { task: "Learn Vitest" }, AUTH_HEADERS);
    await waitFor(() => expect(input()).toHaveValue(""));
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("Enter adds the task too", async () => {
    post.mockResolvedValue({ data: {} });
    render(<AddTodoForm accessToken={TOKEN} />);

    await userEvent.type(input(), "Learn Playwright{Enter}");

    expect(post).toHaveBeenCalledWith(`${API}/todos`, { task: "Learn Playwright" }, AUTH_HEADERS);
    await waitFor(() => expect(input()).toHaveValue(""));
  });

  it("shows 'Adding...' with a spinner and disables the button while adding", async () => {
    const request = deferred();
    post.mockReturnValue(request.promise as never);
    render(<AddTodoForm accessToken={TOKEN} />);

    await userEvent.type(input(), "Slow task{Enter}");

    expect(addButton()).toBeDisabled();
    expect(addButton()).toHaveTextContent("Adding...");
    expect(addButton().querySelector("svg.animate-spin")).not.toBeNull();

    // pressing Enter again while loading sends nothing new
    await userEvent.type(input(), "{Enter}");
    expect(post).toHaveBeenCalledTimes(1);

    request.resolve({ data: {} });
    await waitFor(() => expect(addButton()).toBeEnabled());
    expect(addButton()).toHaveTextContent("Add task");
  });

  it("does not erase the next task you typed while the first one was saving", async () => {
    const request = deferred();
    post.mockReturnValue(request.promise as never);
    render(<AddTodoForm accessToken={TOKEN} />);

    await userEvent.type(input(), "First{Enter}");
    await userEvent.clear(input());
    await userEvent.type(input(), "Second");

    request.resolve({ data: {} });
    await waitFor(() => expect(addButton()).toBeEnabled());

    expect(post).toHaveBeenCalledWith(`${API}/todos`, { task: "First" }, AUTH_HEADERS);
    expect(input()).toHaveValue("Second");
  });

  it.each([
    ["empty", "{Enter}"],
    ["only spaces", "   {Enter}"],
  ])("%s task shows an error and sends no request", async (_name, keys) => {
    render(<AddTodoForm accessToken={TOKEN} />);

    await userEvent.type(input(), keys);

    expect(await screen.findByRole("alert")).toHaveTextContent("Please fill the task field");
    expect(input()).toBeInvalid();
    expect(post).not.toHaveBeenCalled();

    // the error disappears when you start typing a real task
    await userEvent.type(input(), "Real task");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows the backend error and keeps the text", async () => {
    post.mockRejectedValue(axiosError(401, { message: "Token expired, please sign in again!" }));
    render(<AddTodoForm accessToken={TOKEN} />);

    await userEvent.type(input(), "Task{Enter}");

    expect(await screen.findByRole("alert")).toHaveTextContent("Token expired, please sign in again!");
    expect(input()).toHaveValue("Task");
    expect(refresh).not.toHaveBeenCalled();
  });

  it("keeps the text when the network fails, so you don't have to type it again", async () => {
    post.mockRejectedValue(networkError());
    render(<AddTodoForm accessToken={TOKEN} />);

    await userEvent.type(input(), "Important task{Enter}");

    expect(await screen.findByRole("alert")).toHaveTextContent(GENERAL_ERROR);
    expect(input()).toHaveValue("Important task");
  });

  it("the error disappears after a successful add", async () => {
    post.mockRejectedValueOnce(networkError()).mockResolvedValueOnce({ data: {} });
    render(<AddTodoForm accessToken={TOKEN} />);

    await userEvent.type(input(), "Task{Enter}");
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    await userEvent.type(input(), "{Enter}");
    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
  });
});
