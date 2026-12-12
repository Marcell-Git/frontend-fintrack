const TONES = {
  success: "bg-soft text-ink",
  error: "bg-danger-soft text-ink",
};

export default function Alert({ tone = "error", children, className = "" }) {
  if (!children) return null;
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-2xl px-4 py-3 text-sm leading-5 ${TONES[tone]} ${className}`}>
      {children}
    </div>
  );
}
