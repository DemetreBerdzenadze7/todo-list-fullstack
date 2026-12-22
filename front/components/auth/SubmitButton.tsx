import { ArrowRightIcon } from "@/components/ui/icons";
import Spinner from "@/components/ui/Spinner";

type SubmitButtonProps = {
  children: React.ReactNode;
  loading?: boolean;
};

export default function SubmitButton({
  children,
  loading = false,
}: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={loading}
      aria-busy={loading}
      className="group relative mt-2 flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-field bg-linear-to-r from-primary via-[#9b5cff] to-pink text-body font-semibold text-white shadow-glow transition-all hover:shadow-glow-lg focus-visible:ring-2 focus-visible:ring-primary-hover focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none active:scale-[0.98] disabled:cursor-wait disabled:opacity-80 disabled:active:scale-100"
    >
      {/* light sweep */}
      <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-shine bg-linear-to-r from-transparent via-white/25 to-transparent" />
      <span className="relative">{children}</span>
      {loading ? (
        <Spinner className="relative size-4" />
      ) : (
        <ArrowRightIcon className="relative size-4 transition-transform group-hover:translate-x-1" />
      )}
    </button>
  );
}
