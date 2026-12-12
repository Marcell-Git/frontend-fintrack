"use client";

import Button from "@/components/ui/Button";

// Ditampilkan saat backend/database sedang bermasalah — sesi user tetap aman, cukup coba lagi.
export default function Error({ reset }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6">
      <h1 className="text-[22px] leading-7 font-bold">Data belum bisa dimuat</h1>
      <p className="mt-2 text-[15px] leading-[22px] text-muted">Server sedang sibuk. Tunggu sebentar, lalu coba lagi.</p>
      <Button onClick={() => reset()} className="mt-6">Coba lagi</Button>
    </div>
  );
}
