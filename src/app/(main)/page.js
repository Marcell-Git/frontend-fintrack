import { redirect } from "next/navigation";
import DashboardClient from "@/components/DashboardClient";
import { fetchWithAuth } from "@/lib/api";
import { nowInJakarta, shiftMonth, splitDate } from "@/lib/date";
import { sumUntilDay } from "@/lib/stats";

const monthEndpoint = (key) => {
  const [year, month] = key.split("-").map(Number);
  return `/api/pengeluaran/user/0/year/${year}/month/${month}`;
};

export default async function Home() {
  const { today, hour } = nowInJakarta();
  const month = today.slice(0, 7);

  const [transactions, previous, user, categories] = await Promise.all([
    fetchWithAuth(monthEndpoint(month)),
    fetchWithAuth(monthEndpoint(shiftMonth(month, -1))),
    fetchWithAuth("/api/auth/me"),
    fetchWithAuth("/api/categories"),
  ]);

  // null = sesi tidak valid
  if (!transactions || !user) {
    redirect("/login");
  }

  return (
    <DashboardClient
      user={user}
      initialTransactions={transactions}
      categories={categories || []}
      previousTotal={sumUntilDay(previous || [], splitDate(today).day)}
      today={today}
      hour={hour}
    />
  );
}
