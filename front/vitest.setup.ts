import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// remove what the previous test rendered, so tests don't see each other's DOM
afterEach(() => {
  cleanup();
});
