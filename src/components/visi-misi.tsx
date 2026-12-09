"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { getDb } from "@/lib/firebase";
import { useFilterOrganisasi } from "@/hooks/use-filter-organisasi";
import { pecahParagraf, pecahPoin } from "@/lib/teks";
import type { Organisasi } from "@/lib/types";
import { OrgTag } from "./org-tag";
import { SectionHeading } from "./section-heading";

type VisiMisiItem = {
  jenis: Organisasi;
  visi: string;
  mission: string;
  id: string;
};

function KartuVisiMisi({ item }: { item: VisiMisiItem }) {
  const osis = item.jenis === "OSIS";
  const visi = pecahParagraf(item.visi);
  const misi = pecahPoin(item.mission);

  const warnaTeks = osis ? "text-osis" : "text-mpk";
  const warnaBadge = osis ? "bg-osis/10 text-osis" : "bg-mpk/10 text-mpk";

  return (
    <article className="flex h-full flex-col rounded-[28px] border border-line/80 bg-surface p-6 shadow-soft transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:shadow-lift md:p-8">
      <div className="flex items-center justify-between gap-3">
        <OrgTag jenis={item.jenis} />
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          Visi &amp; Misi
        </span>
      </div>

      <div className="mt-6">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Visi</p>
        {visi.length > 0 ? (
          <div className="mt-3 space-y-3">
            {visi.map((paragraf, i) => (
              <p key={i} className="text-[17px] font-medium leading-relaxed text-ink">
                {paragraf}
              </p>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm leading-relaxed text-muted">Belum diisi.</p>
        )}
      </div>

      <div className="mt-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Misi</p>
        {misi.length > 1 ? (
          <ol className="mt-4 space-y-3.5">
            {misi.map((poin, i) => (
              <li key={i} className="flex gap-3.5">
                <span
                  aria-hidden="true"
                  className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${warnaBadge}`}
                >
                  {i + 1}
                </span>
                <p className="text-[15px] leading-relaxed text-muted">{poin}</p>
              </li>
            ))}
          </ol>
        ) : misi.length === 1 ? (
          <p className="mt-3 text-[15px] leading-relaxed text-muted">{misi[0]}</p>
        ) : (
          <p className="mt-3 text-sm leading-relaxed text-muted">Belum diisi.</p>
        )}
      </div>

      <p className={`mt-auto pt-6 text-xs font-semibold uppercase tracking-[0.14em] ${warnaTeks}`}>
        {osis ? "Ketua OSIS" : "Ketua MPK"}
      </p>
    </article>
  );
}

export function VisiMisi() {
  const [items, setItems] = useState<VisiMisiItem[]>([]);
  const { filter, setFilter, pilihan } = useFilterOrganisasi();

  useEffect(() => {
    const ref = collection(getDb(), "visi-misi");
    const q = query(ref, orderBy("jenis"));

    return onSnapshot(
      q,
      (snap) => {
        setItems(
          snap.docs.map(
            (d) =>
              ({
                id: d.id,
                jenis: d.data().jenis,
                visi: typeof d.data().visi === "string" ? d.data().visi : "",
                mission: typeof d.data().mission === "string" ? d.data().mission : "",
              }) as VisiMisiItem
          )
        );
      },
      (error) => {
        console.error("Gagal memuat visi-misi:", error);
        setItems([]);
      }
    );
  }, []);

  const tampil = useMemo(() => {
    const terfilter = filter === "semua" ? items : items.filter((a) => a.jenis === filter);
    return [...terfilter].sort((a, b) => (a.jenis === "OSIS" ? 0 : 1) - (b.jenis === "OSIS" ? 0 : 1));
  }, [items, filter]);

  return (
    <section
      id="visi-misi"
      aria-labelledby="visi-misi-judul"
      className="relative isolate overflow-hidden border-t border-line/70"
    >
      <div className="reveal wrap flex flex-col py-16 md:py-24">
        <SectionHeading
          id="visi-misi-judul"
          title="Visi & Misi"
          note="Arah dan langkah pengurus OSIS dan MPK periode ini."
          action={
            <div
              role="group"
              aria-label="Filter organisasi"
              className="flex rounded-full border border-line/80 bg-surface/70 p-1 shadow-sm"
            >
              {pilihan.map(({ nilai, label }) => (
                <button
                  key={nilai}
                  type="button"
                  aria-pressed={filter === nilai}
                  onClick={() => setFilter(nilai)}
                  className={`min-h-11 rounded-full px-4 text-sm transition-[background-color,color,transform] duration-300 ease-out ${
                    filter === nilai
                      ? "bg-ink font-semibold text-paper shadow-sm"
                      : "font-medium text-muted hover:bg-paper hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          }
        />

        <div className="mt-8">
          {tampil.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-line bg-surface/60 px-6 py-12 text-center">
              <p className="text-sm font-medium text-ink">Belum ada visi dan misi yang ditampilkan.</p>
              <p className="mt-1 text-sm text-muted">Data bisa ditambah dari panel admin, tab Visi &amp; Misi.</p>
            </div>
          ) : (
            <div
              className={
                tampil.length > 1
                  ? "grid gap-5 lg:grid-cols-2"
                  : "mx-auto grid w-full max-w-3xl gap-5"
              }
            >
              {tampil.map((item) => (
                <KartuVisiMisi key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
