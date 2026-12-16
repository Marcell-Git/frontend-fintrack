"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Alert from "@/components/ui/Alert";
import AppShell from "@/components/ui/AppShell";
import BottomSheet from "@/components/ui/BottomSheet";
import ClaudeConnect from "@/components/ClaudeConnect";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { ChevronRightIcon, GoogleIcon } from "@/components/ui/icons";
import { endSession } from "@/lib/auth";
import { greetingName, USERNAME_MAX_LENGTH } from "@/lib/format";
import { setStored, useStored } from "@/lib/storage";
import { supabase } from "@/lib/supabase";
import { THEME_STORAGE_KEY } from "@/lib/theme";

const THEMES = [
  ["Terang", "light"],
  ["Gelap", "dark"],
  ["Ikuti HP", null],
];

export default function ProfilClient({ user, mcpUrl }) {
  const router = useRouter();
  const theme = useStored(THEME_STORAGE_KEY);
  const [username, setUsername] = useState(user.username || "");
  const [provider, setProvider] = useState(null);
  const [sheet, setSheet] = useState(null); // "username" | "logout"
  const [input, setInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const meta = data.session?.user.app_metadata;
      if (meta) setProvider((meta.providers || [meta.provider]).includes("google") ? "google" : "email");
    });
  }, []);

  const name = greetingName({ ...user, username });
  const trimmed = input.trim();
  const problem = !trimmed ? "Isi username dulu" : trimmed === username ? "Belum ada yang berubah" : "";

  const openUsername = () => {
    setInput(username);
    setError("");
    setNotice("");
    setSheet("username");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (problem) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      setUsername(data.username || trimmed);
      setNotice("Username sudah disimpan.");
      setSheet(null);
      router.refresh();
    } catch {
      setError("Username belum tersimpan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await endSession();
    window.location.replace("/login");
  };

  const pickTheme = (value) => {
    setStored(THEME_STORAGE_KEY, value);
    window.__fintrackApplyTheme?.();
  };

  return (
    <AppShell title="Akun">
      <section aria-label="Profil" className="hero mt-2.5 flex items-center gap-3.5 rounded-[22px] px-[18px] py-5 text-white">
        <span
          aria-hidden="true"
          className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-[#dce8d2] text-[23px] font-bold text-[#143c2d]"
        >
          {name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[19px] leading-[25px] font-bold">{name}</p>
          <p className="truncate text-sm leading-5 text-hero-soft">{user.email}</p>
        </div>
      </section>

      <Alert tone="success" className="mt-3">{notice}</Alert>

      <div className="mt-3.5 rounded-[20px] bg-card px-4 py-1">
        <button type="button" onClick={openUsername} className="flex h-[58px] w-full items-center gap-2.5 text-left">
          <span className="flex-none text-[15px] font-semibold">Username</span>
          <span className="min-w-0 flex-1 truncate text-right text-sm text-muted">{username || "Belum diisi"}</span>
          <ChevronRightIcon className="flex-none text-muted" />
        </button>
        <div className="flex h-[58px] items-center gap-2.5 border-t border-line">
          <span className="flex-1 text-[15px] font-semibold">Masuk dengan</span>
          {provider === "google" && <GoogleIcon size={18} />}
          <span className="text-sm text-muted">{provider === "google" ? "Google" : provider === "email" ? "Email" : ""}</span>
        </div>
      </div>

      <h2 className="mt-[22px] mb-2.5 text-[17px] leading-[22px] font-bold">Tampilan</h2>
      <div role="group" aria-label="Tampilan" className="grid grid-cols-3 rounded-full bg-soft text-sm font-semibold">
        {THEMES.map(([label, value]) => (
          <button
            key={label}
            type="button"
            onClick={() => pickTheme(value)}
            aria-pressed={theme === value}
            className={`h-11 rounded-full ${theme === value ? "bg-primary text-on-primary" : ""}`}
          >
            {label}
          </button>
        ))}
      </div>

      <ClaudeConnect mcpUrl={mcpUrl} />

      <button
        type="button"
        onClick={() => setSheet("logout")}
        className="mt-[26px] h-[52px] w-full rounded-[20px] bg-card text-[15px] font-bold text-danger"
      >
        Keluar dari akun
      </button>

      <BottomSheet open={sheet === "username"} onClose={() => !saving && setSheet(null)} title="Ubah username">
        <form onSubmit={handleSave}>
          <p className="mt-1 mb-4 text-sm leading-5 text-muted">Dipakai untuk menyapa kamu di Beranda.</p>
          <Field
            label="Username"
            id="username"
            type="text"
            autoComplete="nickname"
            placeholder="Nama panggilanmu"
            maxLength={USERNAME_MAX_LENGTH}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            error={error}
          />
          <Button type="submit" disabled={Boolean(problem)} loading={saving} loadingText="Menyimpan..." className="mt-[18px]">
            {problem || "Simpan username"}
          </Button>
        </form>
      </BottomSheet>

      <BottomSheet open={sheet === "logout"} onClose={() => !loggingOut && setSheet(null)} title="Keluar dari akun?">
        <p className="mt-1 text-sm leading-5 text-muted">
          Catatanmu tetap tersimpan dan bisa dibuka lagi setelah masuk dengan akun yang sama.
        </p>
        <div className="mt-[18px] grid grid-cols-2 gap-2">
          <Button variant="card" onClick={() => setSheet(null)} disabled={loggingOut}>Batal</Button>
          <Button variant="danger" onClick={handleLogout} loading={loggingOut} loadingText="Keluar...">Keluar</Button>
        </div>
      </BottomSheet>
    </AppShell>
  );
}
