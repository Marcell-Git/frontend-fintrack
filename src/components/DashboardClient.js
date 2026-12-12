"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SwipeRow from "@/components/SwipeRow";
import CategoryBadge from "@/components/ui/CategoryBadge";
import { BarsIcon, EyeIcon, PlusIcon } from "@/components/ui/icons";
import { capitalize, compactRupiah, greetingName, percent, rupiah } from "@/lib/format";
import { DAYS, DAYS_SHORT, MONTHS, MONTHS_SHORT, addDays, daysInMonth, greetingByHour, splitDate, weekday } from "@/lib/date";
import { sum } from "@/lib/stats";
import { dropJustSaved, getJustSaved } from "@/lib/justSaved";
import { setStored, useStored } from "@/lib/storage";

const HINT_KEY = "fintrack-swipe-hint-done";
const TOAST_MS = 6000;

const titleOf = (t) => t.deskripsi?.trim() || capitalize(t.kategori);
const byNewest = (a, b) => b.tanggal.localeCompare(a.tanggal) || b.id - a.id;

export default function DashboardClient({ user, initialTransactions, categories, previousTotal, today, hour }) {
  const router = useRouter();
  const [added, setAdded] = useState(getJustSaved); // sudah tersimpan, tapi mungkin belum ada di data server
  const [removedIds, setRemovedIds] = useState([]);
  const [pickedDay, setPickedDay] = useState(null);
  const [hidden, setHidden] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [toast, setToast] = useState(null); // { text, undo? }
  const toastTimer = useRef(null);
  const hintDone = useStored(HINT_KEY) === "1";

  const { year, month, day: todayDay } = splitDate(today);
  const transactions = useMemo(() => {
    const known = new Set(initialTransactions.map((t) => t.id));
    const fresh = added.filter((t) => !known.has(t.id) && t.tanggal.startsWith(today.slice(0, 7)));
    return [...initialTransactions, ...fresh].filter((t) => !removedIds.includes(t.id));
  }, [initialTransactions, added, removedIds, today]);
  const total = sum(transactions);

  const categoryMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.name, c])), [categories]);

  const dayTotals = useMemo(() => {
    const totals = {};
    for (const t of transactions) {
      const { day } = splitDate(t.tanggal);
      totals[day] = (totals[day] || 0) + Number(t.jumlah);
    }
    return totals;
  }, [transactions]);

  const visible = useMemo(() => {
    const list = pickedDay ? transactions.filter((t) => splitDate(t.tanggal).day === pickedDay) : transactions;
    return [...list].sort(byNewest);
  }, [transactions, pickedDay]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  // Baru kembali dari Catat: segarkan data di belakang layar (juga untuk Statistik dan Kategori)
  useEffect(() => {
    if (getJustSaved().length) router.refresh();
  }, [router]);

  useEffect(() => dropJustSaved(initialTransactions.map((t) => t.id)), [initialTransactions]);

  const showToast = (next) => {
    clearTimeout(toastTimer.current);
    setToast(next);
    toastTimer.current = setTimeout(() => setToast(null), TOAST_MS);
  };

  const handleDelete = async (item) => {
    setOpenId(null);
    setRemovedIds((ids) => [...ids, item.id]);
    setStored(HINT_KEY, "1");

    const request = fetch(`/api/pengeluaran/${item.id}`, { method: "DELETE" })
      .then((res) => res.ok)
      .catch(() => false);

    // "Urungkan" mencatat ulang transaksi; backend menolak kalau kategorinya sudah dihapus
    const undo = async () => {
      setToast(null);
      if (!(await request)) return;
      const res = await fetch("/api/pengeluaran", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jumlah: item.jumlah,
          kategori: item.kategori,
          deskripsi: item.deskripsi,
          tanggal: item.tanggal,
        }),
      }).catch(() => null);

      if (!res?.ok) {
        showToast({ text: `${titleOf(item)} gagal dikembalikan. Catat ulang lewat tombol Catat.` });
        return;
      }
      const saved = await res.json();
      setAdded((list) => [...list, saved]);
      router.refresh();
    };

    showToast({ text: `${titleOf(item)} dihapus`, undo: categoryMap[item.kategori] ? undo : undefined });

    if (await request) {
      dropJustSaved([item.id]);
      router.refresh();
    } else {
      setRemovedIds((ids) => ids.filter((id) => id !== item.id));
      showToast({ text: `${titleOf(item)} gagal dihapus. Coba lagi.` });
    }
  };

  const yesterday = addDays(today, -1);
  const dateLabel = (tanggal) => {
    const date = tanggal.slice(0, 10);
    if (date === today) return "Hari ini";
    if (date === yesterday) return "Kemarin";
    const d = splitDate(date);
    return `${d.day} ${MONTHS_SHORT[d.month - 1]}`;
  };

  const name = greetingName(user);
  const totalText = hidden ? "Rp••••••" : rupiah(total);

  return (
    <>
      <header className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-soft-strong text-lg font-bold text-primary"
        >
          {name.charAt(0).toUpperCase()}
        </span>
        <h1 className="line-clamp-2 min-w-0 flex-1 text-[17px] leading-[22px] font-bold wrap-anywhere">
          {greetingByHour(hour)}, {name}
        </h1>
        <Link
          href="/catat"
          className="flex h-11 flex-none items-center gap-1.5 rounded-full bg-gold pr-[18px] pl-[13px] text-[15px] font-bold text-on-gold transition-transform active:scale-95"
        >
          <PlusIcon />
          Catat
        </Link>
      </header>

      <section aria-label="Pengeluaran bulan ini" className="hero mt-[18px] rounded-[22px] px-[18px] pt-3.5 pb-5 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-0.5">
            <span className="text-[15px] font-medium">Pengeluaran bulan ini</span>
            <button
              type="button"
              onClick={() => setHidden((v) => !v)}
              aria-pressed={hidden}
              aria-label="Sembunyikan nominal"
              className="flex h-11 w-11 items-center justify-center"
            >
              <EyeIcon off={hidden} />
            </button>
          </div>
          <BarsIcon strokeWidth={3.5} className="text-hero-soft" />
        </div>
        <div className="mt-1 flex items-end justify-between gap-2.5">
          <p className={`font-bold tracking-tight whitespace-nowrap ${totalText.length > 12 ? "text-[28px] leading-9" : "text-4xl leading-[42px]"}`}>
            {totalText}
          </p>
          {previousTotal > 0 && <Comparison total={total} previous={previousTotal} />}
        </div>
      </section>

      <DateStrip
        year={year}
        month={month}
        today={todayDay}
        totals={dayTotals}
        hidden={hidden}
        picked={pickedDay}
        onPick={(day) => {
          setPickedDay(day === pickedDay ? null : day);
          setOpenId(null);
        }}
      />

      <div className="mt-3.5 flex min-h-11 items-center justify-between gap-3">
        <h2 className="text-[17px] leading-[22px] font-bold">
          {pickedDay ? `${DAYS[weekday(year, month, pickedDay)]}, ${pickedDay} ${MONTHS[month - 1]}` : "Transaksi terbaru"}
        </h2>
        {pickedDay ? (
          <button type="button" onClick={() => setPickedDay(null)} className="h-11 text-sm font-semibold text-primary">
            Lihat semua
          </button>
        ) : (
          transactions.length > 0 && (
            <span className="text-[13px] text-muted">
              {hintDone ? `${transactions.length} transaksi` : "Geser ke kiri untuk hapus"}
            </span>
          )
        )}
      </div>

      <div className="overflow-hidden rounded-[20px] bg-card">
        {visible.length === 0 ? (
          <p className="px-[18px] py-[22px] text-sm leading-5 text-muted">
            {pickedDay ? "Tidak ada pengeluaran di tanggal ini." : "Belum ada pengeluaran bulan ini. Ketuk Catat untuk menambah yang pertama."}
          </p>
        ) : (
          <ul>
            {visible.map((item, i) => (
              <li key={item.id}>
                <SwipeRow
                  open={openId === item.id}
                  onOpenChange={(open) => setOpenId(open ? item.id : null)}
                  onDelete={() => handleDelete(item)}
                  deleteLabel={`Hapus ${titleOf(item)}`}
                >
                  <div className={`flex h-[66px] items-center gap-3.5 ${i ? "border-t border-line" : ""}`}>
                    <CategoryBadge emoji={categoryMap[item.kategori]?.emoji} color={categoryMap[item.kategori]?.color} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] leading-5 font-semibold">{titleOf(item)}</p>
                      <p className="truncate text-[13px] leading-[18px] text-muted">{capitalize(item.kategori)}</p>
                    </div>
                    <div className="flex-none text-right">
                      <p className="text-[15px] leading-5 font-bold">{hidden ? "•••" : `-${rupiah(item.jumlah)}`}</p>
                      <p className="text-[13px] leading-[18px] text-muted">{dateLabel(item.tanggal)}</p>
                    </div>
                  </div>
                </SwipeRow>
              </li>
            ))}
          </ul>
        )}
      </div>

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-md px-5" style={{ paddingBottom: "calc(var(--sab) + 128px)" }}>
          <div role="status" className="pointer-events-auto flex min-h-14 items-center gap-2 rounded-[18px] bg-toast py-1.5 pr-2 pl-[18px] text-sm text-on-toast">
            <span className="line-clamp-2 min-w-0 flex-1">{toast.text}</span>
            {toast.undo && (
              <button type="button" onClick={toast.undo} className="h-11 flex-none rounded-xl px-2.5 font-bold text-toast-action">
                Urungkan
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function Comparison({ total, previous }) {
  const diff = ((total - previous) / previous) * 100;
  const up = diff > 0;
  return (
    <div className="flex flex-none flex-col items-end gap-1">
      <span className="flex items-center gap-[5px] rounded-xl bg-hero-pill px-[9px] py-[3px] text-xs leading-[18px] font-semibold">
        <svg width="8" height="7" viewBox="0 0 8 7" aria-hidden="true" className={`fill-hero-soft ${up ? "rotate-180" : ""}`}>
          <path d="M0 0h8L4 7z" />
        </svg>
        <span className="sr-only">{up ? "Naik" : "Turun"}</span>
        {percent(Math.abs(diff))}
      </span>
      <span className="text-xs leading-4 whitespace-nowrap">dari bulan lalu</span>
    </div>
  );
}

function DateStrip({ year, month, today, totals, hidden, picked, onPick }) {
  const stripRef = useRef(null);

  // Mulai dengan hari ini di sisi kanan, supaya hari-hari sebelumnya langsung terlihat
  useEffect(() => {
    const strip = stripRef.current;
    if (strip) strip.scrollLeft = today * 60 + 20 - (strip.clientWidth - 40);
  }, [today]);

  return (
    <div ref={stripRef} role="group" aria-label="Pilih tanggal" className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 py-1">
      {Array.from({ length: daysInMonth(year, month) }, (_, i) => {
        const day = i + 1;
        const spent = totals[day] || 0;
        const disabled = day > today && !spent;
        const selected = day === picked;
        const tone = selected
          ? "bg-primary text-on-primary"
          : disabled
            ? "text-faint"
            : day === today
              ? "bg-soft-strong"
              : "bg-chip";
        return (
          <button
            key={day}
            type="button"
            onClick={() => onPick(day)}
            disabled={disabled}
            aria-pressed={selected}
            aria-label={`${DAYS[weekday(year, month, day)]}, ${day} ${MONTHS[month - 1]}${hidden ? "" : `, ${rupiah(spent)}`}`}
            className={`flex h-[82px] w-[52px] flex-none flex-col items-center justify-center gap-[3px] rounded-[18px] ${tone}`}
          >
            <span className="text-xs leading-[15px]">{DAYS_SHORT[weekday(year, month, day)]}</span>
            <span className="text-[19px] leading-6 font-bold">{day}</span>
            <span className="h-3.5 text-[11px] leading-3.5 font-semibold">
              {disabled ? "" : hidden ? "•••" : compactRupiah(spent)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
