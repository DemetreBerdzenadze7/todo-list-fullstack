import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SubmitButton from "@/components/auth/SubmitButton";
import ErrorMessage from "@/components/auth/ErrorMessage";
import FormField from "@/components/auth/FormField";
import AuthLayout from "@/components/auth/AuthLayout";
import SignOutButton from "@/components/todos/SignOutButton";
import Header from "@/components/todos/Header";
import Greeting from "@/components/todos/Greeting";
import TaskTime from "@/components/todos/TaskTime";
import EmptyState from "@/components/todos/EmptyState";
import HomeSkeleton from "@/components/todos/HomeSkeleton";

const { signOut } = vi.hoisted(() => ({ signOut: vi.fn() }));
vi.mock("next-auth/react", () => ({ signOut }));

afterEach(() => {
  vi.useRealTimers();
});

describe("SubmitButton", () => {
  it("is a normal submit button with an arrow", () => {
    render(<SubmitButton>Sign in</SubmitButton>);
    const button = screen.getByRole("button", { name: "Sign in" });
    expect(button).toHaveAttribute("type", "submit");
    expect(button).toBeEnabled();
    expect(button.querySelector("svg.animate-spin")).toBeNull();
  });

  it("loading: disabled, aria-busy and a spinner instead of the arrow", () => {
    render(<SubmitButton loading>Sign in</SubmitButton>);
    const button = screen.getByRole("button", { name: "Sign in" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button.querySelector("svg.animate-spin")).not.toBeNull();
  });
});

describe("ErrorMessage", () => {
  it("renders nothing for an empty message", () => {
    const { container } = render(<ErrorMessage message="" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the message as an alert (screen readers read it out)", () => {
    render(<ErrorMessage message="User not found!" />);
    expect(screen.getByRole("alert")).toHaveTextContent("User not found!");
  });
});

describe("FormField", () => {
  it("the label is connected to the input", () => {
    render(<FormField label="Email" name="email" type="email" value="" onChange={() => {}} />);
    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("id", "email");
    expect(input).toHaveAttribute("name", "email");
    expect(input).toHaveAttribute("type", "email");
  });

  it("type is 'text' by default", () => {
    render(<FormField label="Name" name="name" />);
    expect(screen.getByLabelText("Name")).toHaveAttribute("type", "text");
  });

  it("calls onChange while typing", async () => {
    const onChange = vi.fn();
    render(<FormField label="Name" name="name" value="" onChange={onChange} />);
    await userEvent.type(screen.getByLabelText("Name"), "Demo");
    expect(onChange).toHaveBeenCalledTimes(4);
  });
});

describe("AuthLayout", () => {
  it("shows the title, subtitle, form and footer link", () => {
    render(
      <AuthLayout
        title="Welcome back"
        subtitle="Sign in to see your todos."
        footerText="Don't have an account?"
        footerLinkText="Sign up"
        footerHref="/sign-up"
      >
        <form aria-label="sign in form" />
      </AuthLayout>,
    );
    expect(screen.getByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
    expect(screen.getByText("Sign in to see your todos.")).toBeInTheDocument();
    expect(screen.getByRole("form", { name: "sign in form" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign up" })).toHaveAttribute("href", "/sign-up");
  });
});

describe("SignOutButton", () => {
  it("signs out and goes to /sign-in", async () => {
    render(<SignOutButton />);
    await userEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(signOut).toHaveBeenCalledWith({ callbackUrl: "/sign-in" });
  });
});

describe("Header", () => {
  it("shows the name, email and the first letter as avatar", () => {
    render(<Header name="demetre" email="demo@test.com" />);
    expect(screen.getByText("demetre")).toBeInTheDocument();
    expect(screen.getByText("demo@test.com")).toBeInTheDocument();
    expect(screen.getByText("D")).toBeInTheDocument();
  });

  it("does not crash with an empty name", () => {
    render(<Header name="" email="" />);
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
  });
});

describe("Greeting", () => {
  it("says hello with the name and shows today's date", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-22T10:00:00Z"));

    render(<Greeting name="Demo" />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Hello, Demo");
    expect(screen.getByText("Tuesday, 22 December")).toBeInTheDocument();
  });
});

describe("TaskTime", () => {
  it("shows the formatted time of the task", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-22T15:00:00Z"));

    render(<TaskTime createdAt="2026-12-21T09:10:00Z" />);

    expect(screen.getByText("Yesterday, 09:10")).toBeInTheDocument();
  });
});

describe("EmptyState", () => {
  it("tells the user there are no tasks yet", () => {
    render(<EmptyState />);
    expect(screen.getByText("No tasks yet")).toBeInTheDocument();
  });
});

describe("HomeSkeleton", () => {
  it("marks the page as loading for screen readers and shows 4 placeholder rows", () => {
    const { container } = render(<HomeSkeleton />);
    expect(screen.getByRole("main", { name: "Loading your tasks" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(10);
  });
});
