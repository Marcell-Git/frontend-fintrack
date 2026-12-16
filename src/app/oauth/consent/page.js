import ConsentClient from "@/components/ConsentClient";

export const metadata = { title: "Izinkan akses - FinTrack" };

// Supabase OAuth 2.1 Server mengarahkan user ke sini (Site URL + Authorization Path) dengan
// ?authorization_id=... saat aplikasi lain (mis. Claude) meminta akses ke akun FinTrack.
export default async function ConsentPage({ searchParams }) {
  const { authorization_id } = await searchParams;
  return <ConsentClient authorizationId={typeof authorization_id === "string" ? authorization_id : ""} />;
}
