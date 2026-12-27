import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";
import SignInForm from "@/components/auth/SignInForm";
import { API, GENERAL_ERROR, axiosError, deferred, networkError } from "../helpers";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("next-auth/react", () => ({ signIn: vi.fn() }));

vi.mock("axios", async (importOriginal) => {
  const actual = await importOriginal<typeof import("axios")>();
  return { ...actual, default: { ...actual.default, post: vi.fn() } };
});
const post = vi.mocked(axios.post);

const submit = () => screen.getByRole("button", { name: /send code|reset password/i });

async function sendForgot() {
  await userEvent.type(screen.getByLabelText("Email"), "demo@test.com");
  await userEvent.click(submit());
}

async function sendReset() {
  await userEvent.type(screen.getByLabelText("Email"), "demo@test.com");
  await userEvent.type(screen.getByLabelText("Code"), "123456");
  await userEvent.type(screen.getByLabelText("New password"), "newpass1");
  await userEvent.click(submit());
}

beforeEach(() => {
  vi.resetAllMocks();
  // the forms log the error on purpose, keep the test output clean
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("SignInForm", () => {
  it("has a link to the forgot password page", () => {
    render(<SignInForm />);
    expect(screen.getByRole("link", { name: "Forgot password?" })).toHaveAttribute(
      "href",
      "/forgot-password",
    );
  });
});

describe("ForgotPasswordForm", () => {
  it("has an email field and no error at the start", () => {
    render(<ForgotPasswordForm />);
    expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("sends the email, then opens the reset password page", async () => {
    post.mockResolvedValue({ data: {} });
    render(<ForgotPasswordForm />);

    await sendForgot();

    expect(post).toHaveBeenCalledWith(`${API}/users/forgot-password`, {
      email: "demo@test.com",
    });
    await waitFor(() => expect(push).toHaveBeenCalledWith("/reset-password"));
  });

  it.each([
    ["empty email", "{Enter}", "Email is required!"],
    ["wrong format", "demo@test{Enter}", "Please enter a valid email!"],
  ])("%s shows an error and sends no request", async (_name, keys, message) => {
    render(<ForgotPasswordForm />);

    await userEvent.type(screen.getByLabelText("Email"), keys);

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(screen.getByLabelText("Email")).toBeInvalid();
    expect(post).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });
});

describe("ResetPasswordForm", () => {
  it("has email, code and new password fields", () => {
    render(<ResetPasswordForm />);
    expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Code")).toBeInTheDocument();
    expect(screen.getByLabelText("New password")).toHaveAttribute("type", "password");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("sends all three fields, then opens the sign in page", async () => {
    post.mockResolvedValue({ data: {} });
    render(<ResetPasswordForm />);

    await sendReset();

    expect(post).toHaveBeenCalledWith(`${API}/users/reset-password`, {
      email: "demo@test.com",
      otpCode: "123456",
      newPassword: "newpass1",
    });
    await waitFor(() => expect(push).toHaveBeenCalledWith("/sign-in"));
  });

  it("empty form: shows an error under every field and sends no request", async () => {
    render(<ResetPasswordForm />);

    await userEvent.click(submit());

    expect(await screen.findByText("Email is required!")).toBeInTheDocument();
    expect(screen.getByText("Code is required!")).toBeInTheDocument();
    expect(screen.getByText("Password is required!")).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it.each([
    ["Email", "demo@test", "Please enter a valid email!"],
    ["Code", "12345", "Code must be 6 digits!"],
    ["Code", "1234567", "Code must be 6 digits!"],
    ["Code", "12345a", "Code must be 6 digits!"],
    ["New password", "12345", "Password's minimum length must be 6"],
    ["New password", "      ", "Password is required!"],
  ])("%s = '%s' shows '%s' and sends no request", async (label, value, message) => {
    const values: Record<string, string> = {
      Email: "demo@test.com",
      Code: "123456",
      "New password": "newpass1",
      [label]: value,
    };
    render(<ResetPasswordForm />);

    for (const name in values) {
      await userEvent.type(screen.getByLabelText(name), values[name]);
    }
    await userEvent.click(submit());

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(screen.getByLabelText(label)).toBeInvalid();
    expect(post).not.toHaveBeenCalled();
  });
});

// loading and errors work the same way in both forms
describe.each([
  { name: "ForgotPasswordForm", Form: ForgotPasswordForm, send: sendForgot, message: "User not found!" },
  { name: "ResetPasswordForm", Form: ResetPasswordForm, send: sendReset, message: "Invalid OTP code" },
])("$name: loading and errors", ({ Form, send, message }) => {
  it("disables the button while the request is running", async () => {
    const request = deferred();
    post.mockReturnValue(request.promise as never);
    render(<Form />);

    await send();

    expect(submit()).toBeDisabled();
    expect(submit()).toHaveAttribute("aria-busy", "true");
    expect(push).not.toHaveBeenCalled();
    request.resolve({ data: {} });
    await waitFor(() => expect(push).toHaveBeenCalled());
  });

  it("shows the backend error, enables the button and stays on the page", async () => {
    post.mockRejectedValue(axiosError(404, { message }));
    render(<Form />);

    await send();

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(submit()).toBeEnabled();
    expect(push).not.toHaveBeenCalled();
  });

  it("shows the general text when the backend is down", async () => {
    post.mockRejectedValue(networkError());
    render(<Form />);

    await send();

    expect(await screen.findByRole("alert")).toHaveTextContent(GENERAL_ERROR);
  });

  it("the old error disappears when you submit again", async () => {
    post
      .mockRejectedValueOnce(axiosError(404, { message }))
      .mockReturnValueOnce(new Promise(() => {}) as never);
    render(<Form />);

    await send();
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    await userEvent.click(submit());
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
