// Teks 16px: iOS otomatis zoom kalau font input < 16px.
export const inputClass = (hasError) =>
  `block h-12 w-full min-w-0 rounded-[14px] border bg-card px-4 text-base text-ink placeholder:text-muted placeholder:opacity-100 ${
    hasError ? "border-danger" : "border-field"
  }`;

export const labelClass = "block text-[13px] leading-[18px] font-semibold";

export function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-[13px] leading-[18px] text-danger">
      {children}
    </p>
  );
}

export default function Field({ label, id, error, right, className = "", ...inputProps }) {
  return (
    <div>
      {label && <label htmlFor={id} className={`mb-1.5 ${labelClass}`}>{label}</label>}
      <div className="relative">
        <input
          id={id}
          className={`${inputClass(error)} ${right ? "pr-14" : ""} ${className}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...inputProps}
        />
        {right && <div className="absolute top-1/2 right-1 -translate-y-1/2">{right}</div>}
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}
