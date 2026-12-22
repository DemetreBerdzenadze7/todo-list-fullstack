import { CheckIcon } from "./icons";

export default function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-primary to-accent text-white shadow-glow">
        <CheckIcon className="size-5" />
      </span>
      <span className="text-xl font-bold tracking-tight text-foreground">
        Todos
      </span>
    </div>
  );
}
