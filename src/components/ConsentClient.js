"use client";

import { useEffect, useState } from "react";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import Splash from "@/components/ui/Splash";
import { endSession } from "@/lib/auth";
import { rememberReturnTo } from "@/lib/returnTo";
import { supabase } from "@/lib/supabase";

const ACCESS = [
  { allowed: true, text: "Melihat ringkasan dan daftar pengeluaranmu" },
  { allowed: true, text: "Mencatat pengeluaran baru" },
  { allowed: false, text: "Mengubah atau menghapus catatan" },
  { allowed: false, text: "Mengubah kategori atau akunmu" },
];

const EXPIRED = "Permintaan izin ini sudah tidak berlaku. Ulangi langkah menyambungkan dari aplikasi yang meminta akses.";

// Hanya ikuti URL http(s) dari Supabase; selain itu jangan pindah halaman
const goTo = (url) => {
  if (/^https?:\/\//i.test(url || "")) window.location.assign(url);
  else throw new Error();
};

export default function ConsentClient({ authorizationId }) {
  const [details, setDetails] = useState(null);
  const [error, setError] = useState(authorizationId ? "" : EXPIRED);
  const [busy, setBusy] = useState(""); // "approve" | "deny"

  useEffect(() => {
    if (!authorizationId) return;
    const here = `/oauth/consent?authorization_id=${encodeURIComponent(authorizationId)}`;

    (async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        // Belum login: login dulu, lalu kembali ke halaman ini
        rememberReturnTo(here);
        window.location.replace("/login");
        return;
      }

      const { data, error: detailsError } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);
      if (detailsError || !data) {
        setError(EXPIRED);
        return;
      }
      // Sudah pernah disetujui untuk aplikasi dan izin yang sama: langsung kembali ke aplikasinya
      if (!("authorization_id" in data) && data.redirect_url) {
        try {
          goTo(data.redirect_url);
        } catch {
          setError(EXPIRED);
        }
        return;
      }
      setDetails(data);
    })().catch(() => setError("Tidak bisa terhubung. Cek koneksimu, lalu muat ulang halaman ini."));
  }, [authorizationId]);

  const decide = async (approve) => {
    setBusy(approve ? "approve" : "deny");
    setError("");
    try {
      const call = approve ? supabase.auth.oauth.approveAuthorization : supabase.auth.oauth.denyAuthorization;
      const { data, error: decideError } = await call.call(supabase.auth.oauth, authorizationId, { skipBrowserRedirect: true });
      if (decideError) throw decideError;
      goTo(data?.redirect_url);
    } catch {
      setError("Keputusanmu belum terkirim. Coba lagi, atau ulangi dari aplikasi yang meminta akses.");
      setBusy("");
    }
  };

  const switchAccount = async () => {
    rememberReturnTo(`/oauth/consent?authorization_id=${encodeURIComponent(authorizationId)}`);
    await endSession("local");
    window.location.replace("/login");
  };

  if (!details && !error) return <Splash>Memeriksa permintaan izin...</Splash>;

  const clientName = details?.client?.name?.trim() || "Aplikasi lain";
  let clientHost = "";
  try {
    clientHost = new URL(details?.redirect_uri || details?.client?.uri).host;
  } catch {}

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-[calc(var(--sat)+30px)] pb-[max(24px,calc(var(--sab)+12px))]">
      <p className="text-xl leading-[26px] font-bold">FinTrack</p>

      {!details ? (
        <Alert className="mt-8">{error}</Alert>
      ) : (
        <>
          <h1 className="mt-8 text-[26px] leading-8 font-bold tracking-tight">Izinkan {clientName} mengakses FinTrack?</h1>
          {clientHost && <p className="mt-2 text-sm text-muted">Setelah diizinkan, kamu dikembalikan ke {clientHost}.</p>}

          <section className="mt-6 rounded-2xl bg-card px-4 py-4">
            <p className="text-sm text-muted">Masuk sebagai</p>
            <p className="mt-0.5 truncate text-[15px] font-semibold">{details.user?.email}</p>
            <button type="button" onClick={switchAccount} disabled={Boolean(busy)} className="mt-2 text-sm font-semibold text-primary">
              Bukan kamu? Ganti akun
            </button>
          </section>

          <section className="mt-3 rounded-2xl bg-card px-4 py-4">
            <p className="text-[15px] font-semibold">{clientName} akan bisa:</p>
            <ul className="mt-3 space-y-2.5 text-[15px] leading-5">
              {ACCESS.map((item) => (
                <li key={item.text} className="flex gap-2.5">
                  <span aria-hidden="true" className={`flex-none font-bold ${item.allowed ? "text-primary" : "text-muted"}`}>
                    {item.allowed ? "✓" : "✕"}
                  </span>
                  <span className={item.allowed ? "" : "text-muted"}>
                    {item.allowed ? item.text : `Tidak bisa: ${item.text.toLowerCase()}`}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <p className="mt-4 text-sm leading-5 text-muted">
            Izinkan hanya kalau kamu sendiri yang baru saja menyambungkan FinTrack. Kamu bisa memutus sambungan dari pengaturan
            aplikasi tersebut.
          </p>

          <Alert className="mt-4">{error}</Alert>

          <div className="mt-auto space-y-3 pt-6">
            <Button onClick={() => decide(true)} loading={busy === "approve"} disabled={Boolean(busy)} loadingText="Mengizinkan...">
              Izinkan
            </Button>
            <Button variant="card" onClick={() => decide(false)} loading={busy === "deny"} disabled={Boolean(busy)} loadingText="Menolak...">
              Tolak
            </Button>
          </div>
        </>
      )}
    </main>
  );
}
