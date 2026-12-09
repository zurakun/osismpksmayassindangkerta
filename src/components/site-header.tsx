import Image from "next/image";
import Link from "next/link";
import { LOGO_URL } from "@/config/site";
import { Icon } from "./icons";
import { DesktopNav } from "./nav";
import { ThemeToggle } from "./theme-toggle";

// Dipertahankan agar layout.tsx (metadata Open Graph) tetap bisa mengimpor
// logo dari sini. Sumber aslinya sekarang ada di src/config/site.ts.
export { LOGO_URL };

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 pt-[env(safe-area-inset-top)]">
      <div className="wrap py-2.5">
        <div className="glass flex items-center justify-between gap-3 rounded-[24px] px-2.5 py-2">
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2.5 rounded-2xl px-1.5 transition-colors duration-300 hover:bg-surface/60"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-surface/70 p-1 shadow-sm">
              <Image src={LOGO_URL} alt="" width={32} height={32} className="size-8 object-contain" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-bold sm:text-base">OSIS &amp; MPK</span>
              <span className="block text-[11px] text-muted sm:text-xs">SMA YAS Sindangkerta</span>
            </span>
          </Link>

          <DesktopNav />

          <div className="flex items-center gap-2">
            <Link
              href="/pesan"
              className="hidden min-h-11 items-center gap-2 rounded-2xl bg-osis px-4 text-sm font-semibold text-on-osis shadow-sm transition-[transform,background-color,color] duration-300 ease-out hover:-translate-y-0.5 hover:bg-ink hover:text-paper active:translate-y-0 sm:inline-flex"
            >
              <Icon name="pesan" />
              Kirim pesan
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
