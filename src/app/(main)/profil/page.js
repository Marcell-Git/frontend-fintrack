import { redirect } from "next/navigation";
import ProfilClient from "@/components/ProfilClient";
import { fetchWithAuth } from "@/lib/api";

// Alamat connector MCP untuk Claude = backend + /mcp (lihat backend src/modules/mcp)
const MCP_URL = `${(process.env.BACKEND_API_URL || "https://backend-fintrack-gules.vercel.app").replace(/\/+$/, "")}/mcp`;

export default async function ProfilPage() {
  const user = await fetchWithAuth("/api/auth/me");

  if (!user) {
    redirect("/login");
  }

  return (
    <ProfilClient user={user} mcpUrl={MCP_URL} />
  );
}
