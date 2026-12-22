import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";
import useError, { getErrorMessage } from "@/lib/error";

const GENERAL = "Something went wrong, please try again!";

// builds the same kind of error axios throws when the backend answers with an error status
function axiosErrorWithResponse(status: number, data: unknown) {
  const config = { headers: new AxiosHeaders() };
  const response = { status, data, statusText: "", headers: {}, config } as AxiosResponse;
  return new AxiosError("Request failed", "ERR_BAD_REQUEST", config, {}, response);
}

describe("getErrorMessage", () => {
  it("returns the backend message (e.g. 409 email exists)", () => {
    const err = axiosErrorWithResponse(409, { message: "Email already exists!" });
    expect(getErrorMessage(err)).toBe("Email already exists!");
  });

  it("returns the backend message for 404", () => {
    const err = axiosErrorWithResponse(404, { message: "Todo not found!" });
    expect(getErrorMessage(err)).toBe("Todo not found!");
  });

  it("returns the general text when the backend is down (no response)", () => {
    const err = new AxiosError("Network Error", "ERR_NETWORK");
    expect(getErrorMessage(err)).toBe(GENERAL);
  });

  it("returns the general text for a normal JS error", () => {
    expect(getErrorMessage(new TypeError("x is undefined"))).toBe(GENERAL);
  });

  it("returns the general text for something that isn't an error at all", () => {
    expect(getErrorMessage("oops")).toBe(GENERAL);
    expect(getErrorMessage(undefined)).toBe(GENERAL);
  });

  it("returns the general text when the response has no message (e.g. an HTML 502 page)", () => {
    const err = axiosErrorWithResponse(502, "<html>Bad Gateway</html>");
    expect(getErrorMessage(err)).toBe(GENERAL);
  });
});

describe("useError", () => {
  it("starts with an empty error", () => {
    const { result } = renderHook(() => useError());
    expect(result.current.error).toBe("");
  });

  it("setError changes the error and can clear it again", () => {
    const { result } = renderHook(() => useError());

    act(() => result.current.setError("Todo not found!"));
    expect(result.current.error).toBe("Todo not found!");

    act(() => result.current.setError(""));
    expect(result.current.error).toBe("");
  });
});
