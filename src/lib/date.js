export const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
export const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
export const DAYS_SHORT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

// Server berjalan di UTC, jadi "hari ini" dihitung dalam waktu Indonesia (WIB).
// Tanpa ini, catatan sebelum jam 7 pagi dianggap milik hari kemarin.
export function nowInJakarta(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value])
  );
  return { today: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
}

// "2026-12-12" -> { year: 2026, month: 12, day: 12 }
export function splitDate(date) {
  const [year, month, day] = date.slice(0, 10).split("-").map(Number);
  return { year, month, day };
}

export function addDays(date, amount) {
  const { year, month, day } = splitDate(date);
  return new Date(Date.UTC(year, month - 1, day + amount)).toISOString().slice(0, 10);
}

export const weekday = (year, month, day) => new Date(Date.UTC(year, month - 1, day)).getUTCDay();
export const daysInMonth = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();

// "2026-01", -1 -> "2025-12"
export function shiftMonth(key, amount) {
  const [year, month] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 + amount, 1)).toISOString().slice(0, 7);
}

export function greetingByHour(hour) {
  if (hour >= 4 && hour < 11) return "Selamat pagi";
  if (hour >= 11 && hour < 15) return "Selamat siang";
  if (hour >= 15 && hour < 18) return "Selamat sore";
  return "Selamat malam";
}
