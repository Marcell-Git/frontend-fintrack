import { safeNextPath } from "@/lib/session";

// Halaman tujuan setelah login (mis. halaman izin OAuth). Disimpan di sessionStorage karena
// login Google keluar-masuk dari situs ini dalam tab yang sama; query string tidak ikut kembali.
const KEY = "fintrack_return_to";

export function rememberReturnTo(path) {
  try {
    sessionStorage.setItem(KEY, safeNextPath(path));
  } catch {}
}

// Ambil sekali lalu hapus; selain path internal selalu jadi "/"
export function takeReturnTo() {
  try {
    const path = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return safeNextPath(path);
  } catch {
    return "/";
  }
}
