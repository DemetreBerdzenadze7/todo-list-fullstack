type GlassCardProps = {
  children: React.ReactNode;
  className?: string;
};

// dark glass card with a thin gradient border
export default function GlassCard({ children, className = "" }: GlassCardProps) {
  return (
    <div
      className={`rounded-card bg-linear-to-b from-white/15 via-white/5 to-white/[0.02] p-px shadow-card ${className}`}
    >
      <div className="h-full rounded-[calc(var(--radius-card)-1px)] bg-surface/80 p-5 backdrop-blur-xl tablet:p-6">
        {children}
      </div>
    </div>
  );
}
