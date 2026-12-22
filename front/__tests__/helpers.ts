import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";

export const API = "http://api.test/api";
export const TOKEN = "test-token";
export const AUTH_HEADERS = { headers: { Authorization: `Bearer ${TOKEN}` } };
export const GENERAL_ERROR = "Something went wrong, please try again!";

// the same error axios throws when the backend answers with an error status
export function axiosError(status: number, data: unknown) {
  const config = { headers: new AxiosHeaders() };
  const response = { status, data, statusText: "", headers: {}, config } as AxiosResponse;
  return new AxiosError("Request failed", "ERR_BAD_REQUEST", config, {}, response);
}

// the error axios throws when the backend doesn't answer at all
export function networkError() {
  return new AxiosError("Network Error", "ERR_NETWORK");
}

// a promise the test resolves by hand, to look at the loading state in between
export function deferred<T = unknown>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
