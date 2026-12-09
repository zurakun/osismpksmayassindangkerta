"use client";

import Link from "next/link";
import { useAksesAnggota } from "@/hooks/use-akses-anggota";

export function SiteFooter() {
  const akses = useAksesAnggota();

  return (
    <footer className="border-t border-line/80 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-10 lg:pb-10">
      <div className="wrap">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="max-w-md text-balance font-display text-2xl font-extrabold leading-[1.1] tracking-[-0.04em] sm:text-3xl">
              Prestasi Kahiji Budaya Juara.
            </p>
            <p className="mt-2 text-sm text-muted">&copy; 2026 OSIS &amp; MPK SMA YAS Sindangkerta</p>
          </div>

          <div className="flex flex-col gap-4 sm:items-end">
            <nav aria-label="Tautan bawah" className="flex flex-wrap gap-x-5 gap-y-2">
              {akses === "anggota" && (
                <Link
                  href="/dokumen"
                  className="text-sm font-medium text-muted transition-colors duration-300 hover:text-ink"
                >
                  Dokumen
                </Link>
              )}
              <Link
                href="/syarat"
                className="text-sm font-medium text-muted transition-colors duration-300 hover:text-ink"
              >
                Syarat dan Ketentuan
              </Link>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
