const VARIANTS = {
  primary: "h-[54px] bg-primary text-base font-bold text-on-primary",
  card: "h-[52px] bg-card text-[15px] font-semibold text-ink",
  danger: "h-[52px] bg-danger-fill text-[15px] font-bold text-white",
};

export default function Button({
  variant = "primary",
  type = "button",
  loading = false,
  loadingText = "Memproses...",
  disabled,
  className = "",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`flex w-full items-center justify-center gap-2 rounded-full transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100 ${
        VARIANTS[variant]
      } ${loading ? "opacity-80" : "disabled:bg-disabled disabled:text-muted"} ${className}`}
      {...props}
    >
      {loading ? loadingText : children}
    </button>
  );
}
