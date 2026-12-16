"use client";

import { useCallback, useEffect, useState } from "react";
import Alert from "@/components/ui/Alert";
import BottomSheet from "@/components/ui/BottomSheet";
import Button from "@/components/ui/Button";
import { supabase } from "@/lib/supabase";

const STEPS = [
  "Buka Claude (claude.ai atau aplikasi Claude), lalu masuk ke Settings → Connectors.",
  "Pilih Add custom connector. Isi nama FinTrack, tempel alamat yang sudah kamu salin, lalu simpan.",
  "Tekan Connect. Kamu dibawa ke FinTrack: masuk dengan akun yang sama seperti di sini.",
  "Periksa akunnya, lalu tekan Izinkan. Selesai, kembali ke Claude.",
];

const EXAMPLES = ["Pengeluaranku bulan ini berapa?", "Bandingkan dengan bulan lalu", "Catat makan siang 25 ribu"];

const fetchGrants = () => supabase.auth.oauth.listGrants().catch((error) => ({ error }));

const formatDate = (iso) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(iso));

// Panduan menyambungkan FinTrack ke Claude (connector MCP) + daftar aplikasi yang sudah diberi izin.
// Izin disimpan Supabase OAuth Server; daftar dan pencabutannya lewat supabase.auth.oauth.
export default function ClaudeConnect({ mcpUrl }) {
  const [copied, setCopied] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [grants, setGrants] = useState(null); // null = memuat
  const [loadError, setLoadError] = useState("");
  const [toRevoke, setToRevoke] = useState(null);
  const [revoking, setRevoking] = useState(false);
  const [revokeError, setRevokeError] = useState("");
  const [notice, setNotice] = useState("");

  // Hasil diterapkan di callback (bukan langsung di effect) supaya tidak ada render beruntun
  const applyGrants = useCallback(({ data, error }) => {
    if (error) {
      setGrants([]);
      setLoadError("Daftar aplikasi belum bisa dimuat. Coba buka lagi halaman ini.");
      return;
    }
    setLoadError("");
    setGrants([...(data || [])].sort((a, b) => b.granted_at.localeCompare(a.granted_at)));
  }, []);

  useEffect(() => {
    let active = true;
    fetchGrants().then((result) => active && applyGrants(result));
    return () => {
      active = false;
    };
  }, [applyGrants]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(mcpUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard ditolak (mis. browser lama): pilih teksnya supaya bisa disalin manual
      const el = document.getElementById("mcp-url");
      if (el) window.getSelection()?.selectAllChildren(el);
    }
  };

  const revoke = async () => {
    setRevoking(true);
    setRevokeError("");
    const { error } = await supabase.auth.oauth.revokeGrant({ clientId: toRevoke.client.id }).catch((e) => ({ error: e }));
    setRevoking(false);
    if (error) {
      setRevokeError("Sambungan belum terputus. Coba lagi.");
      return;
    }
    setNotice(`${toRevoke.client.name || "Aplikasi"} sudah diputus.`);
    setToRevoke(null);
    fetchGrants().then(applyGrants);
  };

  return (
    <>
      <h2 className="mt-[22px] mb-2.5 text-[17px] leading-[22px] font-bold">Hubungkan ke Claude</h2>
      <div className="rounded-[20px] bg-card px-4 py-4">
        <p className="text-sm leading-5 text-muted">
          Tanya atau catat pengeluaran lewat Claude, misalnya “Pengeluaranku bulan ini berapa?”. Tempel alamat ini di Claude:
        </p>
        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-soft py-1.5 pr-1.5 pl-3.5">
          <span id="mcp-url" className="min-w-0 flex-1 font-mono text-[13px] leading-[18px] break-all select-all">
            {mcpUrl}
          </span>
          <button
            type="button"
            onClick={copy}
            aria-live="polite"
            className="h-9 flex-none rounded-full bg-primary px-4 text-sm font-bold text-on-primary"
          >
            {copied ? "Tersalin" : "Salin"}
          </button>
        </div>
        <button type="button" onClick={() => setGuideOpen(true)} className="mt-3 text-sm font-semibold text-primary">
          Lihat cara menghubungkan
        </button>
      </div>

      <h3 className="mt-4 mb-2 text-[15px] leading-5 font-bold">Aplikasi yang terhubung</h3>
      <Alert tone="success" className="mb-2">{notice}</Alert>
      <div className="rounded-[20px] bg-card px-4 py-1">
        {grants === null ? (
          <p className="py-4 text-sm text-muted">Memuat...</p>
        ) : loadError ? (
          <p className="py-4 text-sm text-muted">{loadError}</p>
        ) : grants.length === 0 ? (
          <p className="py-4 text-sm text-muted">Belum ada aplikasi yang terhubung.</p>
        ) : (
          grants.map((g, i) => (
            <div key={g.client.id} className={`flex min-h-[64px] items-center gap-3 py-2.5 ${i ? "border-t border-line" : ""}`}>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold">{g.client.name || "Aplikasi tanpa nama"}</p>
                <p className="text-[13px] text-muted">Terhubung sejak {formatDate(g.granted_at)}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNotice("");
                  setRevokeError("");
                  setToRevoke(g);
                }}
                className="h-9 flex-none rounded-full bg-soft px-4 text-sm font-semibold text-danger"
              >
                Putuskan
              </button>
            </div>
          ))
        )}
      </div>

      <BottomSheet open={guideOpen} onClose={() => setGuideOpen(false)} title="Cara menghubungkan">
        <ol className="mt-2 space-y-3">
          {STEPS.map((step, i) => (
            <li key={step} className="flex gap-3 text-[15px] leading-[21px]">
              <span
                aria-hidden="true"
                className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-primary text-[13px] font-bold text-on-primary"
              >
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-5 text-sm font-semibold">Setelah terhubung, coba tanya:</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {EXAMPLES.map((text) => (
            <li key={text} className="rounded-full bg-soft px-3 py-1.5 text-sm">
              {text}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-5 text-muted">
          Claude bisa melihat dan mencatat pengeluaran, tapi tidak bisa mengubah atau menghapusnya. Sambungan bisa diputus kapan
          saja dari halaman ini.
        </p>
        <Button variant="card" onClick={() => setGuideOpen(false)} className="mt-[18px]">
          Tutup
        </Button>
      </BottomSheet>

      <BottomSheet
        open={Boolean(toRevoke)}
        onClose={() => !revoking && setToRevoke(null)}
        title={`Putuskan ${toRevoke?.client.name || "aplikasi ini"}?`}
      >
        <p className="mt-1 text-sm leading-5 text-muted">
          Aplikasi ini tidak bisa lagi membaca atau mencatat pengeluaranmu. Akses yang sedang berjalan berhenti paling lambat
          dalam 1 jam. Catatanmu tidak terhapus, dan kamu bisa menghubungkannya lagi kapan saja.
        </p>
        <Alert className="mt-3">{revokeError}</Alert>
        <div className="mt-[18px] grid grid-cols-2 gap-2">
          <Button variant="card" onClick={() => setToRevoke(null)} disabled={revoking}>
            Batal
          </Button>
          <Button variant="danger" onClick={revoke} loading={revoking} loadingText="Memutus...">
            Putuskan
          </Button>
        </div>
      </BottomSheet>
    </>
  );
}
