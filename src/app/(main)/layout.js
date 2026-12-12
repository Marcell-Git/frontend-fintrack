import BottomNav from "@/components/ui/BottomNav";

// Di layar lebar, aplikasi tetap tampil sebagai kolom selebar ponsel.
export default function MainLayout({ children }) {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-page">
      <main
        className="px-5"
        style={{ paddingTop: "calc(var(--sat) + 18px)", paddingBottom: "calc(var(--sab) + 130px)" }}
      >
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
