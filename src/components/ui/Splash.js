export default function Splash({ children }) {
  return (
    <div role="status" className="welcome flex min-h-dvh flex-col items-center justify-center gap-4 text-white">
      <span aria-hidden="true" className="h-9 w-9 animate-spin rounded-full border-4 border-white/30 border-t-white" />
      <p className="text-[15px] font-medium">{children}</p>
    </div>
  );
}
