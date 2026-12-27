import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import SignInForm from "@/components/auth/SignInForm";
import SignUpForm from "@/components/auth/SignUpForm";
import { API, GENERAL_ERROR, axiosError, deferred, networkError } from "../helpers";

const { signIn } = vi.hoisted(() => ({ signIn: vi.fn() }));
vi.mock("next-auth/react", () => ({ signIn }));

vi.mock("axios", async (importOriginal) => {
  const actual = await importOriginal<typeof import("axios")>();
  return { ...actual, default: { ...actual.default, post: vi.fn() } };
});
const post = vi.mocked(axios.post);

const submit = () => screen.getByRole("button", { name: /sign in|create account/i });

async function fillSignIn(email = "demo@test.com", password = "123456") {
  await userEvent.type(screen.getByLabelText("Email"), email);
  await userEvent.type(screen.getByLabelText("Password"), password);
}

async function fillSignUp() {
  await userEvent.type(screen.getByLabelText("Name"), "Demo");
  await fillSignIn();
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("SignInForm", () => {
  it("has email and password fields with the right types", () => {
    render(<SignInForm />);
    expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("checks the password with the backend, then signs in with next-auth", async () => {
    post.mockResolvedValue({ data: {} });
    render(<SignInForm />);

    await fillSignIn();
    await userEvent.click(submit());

    expect(post).toHaveBeenCalledWith(`${API}/users/signIn`, {
      email: "demo@test.com",
      password: "123456",
    });
    await waitFor(() =>
      expect(signIn).toHaveBeenCalledWith("credentials", {
        email: "demo@test.com",
        password: "123456",
        callbackUrl: "/",
      }),
    );
  });

  it("empty form: shows an error under every field and sends no request", async () => {
    render(<SignInForm />);

    await userEvent.click(submit());

    expect(await screen.findByText("Email is required!")).toBeInTheDocument();
    expect(screen.getByText("Password is required!")).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it.each([
    ["Email", "demo@test", "Please enter a valid email!"],
    ["Password", "      ", "Password is required!"],
  ])("%s = '%s' shows '%s' and sends no request", async (label, value, message) => {
    render(<SignInForm />);

    await fillSignIn();
    await userEvent.clear(screen.getByLabelText(label));
    await userEvent.type(screen.getByLabelText(label), value);
    await userEvent.click(submit());

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(screen.getByLabelText(label)).toBeInvalid();
    expect(post).not.toHaveBeenCalled();
  });

  it("shows a spinner and disables the button while signing in", async () => {
    const request = deferred();
    post.mockReturnValue(request.promise as never);
    render(<SignInForm />);

    await fillSignIn();
    await userEvent.click(submit());

    expect(submit()).toBeDisabled();
    expect(submit()).toHaveAttribute("aria-busy", "true");
    expect(submit().querySelector("svg.animate-spin")).not.toBeNull();
    request.resolve({ data: {} });
  });

  it.each([
    [400, "Password is incorrect!"],
    [404, "User not found!"],
  ])("shows the backend error (%i) and enables the button again", async (status, message) => {
    post.mockRejectedValue(axiosError(status, { message }));
    render(<SignInForm />);

    await fillSignIn();
    await userEvent.click(submit());

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(submit()).toBeEnabled();
    expect(signIn).not.toHaveBeenCalled();
  });

  it("shows the general text when the backend is down", async () => {
    post.mockRejectedValue(networkError());
    render(<SignInForm />);

    await fillSignIn();
    await userEvent.click(submit());

    expect(await screen.findByRole("alert")).toHaveTextContent(GENERAL_ERROR);
  });

  it("shows the general text when the answer has no message (HTML 502 page)", async () => {
    post.mockRejectedValue(axiosError(502, "<html>Bad Gateway</html>"));
    render(<SignInForm />);

    await fillSignIn();
    await userEvent.click(submit());

    expect(await screen.findByRole("alert")).toHaveTextContent(GENERAL_ERROR);
  });
});

describe("SignUpForm", () => {
  it("has name, email and password fields", () => {
    render(<SignUpForm />);
    expect(screen.getByLabelText("Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
  });

  it("creates the user, then signs in with the same email and password", async () => {
    post.mockResolvedValue({ data: {} });
    render(<SignUpForm />);

    await fillSignUp();
    await userEvent.click(submit());

    expect(post).toHaveBeenCalledWith(`${API}/users`, {
      name: "Demo",
      email: "demo@test.com",
      password: "123456",
    });
    await waitFor(() =>
      expect(signIn).toHaveBeenCalledWith("credentials", {
        email: "demo@test.com",
        password: "123456",
        callbackUrl: "/",
      }),
    );
  });

  it("empty form: shows an error under every field and sends no request", async () => {
    render(<SignUpForm />);

    await userEvent.click(submit());

    expect(await screen.findByText("Name is required!")).toBeInTheDocument();
    expect(screen.getByText("Email is required!")).toBeInTheDocument();
    expect(screen.getByText("Password is required!")).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it.each([
    ["Name", "   ", "Name is required!"],
    ["Email", "demo@test", "Please enter a valid email!"],
    ["Password", "12345", "Password's minimum length must be 6"],
    ["Password", "      ", "Password is required!"],
  ])("%s = '%s' shows '%s' and sends no request", async (label, value, message) => {
    render(<SignUpForm />);

    await fillSignUp();
    await userEvent.clear(screen.getByLabelText(label));
    await userEvent.type(screen.getByLabelText(label), value);
    await userEvent.click(submit());

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(screen.getByLabelText(label)).toBeInvalid();
    expect(post).not.toHaveBeenCalled();
  });

  it("the field error disappears when the value is fixed", async () => {
    render(<SignUpForm />);

    await fillSignUp();
    await userEvent.clear(screen.getByLabelText("Name"));
    await userEvent.click(submit());
    expect(await screen.findByText("Name is required!")).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Name"), "Demo");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("disables the button while creating the account", async () => {
    const request = deferred();
    post.mockReturnValue(request.promise as never);
    render(<SignUpForm />);

    await fillSignUp();
    await userEvent.click(submit());

    expect(submit()).toBeDisabled();
    request.resolve({ data: {} });
  });

  it.each([
    [409, "Email already exists!"],
    [400, "Password must be at least 6 characters long!"],
  ])("shows the backend error (%i) and does not sign in", async (status, message) => {
    post.mockRejectedValue(axiosError(status, { message }));
    render(<SignUpForm />);

    await fillSignUp();
    await userEvent.click(submit());

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(submit()).toBeEnabled();
    expect(signIn).not.toHaveBeenCalled();
  });

  it("shows the general text when the backend is down", async () => {
    post.mockRejectedValue(networkError());
    render(<SignUpForm />);

    await fillSignUp();
    await userEvent.click(submit());

    expect(await screen.findByRole("alert")).toHaveTextContent(GENERAL_ERROR);
  });

  it("shows the general text when the answer has no message (HTML 502 page)", async () => {
    post.mockRejectedValue(axiosError(502, "<html>Bad Gateway</html>"));
    render(<SignUpForm />);

    await fillSignUp();
    await userEvent.click(submit());

    expect(await screen.findByRole("alert")).toHaveTextContent(GENERAL_ERROR);
  });

  it("the old error disappears when you submit again", async () => {
    post
      .mockRejectedValueOnce(axiosError(409, { message: "Email already exists!" }))
      .mockReturnValueOnce(new Promise(() => {}) as never);
    render(<SignUpForm />);

    await fillSignUp();
    await userEvent.click(submit());
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    await userEvent.click(submit());
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
