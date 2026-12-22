import { useState } from "react";
import axios from "axios";

const useError = () => {
  const [error, setError] = useState("");

  return { error, setError };
};

// backend message if the backend answered, otherwise a general text
export const getErrorMessage = (err: unknown) => {
  if (axios.isAxiosError(err) && err.response) {
    // data can be HTML (e.g. a 502 page from the hosting), then there is no message
    return err.response.data?.message || "Something went wrong, please try again!";
  }
  return "Something went wrong, please try again!";
};

export default useError;
