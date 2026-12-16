"use client";

import { useEffect, useState } from "react";
import Alert from "@/components/ui/Alert";
import BottomSheet from "@/components/ui/BottomSheet";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import PasswordField from "@/components/ui/PasswordField";
import { GoogleIcon } from "@/components/ui/icons";
import { EMAIL_LOGIN_ENABLED, signInWithGoogle, startSession } from "@/lib/auth";
import { rupiah } from "@/lib/format";
import { takeReturnTo } from "@/lib/returnTo";
import { supabase } from "@/lib/supabase";

const EXAMPLES = [
  { emoji: "🍜", color: "#FF3B30", name: "Makan siang", amount: 25000, className: "ml-[52px] -rotate-3" },
  { emoji: "☕", color: "#A2845E", name: "Kopi susu", amount: 18000, className: "mt-3 ml-4 rotate-2" },
  { emoji: "🛍️", color: "#FF9500", name: "Belanja bulanan", amount: 149000, className: "mt-3 ml-10 -rotate-[1.5deg]" },
];

export default function LoginClient({ isExpired, isFailed }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(isFailed ? "Kamu belum berhasil masuk. Coba lagi." : "");
  const [emailOpen, setEmailOpen] = useState(false);

  // Sesi berakhir karena tidak aktif 7 hari: bersihkan sisa sesi Supabase di browser
  useEffect(() => {
    if (isExpired) supabase.auth.signOut({ scope: "local" }).catch(() => {});
  }, [isExpired]);

  // Kembali dari halaman Google lewat tombol Back: halaman lama muncul lagi dengan tombol terkunci
  useEffect(() => {
    const onPageShow = (e) => e.persisted && setLoading(false);
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const handleGoogle = async () => {
    setLoading(true);
    setError("");
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="welcome min-h-dvh text-white">
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden">
        <p className="px-6 text-xl leading-[26px] font-bold" style={{ paddingTop: "calc(var(--sat) + 30px)" }}>
          FinTrack
        </p>

        <div aria-hidden="true" className="flex flex-1 flex-col justify-center py-8">
          {EXAMPLES.map((item) => (
            <div
              key={item.name}
              className={`flex w-[300px] items-center gap-3 rounded-[20px] bg-welcome-card py-[13px] pr-4 pl-[13px] text-[15px] text-ink ${item.className}`}
            >
              <span
                className="flex h-[42px] w-[42px] flex-none items-center justify-center rounded-full text-xl"
                style={{ backgroundColor: `color-mix(in srgb, ${item.color} 20%, transparent)` }}
              >
                {item.emoji}
              </span>
              <span className="flex-1 font-semibold whitespace-nowrap">{item.name}</span>
              <span className="font-bold">{rupiah(item.amount)}</span>
            </div>
          ))}
        </div>

        <div className="px-6" style={{ paddingBottom: "calc(var(--sab) + 24px)" }}>
          <h1 className="text-[32px] leading-[38px] font-bold tracking-tight text-balance">Biar tahu uangmu habis ke mana</h1>
          <p className="mt-2.5 text-base leading-[23px] text-hero-soft">
            Catat pengeluaran harian, lalu lihat kategori mana yang paling besar.
          </p>

          {isExpired && !error && (
            <p role="status" className="mt-[18px] rounded-2xl bg-card px-4 py-3 text-sm leading-5 text-ink">
              Kamu keluar otomatis karena 7 hari nggak membuka FinTrack. Catatanmu tetap tersimpan.
            </p>
          )}
          <Alert className="mt-[18px]">{error}</Alert>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={loading}
            className="mt-6 flex h-14 w-full items-center justify-center gap-3 rounded-full bg-white text-base font-semibold text-[#1f1f1f] transition-transform active:scale-[0.98] disabled:opacity-80"
          >
            <GoogleIcon />
            {loading ? "Membuka Google..." : "Masuk dengan Google"}
          </button>
          <p className="mt-3.5 text-center text-[13px] leading-[19px] text-hero-soft">
            Baru pertama kali? Akunmu langsung dibuatkan.
          </p>
          {EMAIL_LOGIN_ENABLED && (
            <button type="button" onClick={() => setEmailOpen(true)} className="mt-1 h-11 w-full text-sm font-semibold">
              Masuk dengan email
            </button>
          )}
        </div>
      </main>

      {EMAIL_LOGIN_ENABLED && (
        <div className="text-ink">
          <EmailSheet open={emailOpen} onClose={() => setEmailOpen(false)} />
        </div>
      )}
    </div>
  );
}

function EmailSheet({ open, onClose }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (signInError) {
        throw new Error(
          signInError.code === "invalid_credentials"
            ? "Email atau password salah."
            : "Kamu belum berhasil masuk. Cek koneksimu, lalu coba lagi."
        );
      }
      await startSession(data.session.access_token);
      // Navigasi penuh: kalau halaman tujuan gagal, form tidak tertinggal dalam keadaan memuat
      window.location.replace(takeReturnTo());
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Masuk dengan email">
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <Alert>{error}</Alert>
        <Field label="Email" id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <PasswordField
          label="Password"
          id="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" disabled={!email.trim() || !password} loading={loading} loadingText="Masuk...">
          Masuk
        </Button>
      </form>
    </BottomSheet>
  );
}
