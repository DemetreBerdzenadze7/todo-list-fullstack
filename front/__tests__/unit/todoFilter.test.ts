import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import useFilter from "@/lib/todoFilter";

describe("useFilter", () => {
  it("starts with 'All'", () => {
    const { result } = renderHook(() => useFilter());
    expect(result.current.todoFilter).toBe("All");
  });

  it("switches between Active, Completed and All", () => {
    const { result } = renderHook(() => useFilter());

    act(() => result.current.setTodoFilter("Active"));
    expect(result.current.todoFilter).toBe("Active");

    act(() => result.current.setTodoFilter("Completed"));
    expect(result.current.todoFilter).toBe("Completed");

    act(() => result.current.setTodoFilter("All"));
    expect(result.current.todoFilter).toBe("All");
  });
});
