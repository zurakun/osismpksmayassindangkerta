"use client";

import { useEffect, useState } from "react";
import type { Organisasi } from "@/lib/types";

export type FilterOrganisasi = "semua" | Organisasi;

export const FILTER_ORGANISASI: { nilai: FilterOrganisasi; label: string }[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "OSIS", label: "OSIS" },
  { nilai: "MPK", label: "MPK" },
];

// Di layar kecil (< md) pilihan "Semua" disembunyikan dan default langsung OSIS.
// Di desktop tetap mulai dari "Semua".
export function useFilterOrganisasi() {
  const [filter, setFilter] = useState<FilterOrganisasi>("semua");
  const [layarKecil, setLayarKecil] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const perbarui = () => {
      setLayarKecil(mq.matches);
      if (mq.matches) {
        setFilter((sekarang) => (sekarang === "semua" ? "OSIS" : sekarang));
      }
    };

    perbarui();
    mq.addEventListener("change", perbarui);
    return () => mq.removeEventListener("change", perbarui);
  }, []);

  const pilihan = FILTER_ORGANISASI.filter(({ nilai }) => !layarKecil || nilai !== "semua");

  return { filter, setFilter, layarKecil, pilihan };
}
