import { supabase } from "@/lib/supabase";

// Login email hanya jembatan sampai Google aktif di Supabase dan akun lama sudah pindah.
// Ubah ke false untuk menyisakan tombol Google saja.
export const EMAIL_LOGIN_ENABLED = true;

// Tanpa pengecekan ini, provider yang belum aktif membuka halaman error mentah milik Supabase.
async function isGoogleEnabled() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY },
  });
  if (!res.ok) throw new Error("Tidak bisa terhubung. Cek koneksimu, lalu coba lagi.");
  const settings = await res.json();
  return Boolean(settings.external?.google);
}

export async function signInWithGoogle() {
  const enabled = await isGoogleEnabled().catch(() => {
    throw new Error("Tidak bisa terhubung. Cek koneksimu, lalu coba lagi.");
  });
  if (!enabled) throw new Error("Masuk dengan Google belum diaktifkan untuk aplikasi ini.");

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      queryParams: { prompt: "select_account" },
    },
  });
  if (error) throw new Error("Halaman Google tidak bisa dibuka. Coba lagi.");
}

// Setelah Supabase mengenali user: pastikan datanya ada di database, lalu simpan cookie sesi
export async function startSession(accessToken) {
  const registered = await fetch("/api/auth/register", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  }).catch(() => null);
  if (!registered?.ok) throw new Error("Akunmu belum bisa dibuka. Coba lagi sebentar lagi.");

  const saved = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ accessToken }),
  }).catch(() => null);
  if (!saved?.ok) throw new Error("Kamu belum berhasil masuk. Coba lagi.");
}

export async function endSession(scope = "global") {
  await supabase.auth.signOut({ scope }).catch(() => {});
  await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
}
