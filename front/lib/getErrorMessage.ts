import axios from "axios";

// backend message if the backend answered, otherwise a general text.
// It lives in its own file (no React hooks), so the server can use it too
export const getErrorMessage = (err: unknown): string => {
  if (axios.isAxiosError(err) && err.response) {
    // data can be HTML (e.g. a 502 page from the hosting), then there is no message
    return err.response.data?.message || "Something went wrong, please try again!";
  }
  return "Something went wrong, please try again!";
};
