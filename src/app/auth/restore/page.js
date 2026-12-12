"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Splash from "@/components/ui/Splash";
import { supabase } from "@/lib/supabase";
import { safeNextPath } from "@/lib/session";

// Dibuka oleh src/proxy.js saat user masih aktif (< 7 hari) tapi access token di cookie sudah kedaluwarsa.
// Supabase di browser masih menyimpan refresh token, jadi sesi bisa dipulihkan tanpa login ulang.
function RestoreSession() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const next = safeNextPath(searchParams.get("next"));

    (async () => {
      // getSession() otomatis me-refresh token yang kedaluwarsa
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.access_token) {
        const res = await fetch("/api/auth/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ accessToken: session.access_token }),
        }).catch(() => null);

        if (res?.ok) {
          window.location.replace(next);
          return;
        }
      }

      await supabase.auth.signOut({ scope: "local" }).catch(() => {});
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
      window.location.replace("/login");
    })();
  }, [searchParams]);

  return <Splash>Memulihkan sesi...</Splash>;
}

export default function RestorePage() {
  return (
    <Suspense fallback={<Splash>Memulihkan sesi...</Splash>}>
      <RestoreSession />
    </Suspense>
  );
}
