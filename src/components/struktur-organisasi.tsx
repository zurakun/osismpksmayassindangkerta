"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { mediaUrl } from "@/config/site";
import type { ListState } from "@/hooks/use-collection";
import type { Anggota, Organisasi } from "@/lib/types";
import { AnggotaCarousel } from "./anggota-carousel";
import { AnggotaDialog, inisial } from "./anggota-dialog";
import { SectionHeading } from "./section-heading";
import { LoadingBlock, StateMessage } from "./state-message";

type Filter = "semua" | Organisasi;

const FILTERS: { nilai: Filter; label: string }[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "OSIS", label: "OSIS" },
  { nilai: "MPK", label: "MPK" },
];

export function StrukturOrganisasi({ state }: { state: ListState<Anggota> }) {
  const { status, data } = state;
  const [filter, setFilter] = useState<Filter>("semua");
  const [terpilih, setTerpilih] = useState<string | null>(null);

  const tampil = useMemo(() => {
    const terfilter = filter === "semua" ? data : data.filter((a) => a.jenis === filter);
    return [...terfilter].sort((a, b) => a.jenis.localeCompare(b.jenis));
  }, [data, filter]);

  const posisi = tampil.findIndex((a) => a.id === terpilih);
  const aktif = posisi >= 0 ? tampil[posisi] : null;

  const geser = (arah: 1 | -1) => {
    if (tampil.length === 0) return;
    setTerpilih(tampil[(posisi + arah + tampil.length) % tampil.length].id);
  };

  return (
    <section
      id="struktur"
      aria-labelledby="struktur-judul"
      className="relative isolate overflow-hidden border-t border-line/70"
    >
      <div className="reveal wrap flex flex-col py-16 md:py-24">
        <SectionHeading
          id="struktur-judul"
          title="Struktur organisasi"
          note={
            status === "ready" && data.length > 0
              ? `${data.length} anggota aktif. Pilih anggota untuk melihat detail.`
              : "Pengurus OSIS dan MPK periode ini."
          }
          action={
            <div
              role="group"
              aria-label="Filter organisasi"
              className="flex rounded-full border border-line/80 bg-surface/70 p-1 shadow-sm"
            >
              {FILTERS.map(({ nilai, label }) => (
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

        <div className="mt-8 flex flex-1 flex-col">
          {status === "loading" && <LoadingBlock className="aspect-[3/2] md:min-h-[26rem] md:flex-1" />}
          {status === "error" && (
            <StateMessage kind="error">Gagal memuat data anggota. Coba muat ulang halaman.</StateMessage>
          )}
          {status === "ready" && tampil.length === 0 && (
            <StateMessage kind="empty">
              {data.length === 0 ? "Belum ada data anggota." : `Belum ada anggota ${filter} yang terdata.`}
            </StateMessage>
          )}
          {status === "ready" && tampil.length > 0 && (
            <>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:hidden">
                {tampil.map((a) => {
                  const osis = a.jenis === "OSIS";
                  return (
                    <li key={a.id}>
                      <button
                        type="button"
                        aria-haspopup="dialog"
                        aria-label={`${a.nama}, ${a.jabatan}, ${a.jenis}. Buka detail`}
                        onClick={() => setTerpilih(a.id)}
                        className="group block w-full overflow-hidden rounded-[22px] border border-line/70 bg-surface text-left shadow-sm transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1 hover:shadow-lift"
                      >
                        <span className="relative block aspect-square overflow-hidden bg-line">
                          {a.foto ? (
                            <Image
                              src={mediaUrl(a.foto)}
                              alt=""
                              fill
                              sizes="(min-width: 640px) 33vw, 50vw"
                              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                            />
                          ) : (
                            <span
                              aria-hidden="true"
                              className={`grid size-full place-items-center text-3xl font-extrabold sm:text-5xl ${
                                osis ? "bg-osis/10 text-osis" : "bg-mpk/10 text-mpk"
                              }`}
                            >
                              {inisial(a.nama)}
                            </span>
                          )}
                        </span>
                        <span className="block border-t border-line/70 px-2.5 py-2.5 sm:px-3 sm:py-3">
                          <span
                            className={`flex items-center gap-1.5 text-xs font-semibold ${
                              osis ? "text-osis" : "text-mpk"
                            }`}
                          >
                            <span aria-hidden="true" className={`size-2 rounded-full ${osis ? "bg-osis" : "bg-mpk"}`} />
                            {a.jenis}
                          </span>
                          <span className="mt-1 block truncate text-[13px] font-bold leading-tight sm:text-sm">
                            {a.nama}
                          </span>
                          <span className="mt-0.5 block truncate text-xs leading-tight text-muted">
                            {a.jabatan}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="hidden flex-1 flex-col md:flex">
                <AnggotaCarousel key={filter} anggota={tampil} onOpen={setTerpilih} />
              </div>
            </>
          )}
        </div>
      </div>

      {aktif && (
        <AnggotaDialog
          anggota={aktif}
          posisi={posisi}
          total={tampil.length}
          onClose={() => setTerpilih(null)}
          onPrev={() => geser(-1)}
          onNext={() => geser(1)}
        />
      )}
    </section>
  );
}
