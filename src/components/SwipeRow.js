"use client";

import { useRef, useState } from "react";
import { TrashIcon } from "@/components/ui/icons";

const OPEN_X = -76; // lebar area tombol sampah
const MAX_X = -96;

// Baris yang digeser ke kiri untuk memunculkan tombol sampah.
// touch-action pan-y: geser mendatar ditangani di sini, gulir ke atas/bawah tetap oleh browser.
export default function SwipeRow({ open, onOpenChange, onDelete, deleteLabel, children }) {
  const gesture = useRef(null);
  const [dragX, setDragX] = useState(null); // null = tidak sedang digeser

  const x = dragX ?? (open ? OPEN_X : 0);
  // Lingkaran membesar mengikuti geseran, tanpa terpotong tepi baris
  const scale = Math.max(0, Math.min(1, (-x - 17) / 46));
  const transition = dragX === null ? "transform .28s cubic-bezier(.25,.9,.3,1)" : "none";

  const handleDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    gesture.current = { startX: e.clientX, startY: e.clientY, from: open ? OPEN_X : 0, x: 0, active: false };
  };

  const handleMove = (e) => {
    const g = gesture.current;
    if (!g) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    if (!g.active) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
      g.active = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    g.x = Math.max(MAX_X, Math.min(0, g.from + dx));
    setDragX(g.x);
  };

  const handleEnd = () => {
    const g = gesture.current;
    if (!g) return;
    gesture.current = null;
    setDragX(null);
    // Ketukan biasa atau geseran pendek = tutup
    onOpenChange(g.active && g.x < (g.from ? -50 : -30));
  };

  return (
    <div className="relative overflow-hidden">
      <button
        type="button"
        onClick={() => open && onDelete()}
        onFocus={() => onOpenChange(true)}
        aria-label={deleteLabel}
        className="absolute inset-y-0 right-0 flex w-[76px] items-center justify-center -outline-offset-4"
      >
        <span
          className="flex h-[46px] w-[46px] origin-right items-center justify-center rounded-full bg-danger-fill text-white"
          style={{ transform: `scale(${scale})`, transition }}
        >
          <TrashIcon />
        </span>
      </button>
      <div
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleEnd}
        onPointerCancel={handleEnd}
        onPointerLeave={() => !gesture.current?.active && (gesture.current = null)}
        className="relative cursor-grab touch-pan-y bg-card px-3.5 select-none active:cursor-grabbing"
        style={{ transform: `translateX(${x}px)`, transition }}
      >
        {children}
      </div>
    </div>
  );
}
