import { useState } from "react";

export { getErrorMessage } from "./getErrorMessage";

const useError = () => {
  const [error, setError] = useState("");

  return { error, setError };
};

export default useError;
