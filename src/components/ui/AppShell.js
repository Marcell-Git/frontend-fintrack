// Layar utama: judul + tombol kanan (opsional) di atas, isi di bawahnya.
// Menu bawah ada di src/app/(main)/layout.js supaya tidak dimuat ulang tiap pindah layar.
export default function AppShell({ title, action, children }) {
  return (
    <>
      {title && (
        <header className="flex h-11 items-center justify-between gap-3">
          <h1 className="truncate text-[22px] leading-7 font-bold">{title}</h1>
          {action}
        </header>
      )}
      {children}
    </>
  );
}
