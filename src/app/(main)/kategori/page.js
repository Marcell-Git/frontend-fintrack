import { redirect } from "next/navigation";
import ManageCategoriesClient from "@/components/ManageCategoriesClient";
import { fetchWithAuth } from "@/lib/api";
import { nowInJakarta, splitDate } from "@/lib/date";

export default async function KategoriPage() {
  const { year, month } = splitDate(nowInJakarta().today);

  const [categories, transactions] = await Promise.all([
    fetchWithAuth("/api/categories"),
    fetchWithAuth(`/api/pengeluaran/user/0/year/${year}/month/${month}`),
  ]);

  if (!categories) {
    redirect("/login");
  }

  // Pemakaian bulan ini per kategori: { makanan: { count, total } }
  const usage = {};
  for (const t of transactions || []) {
    usage[t.kategori] ??= { count: 0, total: 0 };
    usage[t.kategori].count += 1;
    usage[t.kategori].total += Number(t.jumlah) || 0;
  }

  return <ManageCategoriesClient initialCategories={categories} usage={usage} />;
}
