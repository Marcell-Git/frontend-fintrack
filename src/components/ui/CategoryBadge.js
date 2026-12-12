import { categoryEmoji, FALLBACK_COLOR } from "@/lib/format";

const SIZES = { md: "h-[42px] w-[42px] text-[19px]", lg: "h-[52px] w-[52px] text-[25px]" };

// Emoji kategori di atas lingkaran berwarna kategori (kepekatan mengikuti mode terang/gelap)
export default function CategoryBadge({ emoji, color, size = "md" }) {
  return (
    <span
      aria-hidden="true"
      className={`flex flex-none items-center justify-center rounded-full leading-none ${SIZES[size]}`}
      style={{ backgroundColor: `color-mix(in srgb, ${color || FALLBACK_COLOR} var(--tint), transparent)` }}
    >
      {categoryEmoji(emoji)}
    </span>
  );
}
