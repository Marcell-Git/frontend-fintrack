"use client";

import { useEffect } from "react";
import Splash from "@/components/ui/Splash";
import { endSession, startSession } from "@/lib/auth";
import { takeReturnTo } from "@/lib/returnTo";
import { supabase } from "@/lib/supabase";

// Google mengembalikan user ke sini. Supabase menukar kode di URL dengan sesi secara otomatis;
// getSession() menunggu penukaran itu selesai.
export default function AuthCallbackPage() {
  useEffect(() => {
    (async () => {
      const canceled = new URLSearchParams(window.location.search).get("error") === "access_denied";
      try {
        const { data } = await supabase.auth.getSession();
        if (!data.session) throw new Error();
        await startSession(data.session.access_token);
        // Kembali ke halaman yang meminta login (mis. halaman izin OAuth), default beranda
        window.location.replace(takeReturnTo());
      } catch {
        await endSession("local");
        window.location.replace(canceled ? "/login" : "/login?gagal=1");
      }
    })();
  }, []);

  return <Splash>Membuka akunmu...</Splash>;
}
