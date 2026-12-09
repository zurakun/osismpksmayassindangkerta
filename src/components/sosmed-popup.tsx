"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { LOGO_URL, sosmed } from "@/config/site";
import { TOMBOL_KEDUA } from "./admin/ui";
import { Icon } from "./icons";

const KUNCI_POPUP = "omyassin_sosmed_popup_ditampilkan";

export function SosmedPopup() {
  const [buka, setBuka] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(KUNCI_POPUP)) return;
    const timer = window.setTimeout(() => setBuka(true), 600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!buka) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") tutup();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [buka]);

  function tutup() {
    localStorage.setItem(KUNCI_POPUP, "1");
    setBuka(false);
  }

  if (!buka) return null;

  const tautan = [
    {
      label: "Instagram",
      href: sosmed.instagram || "https://www.instagram.com/osismpk_smayassindangkerta?utm_source=ig_web_button_share_sheet&jplx=ZDNlZDc0MzIxNw==",
      ikon: "instagram" as const,
      kelas: "bg-osis/10 text-osis",
    },
    {
      label: "TikTok",
      href: sosmed.tiktok || "https://www.tiktok.com/@osisyassin?_r=1&_t=ZS-9C3EO1ESmcq",
      ikon: "tiktok" as const,
      kelas: "bg-mpk/10 text-mpk",
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/45 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) tutup();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sosmed-popup-judul"
        className="dialog-panel relative w-full max-w-sm rounded-[28px] border border-line bg-surface p-6 shadow-lift"
      >
        <button
          type="button"
          onClick={tutup}
          aria-label="Tutup"
          autoFocus
          className="absolute right-4 top-4 grid size-10 place-items-center rounded-full border border-line bg-paper text-muted transition-colors duration-300 hover:text-ink"
        >
          <Icon name="tutup" />
        </button>

        <div className="flex flex-col items-center text-center">
          <Image src={LOGO_URL} alt="" width={48} height={48} className="size-12 object-contain" />
          <h2 id="sosmed-popup-judul" className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em]">
            Ikuti media sosial kami
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Kabar kegiatan dan pengumuman terbaru OSIS &amp; MPK juga kami bagikan di sini.
          </p>
        </div>

        <div className="mt-5 space-y-2.5">
          {tautan.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noreferrer"
              onClick={tutup}
              className="flex items-center gap-3 rounded-2xl border border-line bg-paper p-3.5 transition-[transform,border-color,background-color] duration-300 ease-out hover:-translate-y-0.5 hover:border-osis/50 active:scale-[0.99]"
            >
              <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${item.kelas}`}>
                <Icon name={item.ikon} />
              </span>
              <span className="min-w-0 flex-1 text-left">
                <span className="block text-sm font-bold text-ink">{item.label}</span>
                <span className="block truncate text-xs text-muted">Buka {item.label} OSIS &amp; MPK</span>
              </span>
              <Icon name="kanan" className="size-4 shrink-0 text-muted" />
            </a>
          ))}
        </div>

        <button type="button" onClick={tutup} className={`${TOMBOL_KEDUA} mt-4 w-full`}>
          Nanti saja
        </button>
      </div>
    </div>
  );
}
