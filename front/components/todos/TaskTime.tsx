"use client";

import { useSyncExternalStore } from "react";
import { formatDate } from "@/lib/formatDate";

type TaskTimeProps = {
  createdAt: string;
};

// nothing to listen to: the time is read once, no updates needed
const subscribe = () => () => {};

// The time is calculated in the browser, so "Today, 18:46" uses the user's own
// time zone (the server on Vercel runs in UTC), same idea as TodayDate.
export default function TaskTime({ createdAt }: TaskTimeProps) {
  const time = useSyncExternalStore(
    subscribe,
    () => formatDate(createdAt), // in the browser
    () => "", // on the server: empty, the browser fills it in right after loading
  );

  return <p className="mt-0.5 min-h-4 text-caption text-muted/70">{time}</p>;
}
