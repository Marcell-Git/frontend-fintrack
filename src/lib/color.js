const SATURATION = 0.72;
const LIGHTNESS = 0.52;

// Hue 0–359 -> #RRGGBB. Terang-gelap dikunci supaya setiap warna tetap jelas di daftar.
export function hueToHex(hue) {
  const a = SATURATION * Math.min(LIGHTNESS, 1 - LIGHTNESS);
  const channel = (n) => {
    const k = (n + hue / 30) % 12;
    const value = LIGHTNESS - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * value).toString(16).padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`.toUpperCase();
}

export function hexToHue(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  if (!delta) return 0;
  const sector = max === r ? (g - b) / delta + 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return Math.round((sector * 60) % 360) % 360;
}

export const HUE_TRACK = `linear-gradient(to right, ${Array.from({ length: 13 }, (_, i) => hueToHex((i * 30) % 360)).join(", ")})`;
