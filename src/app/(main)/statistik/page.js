import { redirect } from "next/navigation";
import StatistikClient from "@/components/StatistikClient";
import { fetchWithAuth } from "@/lib/api";
import { nowInJakarta, shiftMonth, splitDate } from "@/lib/date";
import { sumUntilDay, totalsByMonth } from "@/lib/stats";

export default async function StatistikPage() {
  const { today } = nowInJakarta();

  const [transactions, categories] = await Promise.all([
    fetchWithAuth("/api/pengeluaran/user/0"),
    fetchWithAuth("/api/categories"),
  ]);

  if (!transactions) {
    redirect("/login");
  }

  const previousMonth = shiftMonth(today.slice(0, 7), -1);
  const previous = transactions.filter((t) => t.tanggal.startsWith(previousMonth));

  return (
    <StatistikClient
      totals={totalsByMonth(transactions)}
      previousToDate={sumUntilDay(previous, splitDate(today).day)}
      categories={categories || []}
      today={today}
    />
  );
}
