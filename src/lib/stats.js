import { splitDate } from "./date";

const amount = (t) => Number(t.jumlah) || 0;

export const sum = (transactions) => transactions.reduce((total, t) => total + amount(t), 0);

// Pembanding yang adil untuk bulan berjalan: bulan lalu hanya sampai tanggal yang sama
export const sumUntilDay = (transactions, day) =>
  sum(transactions.filter((t) => splitDate(t.tanggal).day <= day));

// [{ tanggal, kategori, jumlah }] -> { "2026-12": { makanan: 240000 } }
export function totalsByMonth(transactions) {
  const months = {};
  for (const t of transactions) {
    const key = t.tanggal.slice(0, 7);
    months[key] ??= {};
    months[key][t.kategori] = (months[key][t.kategori] || 0) + amount(t);
  }
  return months;
}

export const totalOf = (byCategory = {}) => Object.values(byCategory).reduce((a, b) => a + b, 0);

// Batas atas sumbu grafik: angka bulat terdekat di atas nilai terbesar
export function niceMax(value) {
  if (value <= 0) return 100_000;
  const unit = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 3, 4, 5, 6, 8, 10].find((step) => step * unit >= value) * unit;
}
