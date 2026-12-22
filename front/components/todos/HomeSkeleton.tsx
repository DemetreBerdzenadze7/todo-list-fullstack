import Background from "@/components/ui/Background";
import GlassCard from "@/components/ui/GlassCard";
import Logo from "@/components/ui/Logo";

// gray pulsing placeholder block (rounded-lg unless className has its own rounded-...)
function Bone({ className = "" }: { className?: string }) {
  const rounded = className.includes("rounded-") ? "" : "rounded-lg";
  return <div className={`animate-pulse bg-white/8 ${rounded} ${className}`} />;
}

// shown by <Suspense> while the server is loading the session and the todos
export default function HomeSkeleton() {
  return (
    <>
      <Background />

      <header className="sticky top-0 z-20 border-b border-border bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 tablet:px-8">
          <Logo />
          <div className="flex items-center gap-3">
            <div className="hidden flex-col items-end gap-1.5 tablet:flex">
              <Bone className="h-3.5 w-24" />
              <Bone className="h-3 w-32" />
            </div>
            <Bone className="size-9 rounded-full" />
          </div>
        </div>
      </header>

      <main
        aria-busy="true"
        aria-label="Loading your tasks"
        className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 tablet:px-8 tablet:py-12"
      >
        {/* greeting */}
        <Bone className="h-4 w-40" />
        <Bone className="mt-3 h-9 w-64 tablet:w-80" />
        <Bone className="mt-3 h-4 w-72 max-w-full" />

        <div className="mt-8 flex flex-col gap-6 desktop:grid desktop:grid-cols-[320px_1fr] desktop:items-start">
          {/* stats */}
          <GlassCard>
            <div className="flex items-end justify-between">
              <div>
                <Bone className="h-3.5 w-16" />
                <Bone className="mt-2 h-8 w-14" />
              </div>
              <Bone className="h-3 w-24" />
            </div>
            <Bone className="mt-4 h-2 w-full rounded-full" />
            <div className="mt-6 grid grid-cols-3 gap-3 desktop:grid-cols-1">
              {[1, 2, 3].map((n) => (
                <Bone key={n} className="h-24 rounded-field desktop:h-15" />
              ))}
            </div>
          </GlassCard>

          {/* todo list */}
          <GlassCard>
            <Bone className="h-15 w-full rounded-card" />
            <div className="mt-6 flex items-center justify-between">
              <Bone className="h-5 w-24" />
              <Bone className="h-9 w-48 rounded-field" />
            </div>
            <div className="mt-4 flex flex-col gap-2">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="flex items-center gap-3 rounded-field border border-border bg-white/3 px-4 py-3.5"
                >
                  <Bone className="size-6 shrink-0 rounded-full" />
                  <div className="flex-1">
                    <Bone className={`h-4 ${n % 2 ? "w-2/3" : "w-1/2"}`} />
                    <Bone className="mt-2 h-3 w-20" />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </main>
    </>
  );
}
