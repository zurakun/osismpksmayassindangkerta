"use client";

import { useState } from "react";
import { PesanForm } from "./pesan-form";
import { RuangObrolan } from "./ruang-obrolan";

type Tab = "aspirasi" | "obrolan";

const PILIHAN: { nilai: Tab; label: string }[] = [
  { nilai: "aspirasi", label: "Aspirasi Anonim" },
  { nilai: "obrolan", label: "Ruang Obrolan" },
];

export function TabPesan() {
  const [tab, setTab] = useState<Tab>("aspirasi");

  return (
    <div>
      <div
        role="group"
        aria-label="Pilih jenis pesan"
        className="inline-flex rounded-full border border-line/80 bg-surface/70 p-1 shadow-sm"
      >
        {PILIHAN.map(({ nilai, label }) => (
          <button
            key={nilai}
            type="button"
            aria-pressed={tab === nilai}
            onClick={() => setTab(nilai)}
            className={`min-h-11 rounded-full px-4 text-sm transition-[background-color,color,transform] duration-300 ease-out ${
              tab === nilai
                ? "bg-ink font-semibold text-paper shadow-sm"
                : "font-medium text-muted hover:bg-paper hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "aspirasi" ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
          <div className="reveal">
            <PesanForm />
          </div>

          <aside className="reveal rounded-[28px] border border-line/80 bg-surface/60 p-5 text-sm leading-relaxed text-muted lg:sticky lg:top-24">
            <h2 className="font-display text-xl font-extrabold tracking-[-0.03em] text-ink">Sebelum kirim</h2>
            <ul className="mt-3 space-y-3">
              <li>Pesan dibaca pengurus, bukan ditampilkan publik.</li>
              <li>Nama dan akunmu tidak ikut terkirim.</li>
              <li>Batas satu pesan tiap 3 menit supaya tidak spam.</li>
              <li>Untuk hal mendesak, tetap hubungi pengurus langsung.</li>
            </ul>
          </aside>
        </div>
      ) : (
        <div className="mt-6 max-w-3xl">
          <RuangObrolan />
        </div>
      )}
    </div>
  );
}
