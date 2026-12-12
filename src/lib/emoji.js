const IS_EMOJI = /\p{Extended_Pictographic}|\p{Regional_Indicator}|⃣/u;

// Emoji terakhir dari teks yang diketik, atau "" kalau tidak ada.
// Segmenter menjaga emoji gabungan (keluarga, bendera) tetap utuh.
export function lastEmoji(text) {
  const graphemes =
    typeof Intl.Segmenter === "function"
      ? [...new Intl.Segmenter("id", { granularity: "grapheme" }).segment(text)].map((s) => s.segment)
      : Array.from(text);
  return graphemes.filter((g) => IS_EMOJI.test(g)).at(-1) || "";
}
