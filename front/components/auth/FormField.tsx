type FormFieldProps = {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  icon?: React.ReactNode;
};

export default function FormField({
  label,
  name,
  type = "text",
  placeholder,
  autoComplete,
  value,
  onChange,
  icon,
}: FormFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-label font-medium text-foreground/90">
        {label}
      </label>

      <div className="group relative">
        {icon && (
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted transition-colors group-focus-within:text-primary-hover">
            {icon}
          </span>
        )}
        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          className={`h-12 w-full rounded-field border border-border bg-white/[0.04] pr-4 text-body text-foreground transition-all outline-none placeholder:text-muted/60 hover:border-white/20 focus:border-primary focus:bg-white/[0.06] focus:shadow-glow ${
            icon ? "pl-11" : "pl-4"
          }`}
        />
      </div>
    </div>
  );
}
