import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import StatsPanel from "@/components/todos/StatsPanel";

// the colored bar inside the progress track
const bar = (container: HTMLElement) =>
  container.querySelector<HTMLElement>("[style*='width']")!;

describe("StatsPanel", () => {
  it("shows 0% (not NaN%) when there are no tasks", () => {
    const { container } = render(<StatsPanel total={0} active={0} completed={0} />);
    expect(screen.getByText("0%")).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
    expect(bar(container).style.width).toBe("0%");
  });

  it.each([
    [1, 3, "33%"],
    [2, 3, "67%"],
    [3, 3, "100%"],
    [1, 2, "50%"],
  ])("%i of %i done -> %s", (completed, total, percent) => {
    const { container } = render(
      <StatsPanel total={total} active={total - completed} completed={completed} />,
    );
    expect(screen.getByText(percent)).toBeInTheDocument();
    expect(screen.getByText(`${completed} of ${total} tasks done`)).toBeInTheDocument();
    expect(bar(container).style.width).toBe(percent);
  });

  it("shows the Total, Active and Done counters", () => {
    render(<StatsPanel total={5} active={3} completed={2} />);
    const counter = (label: string) => screen.getByText(label).nextSibling?.textContent;
    expect(counter("Total")).toBe("5");
    expect(counter("Active")).toBe("3");
    expect(counter("Done")).toBe("2");
  });
});
