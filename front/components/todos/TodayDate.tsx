"use client";

import { useSyncExternalStore } from "react";
import { formatToday } from "@/lib/formatDate";

// nothing to listen to: the date is read once, no updates needed
const subscribe = () => () => {};

// The date is calculated in the browser, so it uses the user's own time zone
// (the server on Vercel runs in UTC and would show the wrong day after midnight).
export default function TodayDate() {
  const today = useSyncExternalStore(
    subscribe,
    formatToday, // in the browser: "Tuesday, 22 December"
    () => "", // on the server: empty, the browser fills it in right after loading
  );

  return (
    <p className="min-h-5 text-label font-medium text-muted">
      {today}
    </p>
  );
}
