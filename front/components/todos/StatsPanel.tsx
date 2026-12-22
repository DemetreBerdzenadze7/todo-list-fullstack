import GlassCard from "@/components/ui/GlassCard";
import { CheckIcon, ClockIcon, ListIcon } from "@/components/ui/icons";

type StatsPanelProps = {
  total: number;
  active: number;
  completed: number;
};

export default function StatsPanel({ total, active, completed }: StatsPanelProps) {
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  const stats = [
    { label: "Total", value: total, icon: <ListIcon />, color: "text-primary-hover bg-primary/15" },
    { label: "Active", value: active, icon: <ClockIcon />, color: "text-accent bg-accent/15" },
    { label: "Done", value: completed, icon: <CheckIcon />, color: "text-success bg-success/15" },
  ];

  return (
    <GlassCard className="animate-fade-up [animation-delay:80ms]">
      {/* progress */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-label text-muted">Progress</p>
          <p className="mt-1 text-title font-bold">{progress}%</p>
        </div>
        <p className="text-caption text-muted">
          {completed} of {total} tasks done
        </p>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-linear-to-r from-primary via-pink to-accent shadow-glow transition-[width] duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* counters */}
      <ul className="mt-6 grid grid-cols-3 gap-3 desktop:grid-cols-1">
        {stats.map((stat) => (
          <li
            key={stat.label}
            className="flex flex-col items-center gap-2 rounded-field border border-border bg-white/[0.03] p-3 text-center desktop:flex-row desktop:gap-3 desktop:text-left"
          >
            <span className={`grid size-9 place-items-center rounded-xl ${stat.color}`}>
              {stat.icon}
            </span>
            <div className="desktop:flex desktop:flex-1 desktop:items-center desktop:justify-between">
              <p className="text-caption text-muted tablet:text-label">{stat.label}</p>
              <p className="text-body font-bold tablet:text-xl">{stat.value}</p>
            </div>
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}
