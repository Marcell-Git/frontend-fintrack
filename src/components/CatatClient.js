"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { inputClass } from "@/components/ui/Field";
import { BackspaceIcon, CalendarIcon, CloseIcon } from "@/components/ui/icons";
import { capitalize, categoryEmoji, rupiah } from "@/lib/format";
import { MONTHS_SHORT, addDays, splitDate } from "@/lib/date";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "000", "0"];
const MAX_DIGITS = 9;

const optionClass = (selected) =>
  selected ? "bg-soft shadow-[inset_0_0_0_2px_var(--color-primary)]" : "bg-card";

export default function CatatClient({ categories, today }) {
  const router = useRouter();
  const [digits, setDigits] = useState("");
  const [category, setCategory] = useState(null);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(today);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const yesterday = addDays(today, -1);
  const isOther = date !== today && date !== yesterday;
  const { day, month } = splitDate(date);

  const push = (key) => setDigits((d) => (d + key).replace(/^0+/, "").slice(0, MAX_DIGITS));
  const pop = () => setDigits((d) => d.slice(0, -1));

  // Di laptop, angka bisa langsung diketik
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^\d$/.test(e.key)) push(e.key);
      else if (e.key === "Backspace") pop();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/pengeluaran", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jumlah: digits, kategori: category, deskripsi: note.trim(), tanggal: date }),
      });
      if (!res.ok) throw new Error();
      router.push("/");
      router.refresh();
    } catch {
      setError("Pengeluaran belum tersimpan. Cek koneksimu, lalu coba lagi.");
      setSaving(false);
    }
  };

  return (
    <main
      className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-page px-5"
      style={{ paddingTop: "calc(var(--sat) + 18px)" }}
    >
      <header className="flex items-center justify-between">
        <h1 className="text-[22px] leading-7 font-bold">Catat pengeluaran</h1>
        <Link href="/" aria-label="Tutup" className="flex h-11 w-11 items-center justify-center rounded-full bg-card">
          <CloseIcon />
        </Link>
      </header>

      <section aria-label="Jumlah" className="hero mt-3.5 rounded-[22px] px-[18px] pt-4 pb-[18px] text-white">
        <p className="text-[15px] leading-5 font-medium">Jumlah</p>
        <p aria-live="polite" className={`mt-1 text-[40px] leading-[48px] font-bold tracking-tight whitespace-nowrap ${digits ? "" : "text-[#a9c4b4]"}`}>
          {rupiah(digits)}
        </p>
      </section>

      {categories.length === 0 ? (
        <Link href="/kategori" className="mt-3.5 rounded-2xl bg-card px-4 py-5 text-[15px] font-semibold text-primary">
          Belum ada kategori. Buat kategori dulu
        </Link>
      ) : (
        // Sisanya digulir; baris berikutnya sengaja mengintip. Di layar pendek cukup satu baris.
        <div role="group" aria-label="Kategori" className="no-scrollbar mt-3.5 grid max-h-[178px] flex-none [@media(max-height:760px)]:max-h-[98px] grid-cols-4 gap-2 overflow-y-auto">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.name === category ? null : c.name)}
              aria-pressed={c.name === category}
              className={`flex h-[72px] min-w-0 flex-col items-center justify-center gap-[5px] rounded-2xl px-1 text-xs leading-[15px] font-semibold -outline-offset-2 ${optionClass(c.name === category)}`}
            >
              <span aria-hidden="true" className="text-[21px] leading-[26px]">{categoryEmoji(c.emoji)}</span>
              <span className="w-full truncate text-center">{capitalize(c.name)}</span>
            </button>
          ))}
        </div>
      )}

      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        aria-label="Keterangan, boleh dikosongkan"
        placeholder="Keterangan (boleh kosong)"
        className={`mt-3 flex-none ${inputClass(false)}`}
      />

      <div role="group" aria-label="Tanggal" className="mt-2.5 grid grid-cols-3 gap-2 text-sm font-semibold">
        <button type="button" onClick={() => setDate(today)} aria-pressed={date === today} className={`h-11 rounded-[14px] ${optionClass(date === today)}`}>
          Hari ini
        </button>
        <button type="button" onClick={() => setDate(yesterday)} aria-pressed={date === yesterday} className={`h-11 rounded-[14px] ${optionClass(date === yesterday)}`}>
          Kemarin
        </button>
        <div className={`relative flex h-11 items-center justify-center gap-1.5 rounded-[14px] focus-within:outline-2 focus-within:outline-offset-2 ${optionClass(isOther)}`}>
          <CalendarIcon />
          {isOther ? `${day} ${MONTHS_SHORT[month - 1]}` : "Tanggal"}
          <input
            type="date"
            aria-label="Pilih tanggal lain"
            max={today}
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            onClick={(e) => {
              try {
                e.currentTarget.showPicker();
              } catch {}
            }}
            className="absolute inset-0 h-full w-full cursor-pointer text-base opacity-0"
          />
        </div>
      </div>

      <div className="mt-auto grid grid-cols-3 gap-1 pt-3">
        {KEYS.map((key) => (
          <button key={key} type="button" onClick={() => push(key)} className="h-[clamp(42px,6dvh,50px)] rounded-[14px] text-2xl font-semibold active:bg-soft">
            {key}
          </button>
        ))}
        <button
          type="button"
          onClick={pop}
          aria-label="Hapus angka terakhir"
          className="flex h-[clamp(42px,6dvh,50px)] items-center justify-center rounded-[14px] active:bg-soft"
        >
          <BackspaceIcon />
        </button>
      </div>

      {/* Menempel di bawah supaya tombol simpan selalu terlihat di layar pendek */}
      <div className="sticky bottom-0 -mx-5 bg-page px-5 pt-3" style={{ paddingBottom: "calc(var(--sab) + 24px)" }}>
        <Alert className="mb-3">{error}</Alert>
        <Button onClick={handleSave} disabled={!digits || !category} loading={saving} loadingText="Menyimpan...">
          {!digits ? "Isi jumlahnya dulu" : !category ? "Pilih kategori dulu" : "Simpan pengeluaran"}
        </Button>
      </div>
    </main>
  );
}
