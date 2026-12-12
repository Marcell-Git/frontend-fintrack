import LoginClient from "@/components/LoginClient";

export default async function LoginPage({ searchParams }) {
  const { expired, gagal } = await searchParams;
  return <LoginClient isExpired={Boolean(expired)} isFailed={Boolean(gagal)} />;
}
