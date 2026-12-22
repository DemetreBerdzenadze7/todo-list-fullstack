"use client";

import type { Filter } from "@/types/todo";

const filters: Filter[] = ["All", "Active", "Completed"];

type TodoFiltersProps = {
  active: Filter;
  onChange: (filter: Filter) => void;
};

export default function TodoFilters({ active, onChange }: TodoFiltersProps) {
  return (
    <div className="flex w-full rounded-field border border-border bg-white/3 p-1 tablet:w-auto">
      {filters.map((filter) => {
        const isActive = filter === active;

        return (
          <button
            key={filter}
            type="button"
            onClick={() => onChange(filter)}
            className={`h-9 flex-1 rounded-[calc(var(--radius-field)-4px)] px-4 text-label font-medium transition-colors tablet:flex-none ${
              isActive
                ? "bg-white/10 text-foreground shadow-sm"
                : "text-muted hover:text-foreground"
            }`}
          >
            {filter}
          </button>
        );
      })}
    </div>
  );
}
