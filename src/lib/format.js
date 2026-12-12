export const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID").format(Number(value) || 0);

export const capitalize = (text) =>
  text ? text.charAt(0).toUpperCase() + text.slice(1) : "";

// "budi.santoso@mail.com" -> "Budi.santoso"
export const displayName = (email) => capitalize(email?.split("@")[0] || "Kamu");

// Username kalau ada; user lama yang belum mengisinya pakai bagian depan email
export const greetingName = (user) => user?.username?.trim() || displayName(user?.email);

export const USERNAME_MAX_LENGTH = 50;

export const rupiah = (value) => `Rp${formatRupiah(value)}`;

const oneDecimal = (n) => String(Math.round(n * 10) / 10).replace(".", ",");

// 946000 -> "946rb", 2140000 -> "2,1jt"
export function compactRupiah(value) {
  const n = Number(value) || 0;
  if (n >= 999_500_000) return `${oneDecimal(n / 1_000_000_000)}M`;
  if (n >= 999_500) return `${oneDecimal(n / 1_000_000)}jt`;
  if (n >= 1000) return `${Math.round(n / 1000)}rb`;
  return String(Math.round(n));
}

export const percent = (value) => `${value.toFixed(1).replace(".", ",")}%`;

export const FALLBACK_COLOR = "#8E8E93";
const DEFAULT_EMOJI = "🗂️";

// Tanda ➕ hitam (bawaan lama kategori "lainnya") tidak terlihat di mode gelap
export const categoryEmoji = (emoji) => (!emoji || emoji === "➕" ? DEFAULT_EMOJI : emoji);
