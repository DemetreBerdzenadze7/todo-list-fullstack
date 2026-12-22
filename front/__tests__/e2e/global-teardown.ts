import { execFileSync } from "node:child_process";
import path from "node:path";

// runs the backend cleanup script with the backend's own .env (DB password stays there)
export default function globalTeardown() {
  execFileSync("node", ["--env-file=.env", "scripts/cleanupE2E.js"], {
    cwd: path.resolve(__dirname, "../../../back"),
    stdio: "inherit",
  });
}
