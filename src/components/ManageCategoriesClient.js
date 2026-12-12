"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Alert from "@/components/ui/Alert";
import AppShell from "@/components/ui/AppShell";
import BottomSheet from "@/components/ui/BottomSheet";
import Button from "@/components/ui/Button";
import CategoryBadge from "@/components/ui/CategoryBadge";
import { inputClass, labelClass } from "@/components/ui/Field";
import { ChevronRightIcon, PlusIcon } from "@/components/ui/icons";
import { HUE_TRACK, hexToHue, hueToHex } from "@/lib/color";
import { lastEmoji } from "@/lib/emoji";
import { capitalize, rupiah } from "@/lib/format";

const COLORS = [
  ["#FF3B30", "Merah"],
  ["#FF9500", "Oranye"],
  ["#A2845E", "Cokelat"],
  ["#34C759", "Hijau"],
  ["#007AFF", "Biru"],
  ["#5856D6", "Nila"],
  ["#AF52DE", "Ungu"],
  ["#8E8E93", "Abu-abu"],
];
const EMPTY_FORM = { name: "", emoji: "", color: "#34C759" };
const MAX_EMOJI_LENGTH = 10; // batas kolom emoji di database

const EMOJI_HELP = "Ketuk kolom emoji, lalu pilih dari keyboard emoji HP-mu.";
const SELECTED_RING = "shadow-[0_0_0_3px_var(--color-sheet),0_0_0_5px_var(--color-primary)]";

async function request(url, method, body) {
  const res = await fetch(url, {
    method,
    ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  }).catch(() => null);
  if (!res) throw new Error("Tidak bisa terhubung. Cek koneksimu, lalu coba lagi.");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Kategori belum tersimpan. Coba lagi.");
  return data;
}

export default function ManageCategoriesClient({ initialCategories, usage }) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [emojiError, setEmojiError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const update = (changes) => setForm((f) => ({ ...f, ...changes }));

  const openForm = (category) => {
    setEditing(category);
    setForm(category ? { name: capitalize(category.name), emoji: category.emoji, color: category.color.toUpperCase() } : EMPTY_FORM);
    setEmojiError("");
    setConfirming(false);
    setError("");
    setOpen(true);
  };

  const handleEmoji = (text) => {
    const emoji = lastEmoji(text);
    if (text && !emoji) setEmojiError("Kolom ini hanya bisa diisi emoji.");
    else if (emoji.length > MAX_EMOJI_LENGTH) setEmojiError("Emoji ini terlalu panjang untuk disimpan. Pilih yang lain.");
    else {
      setEmojiError("");
      update({ emoji });
    }
  };

  const name = form.name.trim();
  const isDuplicate = categories.some((c) => c.id !== editing?.id && c.name.toLowerCase() === name.toLowerCase());
  const problem = !name ? "Isi namanya dulu" : isDuplicate ? "Nama ini sudah dipakai" : !form.emoji ? "Isi emojinya dulu" : "";

  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (problem) return;
    run(async () => {
      // Nama yang tidak diubah dikirim apa adanya, supaya huruf besar/kecilnya tetap cocok dengan transaksi lama
      const unchanged = editing && name === capitalize(editing.name);
      const payload = { name: unchanged ? editing.name : name, emoji: form.emoji, color: form.color };
      const saved = editing
        ? await request(`/api/categories/${editing.id}`, "PUT", payload)
        : await request("/api/categories", "POST", payload);
      setCategories((list) => (editing ? list.map((c) => (c.id === saved.id ? saved : c)) : [...list, saved]));
    });
  };

  const handleDelete = () =>
    run(async () => {
      await request(`/api/categories/${editing.id}`, "DELETE");
      setCategories((list) => list.filter((c) => c.id !== editing.id));
    });

  const isPreset = COLORS.some(([hex]) => hex === form.color);

  return (
    <AppShell
      title="Kategori"
      action={
        <button
          type="button"
          onClick={() => openForm(null)}
          className="flex h-11 flex-none items-center gap-1.5 rounded-full bg-soft pr-[18px] pl-[13px] text-[15px] font-bold text-primary"
        >
          <PlusIcon />
          Tambah
        </button>
      }
    >
      <p className="mt-2 mb-3 text-sm leading-5 text-muted">
        {categories.length ? "Ketuk kategori untuk mengubahnya." : "Belum ada kategori. Ketuk Tambah untuk membuat yang pertama."}
      </p>

      {categories.length > 0 && (
        <ul className="overflow-hidden rounded-[20px] bg-card px-3.5 py-1">
          {categories.map((c, i) => {
            const used = usage[c.name];
            return (
              <li key={c.id} className={i ? "border-t border-line" : ""}>
                <button type="button" onClick={() => openForm(c)} className="flex h-16 w-full items-center gap-3.5 text-left -outline-offset-2">
                  <CategoryBadge emoji={c.emoji} color={c.color} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] leading-5 font-semibold">{capitalize(c.name)}</span>
                    <span className="block text-[13px] leading-[18px] text-muted">
                      {used ? `${used.count} transaksi bulan ini` : "Belum dipakai bulan ini"}
                    </span>
                  </span>
                  <span className="text-[15px] font-bold">{rupiah(used?.total)}</span>
                  <ChevronRightIcon className="flex-none text-muted" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <BottomSheet
        open={open}
        onClose={() => !busy && setOpen(false)}
        title={editing ? "Ubah kategori" : "Kategori baru"}
        leading={<CategoryBadge emoji={form.emoji || "🏷️"} color={form.color} size="lg" />}
      >
        <form onSubmit={handleSubmit}>
          <div className="mt-[18px] grid grid-cols-[76px_minmax(0,1fr)] gap-x-2.5 gap-y-1.5">
            <label htmlFor="emoji" className={labelClass}>Emoji</label>
            <label htmlFor="nama" className={labelClass}>Nama</label>
            <input
              id="emoji"
              type="text"
              autoComplete="off"
              aria-describedby="emoji-info"
              placeholder="Isi"
              value={form.emoji}
              onChange={(e) => handleEmoji(e.target.value)}
              className={`${inputClass(false)} px-0! text-center ${form.emoji ? "text-2xl!" : ""}`}
            />
            <input
              id="nama"
              type="text"
              maxLength={100}
              placeholder="Misalnya jajan anak"
              value={form.name}
              onChange={(e) => update({ name: e.target.value })}
              className={inputClass(false)}
            />
          </div>
          <p id="emoji-info" aria-live="polite" className={`mt-2 text-[13px] leading-[18px] ${emojiError ? "text-danger" : "text-muted"}`}>
            {emojiError || EMOJI_HELP}
          </p>

          <p className={`mt-3.5 ${labelClass}`}>Warna</p>
          <div role="group" aria-label="Warna" className="-mx-1 mt-0.5 grid grid-cols-8">
            {COLORS.map(([hex, label]) => (
              <button
                key={hex}
                type="button"
                onClick={() => update({ color: hex })}
                aria-label={label}
                aria-pressed={hex === form.color}
                className="flex h-11 items-center justify-center"
              >
                <span className={`h-7 w-7 rounded-full ${hex === form.color ? SELECTED_RING : ""}`} style={{ backgroundColor: hex }} />
              </button>
            ))}
          </div>
          <div className="mt-1.5 flex items-center gap-3">
            <span
              aria-hidden="true"
              className={`ml-1 h-7 w-7 flex-none rounded-full ${isPreset ? "" : SELECTED_RING}`}
              style={{ backgroundColor: form.color }}
            />
            <input
              type="range"
              min="0"
              max="359"
              aria-label="Geser untuk warna lain"
              value={hexToHue(form.color)}
              onChange={(e) => update({ color: hueToHex(Number(e.target.value)) })}
              className="hue-slider h-11 min-w-0 flex-1"
              style={{ "--hue-track": HUE_TRACK }}
            />
          </div>

          <Alert className="mt-3.5">{error}</Alert>

          {confirming ? (
            <div className="mt-3.5 rounded-[18px] bg-danger-soft px-4 pt-3.5 pb-4">
              <p className="text-[15px] leading-5 font-bold">Hapus kategori {capitalize(editing?.name)}?</p>
              <p className="mt-0.5 text-[13px] leading-[18px]">Transaksi lama tetap tersimpan.</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button variant="card" onClick={() => setConfirming(false)} disabled={busy}>Batal</Button>
                <Button variant="danger" onClick={handleDelete} loading={busy} loadingText="Menghapus...">Hapus kategori</Button>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-1">
              <Button type="submit" disabled={Boolean(problem)} loading={busy} loadingText="Menyimpan...">
                {problem || (editing ? "Simpan perubahan" : "Tambah kategori")}
              </Button>
              {editing && (
                <button type="button" onClick={() => setConfirming(true)} disabled={busy} className="h-[46px] text-[15px] font-semibold text-danger">
                  Hapus kategori
                </button>
              )}
            </div>
          )}
        </form>
      </BottomSheet>
    </AppShell>
  );
}
