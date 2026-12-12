import { redirect } from "next/navigation";
import CatatClient from "@/components/CatatClient";
import { fetchWithAuth } from "@/lib/api";
import { nowInJakarta } from "@/lib/date";

export default async function CatatPage() {
  const categories = await fetchWithAuth("/api/categories");

  if (!categories) {
    redirect("/login");
  }

  return <CatatClient categories={categories} today={nowInJakarta().today} />;
}
