"use client";

import { useEffect, useRef } from "react";
import { CloseIcon } from "./icons";

export default function BottomSheet({ open, onClose, title, leading, children }) {
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Kunci scroll body saat sheet terbuka (perbaikan iOS PWA), lalu kembalikan posisinya
  useEffect(() => {
    if (!open) return;
    const { style } = document.body;
    const scrollY = window.scrollY;
    const opener = document.activeElement;
    const onKeyDown = (e) => e.key === "Escape" && onCloseRef.current();

    Object.assign(style, { overflow: "hidden", position: "fixed", width: "100%", top: `-${scrollY}px` });
    window.addEventListener("keydown", onKeyDown);
    panelRef.current?.focus({ preventScroll: true });

    return () => {
      Object.assign(style, { overflow: "", position: "", width: "", top: "" });
      window.scrollTo(0, scrollY);
      window.removeEventListener("keydown", onKeyDown);
      opener?.focus?.({ preventScroll: true });
    };
  }, [open]);

  return (
    <div
      className={`fixed inset-0 z-[60] bg-[rgba(15,30,22,.55)] transition-opacity duration-300 dark:bg-black/60 ${
        open ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      onClick={onClose}
      inert={!open}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`absolute inset-x-0 bottom-0 mx-auto max-h-[92dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-[28px] bg-sheet px-5 pt-[18px] outline-none transition-transform duration-350 ease-out ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
        style={{ paddingBottom: "calc(var(--sab) + 26px)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3.5">
          {leading}
          <h2 className="min-w-0 flex-1 text-[19px] leading-6 font-bold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-card"
            aria-label="Tutup"
          >
            <CloseIcon />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
