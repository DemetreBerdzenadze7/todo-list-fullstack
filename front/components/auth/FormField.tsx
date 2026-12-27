type FormFieldProps = {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  // onBlur and ref come from react-hook-form's register()
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  ref?: React.Ref<HTMLInputElement>;
  error?: string;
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
  onBlur,
  ref,
  error,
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
          onBlur={onBlur}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`h-12 w-full rounded-field border bg-white/[0.04] pr-4 text-body text-foreground transition-all outline-none placeholder:text-muted/60 focus:bg-white/[0.06] ${
            icon ? "pl-11" : "pl-4"
          } ${
            error
              ? "border-error/60"
              : "border-border hover:border-white/20 focus:border-primary focus:shadow-glow"
          }`}
        />
      </div>

      {error && (
        <p id={`${name}-error`} role="alert" className="text-caption text-error">
          {error}
        </p>
      )}
    </div>
  );
}
