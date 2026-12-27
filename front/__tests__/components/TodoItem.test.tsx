import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import TodoItem from "@/components/todos/TodoItem";
import {
  API,
  AUTH_HEADERS,
  GENERAL_ERROR,
  TOKEN,
  axiosError,
  deferred,
  networkError,
} from "../helpers";

// fake router: we only need to know if refresh() was called
const { refresh } = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

// fake axios requests, but keep the real isAxiosError (getErrorMessage uses it)
vi.mock("axios", async (importOriginal) => {
  const actual = await importOriginal<typeof import("axios")>();
  return {
    ...actual,
    default: { ...actual.default, patch: vi.fn(), delete: vi.fn() },
  };
});

const patch = vi.mocked(axios.patch);
const del = vi.mocked(axios.delete);

const ID = "todo-1";
const URL = `${API}/todos/${ID}`;

function renderItem(props: { task?: string; completed?: boolean } = {}) {
  return render(
    <ul>
      <TodoItem
        id={ID}
        task={props.task ?? "Buy milk"}
        completed={props.completed ?? false}
        createdAt={new Date().toISOString()}
        accessToken={TOKEN}
      />
    </ul>,
  );
}

const toggleButton = () => screen.getByRole("button", { name: /mark as/i });
const deleteButton = () => screen.getByRole("button", { name: "Delete task" });
const isSpinning = (el: HTMLElement) => el.querySelector("svg.animate-spin") !== null;

beforeEach(() => {
  vi.clearAllMocks();
});

describe("TodoItem: display", () => {
  it("shows the task text and today's time", () => {
    renderItem();
    expect(screen.getByText("Buy milk")).toBeInTheDocument();
    expect(screen.getByText(/^Today, \d\d:\d\d$/)).toBeInTheDocument();
  });

  it("an active task: 'Mark as done', no strike-through", () => {
    renderItem({ completed: false });
    expect(toggleButton()).toHaveAccessibleName("Mark as done");
    expect(screen.getByText("Buy milk")).not.toHaveClass("line-through");
  });

  it("a completed task: 'Mark as not done' and strike-through", () => {
    renderItem({ completed: true });
    expect(toggleButton()).toHaveAccessibleName("Mark as not done");
    expect(screen.getByText("Buy milk")).toHaveClass("line-through");
  });

  it("shows no error at the start", () => {
    renderItem();
    expect(screen.queryByText(GENERAL_ERROR)).not.toBeInTheDocument();
  });
});

describe("TodoItem: toggle completed", () => {
  it("sends completed: true with the token, then refreshes", async () => {
    patch.mockResolvedValue({ data: {} });
    renderItem({ completed: false });

    await userEvent.click(toggleButton());

    expect(patch).toHaveBeenCalledWith(URL, { completed: true }, AUTH_HEADERS);
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
  });

  it("sends completed: false for a completed task", async () => {
    patch.mockResolvedValue({ data: {} });
    renderItem({ completed: true });

    await userEvent.click(toggleButton());

    expect(patch).toHaveBeenCalledWith(URL, { completed: false }, AUTH_HEADERS);
  });

  it("shows a spinner and disables the buttons while the request runs", async () => {
    const request = deferred();
    patch.mockReturnValue(request.promise as never);
    renderItem();

    await userEvent.click(toggleButton());

    expect(isSpinning(toggleButton())).toBe(true);
    expect(toggleButton()).toBeDisabled();
    expect(deleteButton()).toBeDisabled();
    expect(screen.getByRole("listitem")).toHaveAttribute("aria-busy", "true");

    request.resolve({ data: {} });
    await waitFor(() => expect(toggleButton()).toBeEnabled());
    expect(isSpinning(toggleButton())).toBe(false);
  });

  it("a second click while loading does not send a second request", async () => {
    const request = deferred();
    patch.mockReturnValue(request.promise as never);
    renderItem();

    await userEvent.click(toggleButton());
    await userEvent.click(toggleButton());

    expect(patch).toHaveBeenCalledTimes(1);
    request.resolve({ data: {} });
  });

  it("shows the backend error (404) and does not refresh", async () => {
    patch.mockRejectedValue(axiosError(404, { message: "Todo not found!" }));
    renderItem();

    await userEvent.click(toggleButton());

    expect(await screen.findByText("Todo not found!")).toBeInTheDocument();
    expect(refresh).not.toHaveBeenCalled();
    expect(toggleButton()).toBeEnabled();
  });

  it("shows the general text when the backend is down", async () => {
    patch.mockRejectedValue(networkError());
    renderItem();

    await userEvent.click(toggleButton());

    expect(await screen.findByText(GENERAL_ERROR)).toBeInTheDocument();
  });

  it("clears the old error when you try again", async () => {
    patch.mockRejectedValueOnce(networkError()).mockResolvedValueOnce({ data: {} });
    renderItem();

    await userEvent.click(toggleButton());
    expect(await screen.findByText(GENERAL_ERROR)).toBeInTheDocument();

    await userEvent.click(toggleButton());
    await waitFor(() => expect(screen.queryByText(GENERAL_ERROR)).not.toBeInTheDocument());
  });
});

describe("TodoItem: delete", () => {
  it("sends DELETE with the token, then refreshes", async () => {
    del.mockResolvedValue({ data: {} });
    renderItem();

    await userEvent.click(deleteButton());

    expect(del).toHaveBeenCalledWith(URL, AUTH_HEADERS);
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
  });

  it("shows a spinner, fades the row and disables the buttons while deleting", async () => {
    const request = deferred();
    del.mockReturnValue(request.promise as never);
    renderItem();

    await userEvent.click(deleteButton());

    expect(isSpinning(deleteButton())).toBe(true);
    expect(deleteButton()).toBeDisabled();
    expect(toggleButton()).toBeDisabled();
    expect(screen.getByRole("listitem")).toHaveClass("opacity-50");

    request.resolve({ data: {} });
    await waitFor(() => expect(screen.getByRole("listitem")).not.toHaveClass("opacity-50"));
  });

  it("shows the backend error and does not refresh", async () => {
    del.mockRejectedValue(axiosError(404, { message: "Todo not found!" }));
    renderItem();

    await userEvent.click(deleteButton());

    expect(await screen.findByText("Todo not found!")).toBeInTheDocument();
    expect(refresh).not.toHaveBeenCalled();
  });
});

describe("TodoItem: edit", () => {
  it("the pencil opens an input with the current text, focused", async () => {
    renderItem();

    await userEvent.click(screen.getByRole("button", { name: "Edit task" }));

    const input = screen.getByRole("textbox");
    expect(input).toHaveValue("Buy milk");
    expect(input).toHaveFocus();
    // the plain text is hidden while editing
    expect(screen.queryByText("Buy milk", { selector: "p" })).not.toBeInTheDocument();
    // the pencil became a save button
    expect(screen.queryByRole("button", { name: "Edit task" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save task" })).toBeInTheDocument();
  });

  it("the save button sends the new text, closes the input and refreshes", async () => {
    patch.mockResolvedValue({ data: {} });
    renderItem();

    await userEvent.click(screen.getByRole("button", { name: "Edit task" }));
    await userEvent.clear(screen.getByRole("textbox"));
    await userEvent.type(screen.getByRole("textbox"), "Buy oat milk");
    await userEvent.click(screen.getByRole("button", { name: "Save task" }));

    expect(patch).toHaveBeenCalledWith(URL, { task: "Buy oat milk" }, AUTH_HEADERS);
    await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument());
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("Enter saves too, without reloading the page", async () => {
    patch.mockResolvedValue({ data: {} });
    renderItem();

    await userEvent.click(screen.getByRole("button", { name: "Edit task" }));
    await userEvent.type(screen.getByRole("textbox"), " today{Enter}");

    expect(patch).toHaveBeenCalledWith(URL, { task: "Buy milk today" }, AUTH_HEADERS);
    await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument());
  });

  it("shows a spinner on save and locks the input while saving", async () => {
    const request = deferred();
    patch.mockReturnValue(request.promise as never);
    renderItem();

    await userEvent.click(screen.getByRole("button", { name: "Edit task" }));
    await userEvent.click(screen.getByRole("button", { name: "Save task" }));

    const save = screen.getByRole("button", { name: "Save task" });
    expect(isSpinning(save)).toBe(true);
    expect(save).toBeDisabled();
    expect(screen.getByRole("textbox")).toHaveAttribute("readonly");

    request.resolve({ data: {} });
    await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument());
  });

  it.each([
    ["empty", "{Enter}"],
    ["only spaces", "   {Enter}"],
  ])("%s text shows an error, sends no request and keeps the input open", async (_name, keys) => {
    renderItem();

    await userEvent.click(screen.getByRole("button", { name: "Edit task" }));
    await userEvent.clear(screen.getByRole("textbox"));
    await userEvent.type(screen.getByRole("textbox"), keys);

    expect(await screen.findByText("Please fill the task field")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toBeInTheDocument();
    expect(patch).not.toHaveBeenCalled();
  });

  it("on a backend error the input stays open with the error", async () => {
    patch.mockRejectedValue(axiosError(404, { message: "Todo not found!" }));
    renderItem();

    await userEvent.click(screen.getByRole("button", { name: "Edit task" }));
    await userEvent.type(screen.getByRole("textbox"), " today");
    await userEvent.click(screen.getByRole("button", { name: "Save task" }));

    expect(await screen.findByText("Todo not found!")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toBeInTheDocument();
    expect(refresh).not.toHaveBeenCalled();
  });
});
