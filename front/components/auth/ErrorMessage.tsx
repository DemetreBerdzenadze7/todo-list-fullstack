import { AlertIcon } from "@/components/ui/icons";

type ErrorMessageProps = {
  message: string;
};

export default function ErrorMessage({ message }: ErrorMessageProps) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex animate-fade-up items-center gap-2.5 rounded-field border border-error/30 bg-error/10 px-4 py-3 text-label font-medium text-error"
    >
      <AlertIcon className="size-5 shrink-0" />
      <p>{message}</p>
    </div>
  );
}
