// "2026-12-22T13:48:05.435Z" -> "Today, 17:48" / "Yesterday, 09:10" / "20 Dec, 14:05" / "20 Dec 2025, 14:05"
export function formatDate(isoDate: string) {
  const date = new Date(isoDate);
  const now = new Date();

  const time = date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (date.toDateString() === now.toDateString()) return `Today, ${time}`;
  if (date.toDateString() === yesterday.toDateString()) return `Yesterday, ${time}`;

  const sameYear = date.getFullYear() === now.getFullYear();

  const day = date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: sameYear ? undefined : "numeric",
  });

  return `${day}, ${time}`;
}

// today's date for the greeting -> "Tuesday, 22 December"
export function formatToday() {
  const now = new Date();

  const weekday = now.toLocaleDateString("en-GB", { weekday: "long" });
  const dayMonth = now.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
  });

  return `${weekday}, ${dayMonth}`;
}
