// glows + faded grid behind the page content (used on auth pages and the todos page)
export default function Background() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute -top-40 -left-32 size-[28rem] animate-drift rounded-full bg-primary/30 blur-[120px]" />
      <div className="absolute -right-32 -bottom-40 size-[28rem] animate-drift rounded-full bg-accent/20 blur-[120px] [animation-delay:-9s]" />
      <div className="absolute top-1/3 left-1/2 size-72 -translate-x-1/2 rounded-full bg-pink/10 blur-[100px]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.04)_1px,transparent_1px)] bg-size-[48px_48px] mask-[radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
    </div>
  );
}
