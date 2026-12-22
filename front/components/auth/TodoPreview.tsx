import { CheckIcon } from "@/components/ui/icons";

const tasks = [
  { text: "Finish the auth flow", done: true },
  { text: "Connect MongoDB", done: true },
  { text: "Build the todo list UI", done: false },
  { text: "Deploy to Vercel", done: false },
];

export default function TodoPreview() {
  const doneCount = tasks.filter((task) => task.done).length;
  const progress = (doneCount / tasks.length) * 100;

  return (
    <div className="w-full max-w-sm animate-float rounded-card border border-border bg-white/[0.04] p-6 shadow-card backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <p className="font-semibold">Today</p>
        <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-caption font-semibold text-primary-hover">
          {doneCount} of {tasks.length} done
        </span>
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-linear-to-r from-primary via-pink to-accent shadow-glow"
          style={{ width: `${progress}%` }}
        />
      </div>

      <ul className="mt-5 flex flex-col gap-3.5">
        {tasks.map((task) => (
          <li key={task.text} className="flex items-center gap-3">
            <span
              className={`grid size-5 shrink-0 place-items-center rounded-full ${
                task.done
                  ? "bg-success text-background"
                  : "border-2 border-white/20"
              }`}
            >
              {task.done && <CheckIcon className="size-3" />}
            </span>
            <span
              className={`text-label ${
                task.done ? "text-muted line-through" : "text-foreground"
              }`}
            >
              {task.text}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
