import Link from "next/link";
import Logo from "@/components/ui/Logo";
import TodoPreview from "./TodoPreview";

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  footerText: string;
  footerLinkText: string;
  footerHref: string;
  children: React.ReactNode;
};

const stack = ["Next.js", "Express", "MongoDB", "JWT"];

export default function AuthLayout({
  title,
  subtitle,
  footerText,
  footerLinkText,
  footerHref,
  children,
}: AuthLayoutProps) {
  return (
    <main className="relative isolate flex flex-1 items-center justify-center overflow-hidden px-5 py-12 tablet:px-8">
      {/* background: glows + faded grid */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 -left-32 size-[28rem] animate-drift rounded-full bg-primary/30 blur-[120px]" />
        <div className="absolute -right-32 -bottom-40 size-[28rem] animate-drift rounded-full bg-accent/20 blur-[120px] [animation-delay:-9s]" />
        <div className="absolute top-1/3 left-1/2 size-72 -translate-x-1/2 rounded-full bg-pink/10 blur-[100px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.04)_1px,transparent_1px)] bg-size-[48px_48px] mask-[radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
      </div>

      <div className="flex w-full max-w-6xl items-center justify-center desktop:justify-between desktop:gap-16">
        {/* hero: desktop only */}
        <section className="hidden max-w-xl animate-fade-up flex-col gap-10 desktop:flex">
          <Logo />

          <div>
            <h2 className="text-hero leading-[1.05] font-bold tracking-tight">
              Plan your day,
              <br />
              <span className="bg-linear-to-r from-primary via-pink to-accent bg-clip-text text-transparent">
                one task at a time.
              </span>
            </h2>
            <p className="mt-5 max-w-md text-body text-muted">
              A simple and secure todo app. Sign in and your tasks are waiting
              for you on any device.
            </p>
          </div>

          <TodoPreview />

          <ul className="flex flex-wrap gap-2">
            {stack.map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-border bg-white/[0.03] px-3 py-1 text-caption text-muted"
              >
                {tech}
              </li>
            ))}
          </ul>
        </section>

        {/* form card: gradient border + glass */}
        <section className="w-full max-w-md animate-fade-up [animation-delay:120ms]">
          <div className="rounded-card bg-linear-to-b from-white/15 via-white/5 to-white/[0.02] p-px shadow-card">
            <div className="rounded-[calc(var(--radius-card)-1px)] bg-surface/80 p-6 backdrop-blur-xl tablet:p-10">
              <div className="mb-10 desktop:hidden">
                <Logo />
              </div>

              <h1 className="text-title font-bold tracking-tight">{title}</h1>
              <p className="mt-2 text-body text-muted">{subtitle}</p>

              <div className="mt-8">{children}</div>

              <p className="mt-8 text-center text-label text-muted">
                {footerText}{" "}
                <Link
                  href={footerHref}
                  className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-primary-hover"
                >
                  {footerLinkText}
                </Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
