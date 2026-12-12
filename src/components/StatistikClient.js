"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/ui/AppShell";
import { BarsIcon, ChevronDownIcon, TrendDownIcon } from "@/components/ui/icons";
import { capitalize, categoryEmoji, compactRupiah, percent, rupiah } from "@/lib/format";
import { MONTHS, MONTHS_SHORT, shiftMonth, splitDate } from "@/lib/date";
import { niceMax, totalOf } from "@/lib/stats";

const RADIUS = 80;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 3;
const BAR_H = 84;
const TREND_MONTHS = 6;
const MAX_MONTH_OPTIONS = 24;
const NAMED_SLICES = 5; // kategori selebihnya digabung jadi "Lain-lain"
const OTHERS = "__lain-lain";

const monthIndex = (key) => Number(key.slice(5)) - 1;
const monthLabel = (key) => `${MONTHS[monthIndex(key)]} ${key.slice(0, 4)}`;

function mergeTotals(list) {
  const merged = {};
  for (const byCategory of list) {
    for (const [name, value] of Object.entries(byCategory)) merged[name] = (merged[name] || 0) + value;
  }
  return merged;
}

const ranked = (byCategory) =>
  Object.entries(byCategory)
    .filter(([, value]) => value > 0)
    .sort((a, b) => b[1] - a[1]);

export default function StatistikClient({ totals, previousToDate, categories, today }) {
  const currentMonth = today.slice(0, 7);
  const { year, month: currentMonthNumber, day } = splitDate(today);

  const [isYear, setIsYear] = useState(false);
  const [month, setMonth] = useState(currentMonth);
  const [yearMonth, setYearMonth] = useState(currentMonth);
  const [slice, setSlice] = useState(null);

  const emojiOf = useMemo(() => {
    const map = Object.fromEntries(categories.map((c) => [c.name, c.emoji]));
    return (name) => categoryEmoji(map[name]);
  }, [categories]);

  const yearKeys = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);
  const yearTotals = mergeTotals(yearKeys.map((key) => totals[key] || {}));

  // Warna melekat pada kategori (urutan setahun), jadi tidak berubah saat pindah bulan
  const named = ranked(mergeTotals(Object.values(totals))).slice(0, NAMED_SLICES).map(([name]) => name);

  const firstMonth = Object.keys(totals).sort()[0] || currentMonth;
  const monthOptions = [];
  for (let key = currentMonth; monthOptions.length < MAX_MONTH_OPTIONS; key = shiftMonth(key, -1)) {
    monthOptions.push(key);
    if (key <= firstMonth) break;
  }

  const shown = isYear ? yearTotals : totals[month] || {};
  const total = totalOf(shown);
  const list = ranked(shown);

  const slices = named.map((name, i) => ({
    id: name,
    label: capitalize(name),
    value: shown[name] || 0,
    color: `var(--color-chart-${i + 1})`,
  }));
  slices.push({
    id: OTHERS,
    label: "Lain-lain",
    value: total - slices.reduce((sum, s) => sum + s.value, 0),
    color: "var(--color-chart-6)",
  });
  const visibleSlices = slices.filter((s) => s.value > 0);
  const selected = visibleSlices.find((s) => s.id === slice);

  const switchView = (toYear) => {
    setIsYear(toYear);
    setSlice(null);
  };
  const pickMonth = (key) => {
    setMonth(key);
    setSlice(null);
  };

  // Enam bulan terakhir, atau enam bulan yang berakhir di bulan terpilih kalau lebih lama
  const recent = Array.from({ length: TREND_MONTHS }, (_, i) => shiftMonth(currentMonth, i - TREND_MONTHS + 1));
  const monthWindow = recent.includes(month)
    ? recent
    : Array.from({ length: TREND_MONTHS }, (_, i) => shiftMonth(month, i - TREND_MONTHS + 1));

  return (
    <AppShell
      title="Statistik"
      action={
        isYear ? (
          <span className="pr-1 font-semibold">{year}</span>
        ) : (
          <div className="relative flex-none">
            <select
              aria-label="Pilih bulan"
              value={month}
              onChange={(e) => pickMonth(e.target.value)}
              className="h-11 appearance-none rounded-full bg-card pr-[38px] pl-4 text-base font-semibold text-ink"
            >
              {monthOptions.map((key) => (
                <option key={key} value={key}>
                  {MONTHS_SHORT[monthIndex(key)]} {key.slice(0, 4)}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute top-[13px] right-3" />
          </div>
        )
      }
    >
      <div role="group" aria-label="Rentang" className="mt-2.5 grid grid-cols-2 rounded-full bg-soft text-sm font-semibold">
        {[["Bulanan", false], ["Tahunan", true]].map(([label, value]) => (
          <button
            key={label}
            type="button"
            onClick={() => switchView(value)}
            aria-pressed={isYear === value}
            className={`h-11 rounded-full ${isYear === value ? "bg-primary text-on-primary" : ""}`}
          >
            {label}
          </button>
        ))}
      </div>

      <section aria-label="Pengeluaran per kategori" className="mt-3 rounded-[22px] bg-card px-2.5 pt-4 pb-2">
        {total === 0 ? (
          <p className="px-2 pt-1 pb-4 text-sm leading-5 text-muted">
            Belum ada pengeluaran di {isYear ? year : monthLabel(month)}.
          </p>
        ) : (
          <>
            <Donut slices={visibleSlices} total={total} selected={selected} onSelect={setSlice} />
            <div className="mt-2.5 grid grid-cols-2 gap-x-1.5">
              {visibleSlices.map((s) => {
                const isSelected = s.id === selected?.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlice(isSelected ? null : s.id)}
                    aria-pressed={isSelected}
                    className={`flex h-10 min-w-0 items-center gap-2 rounded-[10px] px-2 text-left text-[13px] ${isSelected ? "bg-soft" : ""}`}
                  >
                    <span aria-hidden="true" className="h-[11px] w-[11px] flex-none rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="min-w-0 flex-1 truncate">{s.label}</span>
                    <span className="font-bold">{Math.round((s.value / total) * 100)}%</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </section>

      {isYear ? (
        <YearNote totals={totals} yearKeys={yearKeys} currentMonthNumber={currentMonthNumber} />
      ) : (
        <MonthNote
          total={total}
          isCurrent={month === currentMonth}
          previous={month === currentMonth ? previousToDate : totalOf(totals[shiftMonth(month, -1)])}
          previousKey={shiftMonth(month, -1)}
          day={day}
        />
      )}

      <Trend
        keys={isYear ? yearKeys : monthWindow}
        totals={totals}
        selected={isYear ? yearMonth : month}
        onSelect={isYear ? setYearMonth : pickMonth}
        isYear={isYear}
        currentMonth={currentMonth}
      />

      {list.length > 0 && (
        <section>
          <h2 className="mt-[22px] mb-2 text-[17px] leading-[22px] font-bold">Semua kategori</h2>
          <ul className="rounded-[20px] bg-card px-3.5 py-1">
            {list.map(([name, value], i) => (
              <li key={name} className={`flex h-[54px] items-center gap-3 ${i ? "border-t border-line" : ""}`}>
                <span aria-hidden="true" className="w-[26px] text-center text-[19px]">{emojiOf(name)}</span>
                <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{capitalize(name)}</span>
                <span className="text-[15px] font-bold">{rupiah(value)}</span>
                <span className="w-9 text-right text-[13px] text-muted">{Math.round((value / total) * 100)}%</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </AppShell>
  );
}

function Donut({ slices, total, selected, onSelect }) {
  const lengths = slices.map((s) => (s.value / total) * CIRCUMFERENCE);
  const gap = slices.length > 1 ? GAP : 0;

  return (
    <div className="relative mx-auto h-44 w-44">
      <svg viewBox="0 0 180 180" role="img" aria-label="Pembagian pengeluaran per kategori" className="block h-full w-full -rotate-90">
        {slices.map((s, i) => {
          const start = lengths.slice(0, i).reduce((a, b) => a + b, 0);
          return (
            <circle
              key={s.id}
              cx="90"
              cy="90"
              r={RADIUS}
              fill="none"
              strokeWidth="18"
              strokeDasharray={`${Math.max(lengths[i] - gap, 1)} ${CIRCUMFERENCE}`}
              strokeDashoffset={-(start + gap / 2)}
              onClick={() => onSelect(selected?.id === s.id ? null : s.id)}
              className="cursor-pointer transition-opacity duration-200"
              style={{ stroke: s.color, opacity: selected && selected.id !== s.id ? 0.25 : 1 }}
            >
              <title>{`${s.label}: ${rupiah(s.value)}`}</title>
            </circle>
          );
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center" aria-live="polite">
        <span className="text-lg leading-6 font-bold tracking-tight">{rupiah(selected ? selected.value : total)}</span>
        <span className="max-w-30 truncate text-xs leading-4 text-muted">{selected ? selected.label : "Total keluar"}</span>
      </div>
    </div>
  );
}

function Note({ icon, title, detail }) {
  return (
    <div className="mt-2.5 flex items-center gap-3.5 rounded-[18px] bg-soft px-4 py-3">
      <span className="flex-none text-primary">{icon}</span>
      <div>
        <p className="text-sm leading-[19px] font-bold">{title}</p>
        <p className="text-[13px] leading-[18px] text-muted">{detail}</p>
      </div>
    </div>
  );
}

function MonthNote({ total, previous, previousKey, isCurrent, day }) {
  const previousName = MONTHS[monthIndex(previousKey)];
  if (previous <= 0) {
    return <Note icon={<BarsIcon size={26} />} title="Belum ada pembanding" detail={`Belum ada catatan di ${isCurrent ? "awal " : ""}${previousName}.`} />;
  }
  const diff = total - previous;
  const period = isCurrent ? `${day > 1 ? `1–${day}` : "1"} ${previousName}` : previousName;
  if (diff === 0) return <Note icon={<BarsIcon size={26} />} title="Sama persis" detail={`Pengeluaranmu sama dengan ${period}.`} />;

  return (
    <Note
      icon={<TrendDownIcon className={diff > 0 ? "-scale-y-100" : ""} />}
      title={`${percent((Math.abs(diff) / previous) * 100)} lebih ${diff < 0 ? "hemat" : "boros"}`}
      detail={`${rupiah(Math.abs(diff))} di ${diff < 0 ? "bawah" : "atas"} ${period}`}
    />
  );
}

// Rata-rata hanya dari bulan yang sudah selesai, dihitung sejak bulan pertama ada catatan
function YearNote({ totals, yearKeys, currentMonthNumber }) {
  const finished = yearKeys.slice(0, currentMonthNumber - 1);
  const start = finished.findIndex((key) => totalOf(totals[key]) > 0);
  if (start === -1) {
    return <Note icon={<BarsIcon size={26} />} title="Rata-rata belum ada" detail="Muncul setelah satu bulan penuh tercatat." />;
  }
  const months = finished.slice(start);
  const average = Math.round(months.reduce((sum, key) => sum + totalOf(totals[key]), 0) / months.length);
  return (
    <Note
      icon={<BarsIcon size={26} />}
      title={`Rata-rata ${rupiah(average)} per bulan`}
      detail={`Dari ${months.length} bulan yang sudah selesai`}
    />
  );
}

function Trend({ keys, totals, selected, onSelect, isYear, currentMonth }) {
  const values = keys.map((key) => totalOf(totals[key]));
  const max = niceMax(Math.max(...values));
  const selectedValue = totalOf(totals[selected]);

  return (
    <section>
      <div className="mt-3.5 flex items-baseline justify-between gap-3">
        <h2 className="text-[17px] leading-[22px] font-bold">Tren pengeluaran</h2>
        {isYear && (
          <span className="text-[13px] font-semibold">
            {MONTHS[monthIndex(selected)]} {rupiah(selectedValue)}
          </span>
        )}
      </div>
      <div className="mt-1 flex gap-2">
        <div className="relative h-32 flex-1">
          <div aria-hidden="true" className="absolute inset-x-0 top-[26px] border-y border-t-line border-b-axis" style={{ height: BAR_H }}>
            <div className="mt-[41px] border-t border-line" />
          </div>
          <div className="relative flex h-full">
            {keys.map((key, i) => {
              const isSelected = key === selected;
              const label = `${monthLabel(key)}, ${rupiah(values[i])}`;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSelect(key)}
                  disabled={key > currentMonth}
                  aria-pressed={isSelected}
                  aria-label={label}
                  title={label}
                  className={`flex h-32 min-w-0 flex-1 flex-col items-center justify-end text-[11px] ${isSelected ? "font-bold" : "font-medium text-muted"}`}
                >
                  {isSelected && !isYear && (
                    <span className="mb-1 rounded-lg bg-primary px-[7px] py-0.5 leading-4 font-semibold whitespace-nowrap text-on-primary">
                      Rp{compactRupiah(values[i])}
                    </span>
                  )}
                  <span
                    className={`block rounded-t ${isYear ? "w-3.5" : "w-6"} ${isSelected ? "bg-primary" : "bg-bar"}`}
                    style={{ height: values[i] ? Math.max(Math.round((values[i] / max) * BAR_H), 2) : 0 }}
                  />
                  <span className="h-[18px] leading-[18px]">{MONTHS_SHORT[monthIndex(key)]}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div aria-hidden="true" className="relative w-8 flex-none text-right text-[11px] leading-3.5 text-muted">
          <span className="absolute top-[19px] right-0">{compactRupiah(max)}</span>
          <span className="absolute top-[61px] right-0">{compactRupiah(max / 2)}</span>
          <span className="absolute top-[103px] right-0">0</span>
        </div>
      </div>
    </section>
  );
}
