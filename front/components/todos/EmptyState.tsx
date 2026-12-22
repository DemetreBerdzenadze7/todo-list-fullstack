import { ClipboardIcon } from "@/components/ui/icons";

export default function EmptyState() {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-white/15 px-6 py-14 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-primary/15 text-primary-hover shadow-glow">
        <ClipboardIcon />
      </span>
      <p className="mt-5 text-body font-semibold">No tasks yet</p>
      <p className="mt-1 max-w-xs text-label text-muted">
        Add your first task above and start checking things off.
      </p>
    </div>
  );
}
