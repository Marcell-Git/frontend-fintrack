export default function Loading() {
  return (
    <div role="status" aria-label="Memuat" className="animate-pulse">
      <div className="h-11 w-40 rounded-full bg-soft" />
      <div className="mt-4 h-32 rounded-[22px] bg-soft" />
      <div className="mt-4 h-80 rounded-[20px] bg-card" />
    </div>
  );
}
