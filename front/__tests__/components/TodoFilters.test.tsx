import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoFilters from "@/components/todos/TodoFilters";

describe("TodoFilters", () => {
  it("shows All, Active and Completed in this order", () => {
    render(<TodoFilters active="All" onChange={() => {}} />);
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual([
      "All",
      "Active",
      "Completed",
    ]);
  });

  it("highlights only the active filter", () => {
    render(<TodoFilters active="Active" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Active" })).toHaveClass("bg-white/10");
    expect(screen.getByRole("button", { name: "All" })).not.toHaveClass("bg-white/10");
    expect(screen.getByRole("button", { name: "Completed" })).not.toHaveClass("bg-white/10");
  });

  it("calls onChange with the clicked filter", async () => {
    const onChange = vi.fn();
    render(<TodoFilters active="All" onChange={onChange} />);

    await userEvent.click(screen.getByRole("button", { name: "Completed" }));
    expect(onChange).toHaveBeenCalledWith("Completed");

    await userEvent.click(screen.getByRole("button", { name: "Active" }));
    expect(onChange).toHaveBeenLastCalledWith("Active");
  });
});
