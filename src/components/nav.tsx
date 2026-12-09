"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./icons";

const DESKTOP_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/berita", label: "Berita" },
  { href: "/proker", label: "Program Kerja" },
  { href: "/dokumentasi", label: "Dokumentasi" },
  { href: "/profil", label: "Profil" },
];

const BOTTOM_ITEMS: { href: string; label: string; ikon: IconName }[] = [
  { href: "/", label: "Beranda", ikon: "beranda" },
  { href: "/berita", label: "Berita", ikon: "berita" },
  { href: "/dokumentasi", label: "Foto", ikon: "dokumentasi" },
  { href: "/pesan", label: "Pesan", ikon: "pesan" },
  { href: "/profil", label: "Profil", ikon: "profil" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function DesktopNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigasi utama" className="hidden lg:block">
      <ul className="flex items-center gap-1">
        {DESKTOP_ITEMS.map(({ href, label }) => {
          const aktif = isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={aktif ? "page" : undefined}
                className={`inline-flex min-h-11 items-center rounded-2xl px-3 text-sm transition-[background-color,color,transform] duration-300 ease-out hover:-translate-y-0.5 ${
                  aktif
                    ? "bg-ink font-semibold text-paper shadow-sm"
                    : "font-medium text-muted hover:bg-surface/70 hover:text-ink"
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const indeksAktif = Math.max(
    0,
    BOTTOM_ITEMS.findIndex(({ href }) => isActive(pathname, href))
  );

  return (
    <nav
      aria-label="Navigasi bawah"
      className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[calc(0.625rem+env(safe-area-inset-bottom))] lg:hidden"
    >
      <div className="liquid-glass relative mx-auto flex max-w-md items-center rounded-[30px] p-1.5 shadow-[0_14px_36px_rgb(0_0_0/0.16)]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-1.5 left-1.5 w-[calc((100%-0.75rem)/5)] rounded-[24px] bg-white/30 shadow-[inset_0_1px_0_rgb(255_255_255/0.65),inset_0_-1px_0_rgb(255_255_255/0.18),0_6px_18px_rgb(0_0_0/0.10)] backdrop-blur-xl dark:bg-white/10"
          style={{
            transform: `translateX(${indeksAktif * 100}%)`,
            transition: "transform 520ms var(--ease-out)",
            willChange: "transform",
          }}
        />
        {BOTTOM_ITEMS.map(({ href, label, ikon }) => {
          const aktif = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={aktif ? "page" : undefined}
              className={`group relative z-10 flex min-h-[58px] flex-1 flex-col items-center justify-center gap-1 rounded-[24px] text-[11px] transition-[color,transform] duration-300 ease-out active:scale-[0.97] ${
                aktif
                  ? "font-bold text-ink"
                  : "font-medium text-muted hover:text-ink"
              }`}
            >
              <Icon
                name={ikon}
                className={`size-[22px] transition-transform duration-300 ease-out ${aktif ? "scale-110" : "group-hover:scale-[1.04]"}`}
              />
              <span className="leading-none">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
