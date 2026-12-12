"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeIcon, ChartIcon, TagIcon, UserIcon } from "./icons";

const TABS = [
  { href: "/", label: "Beranda", Icon: HomeIcon },
  { href: "/statistik", label: "Statistik", Icon: ChartIcon },
  { href: "/kategori", label: "Kategori", Icon: TagIcon },
  { href: "/profil", label: "Akun", Icon: UserIcon },
];

// Bar dengan lekukan yang bergeser ke tab aktif; ikon aktif menonjol di dalam lekukan.
export default function BottomNav() {
  const pathname = usePathname();
  const active = Math.max(TABS.findIndex(({ href }) => (href === "/" ? pathname === "/" : pathname.startsWith(href))), 0);
  const ActiveIcon = TABS[active].Icon;

  // Penanda selebar satu tab, digeser kelipatan lebarnya sendiri
  const marker = {
    className: "absolute top-0 left-0 h-full w-1/4 transition-transform duration-350 ease-[cubic-bezier(.3,.8,.3,1)]",
    style: { transform: `translateX(${active * 100}%)` },
  };

  return (
    <nav aria-label="Menu utama" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-34 bg-linear-to-b from-transparent to-page to-55%" />

      <div className="relative px-3" style={{ paddingBottom: "max(14px, var(--sab))" }}>
        <div className="pointer-events-auto relative h-[74px]">
          <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-t-[16px] rounded-b-[24px]">
            <div className="absolute inset-y-0 right-[19px] left-[19px]">
              <div {...marker}>
                <svg width="1200" height="74" viewBox="-200 0 1200 74" className="absolute top-0 left-1/2 max-w-none -translate-x-1/2 fill-nav">
                  <path d="M-200 0H356.13A10 10 0 0 1 365.88 7.78A35 35 0 0 0 434.12 7.78A10 10 0 0 1 443.87 0H1000V74H-200Z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="absolute inset-y-0 right-[19px] left-[19px]">
            <div aria-hidden="true" {...marker}>
              <span className="absolute -top-[29px] left-1/2 flex h-[58px] w-[58px] -translate-x-1/2 items-center justify-center rounded-full bg-nav text-[#e6f2da]">
                <ActiveIcon size={30} tone="#5E9377" />
              </span>
            </div>

            <ul className="relative grid h-full grid-cols-4">
              {TABS.map(({ href, label, Icon }, i) => {
                const isActive = i === active;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex h-full flex-col items-center gap-2 pt-3.5 text-xs leading-4 ${
                        isActive ? "font-bold text-white" : "font-medium text-nav-muted"
                      }`}
                    >
                      <span className={`transition-opacity ${isActive ? "opacity-0" : ""}`}>
                        <Icon size={22} />
                      </span>
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
}
