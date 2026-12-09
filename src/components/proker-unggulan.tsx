"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useFilterOrganisasi } from "@/hooks/use-filter-organisasi";
import { pecahPoin } from "@/lib/teks";
import type { ListState } from "@/hooks/use-collection";
import type { Proker } from "@/lib/types";
import { OrgTag } from "./org-tag";
import { SectionHeading } from "./section-heading";
import { LoadingBlock, StateMessage } from "./state-message";

const WARNA_STATUS: Record<string, string> = {
  Berjalan: "text-osis",
  Selesai: "text-emerald-700 dark:text-emerald-400",
  Direncanakan: "text-mpk",
};

export function ProkerUnggulan({ state }: { state: ListState<Proker> }) {
  const { status, data } = state;
  const { filter, setFilter, pilihan } = useFilterOrganisasi();

  // Beranda hanya menampilkan program kerja ketua (ditandai unggulan di panel admin).
  const prokerKetua = useMemo(() => data.filter((p) => p.unggulan), [data]);

  const tampil = useMemo(() => {
    if (filter === "semua") return prokerKetua;
    return prokerKetua.filter((p) => p.jenis === filter);
  }, [prokerKetua, filter]);

  return (
    <section id="proker" aria-labelledby="proker-judul" className="border-t border-line/70">
      <div className="reveal wrap py-16 md:py-24">
        <SectionHeading
          id="proker-judul"
          title="Program kerja ketua"
          note="Program kerja utama dari Ketua OSIS dan MPK periode ini."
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
          {status === "loading" && <LoadingBlock className="h-52" />}
          {status === "error" && (
            <StateMessage kind="error">Gagal memuat program kerja. Coba muat ulang halaman.</StateMessage>
          )}
          {status === "ready" && tampil.length === 0 && (
            <StateMessage kind="empty">
              {prokerKetua.length === 0
                ? "Belum ada program kerja ketua yang ditandai."
                : `Belum ada program kerja ketua ${filter} yang ditampilkan.`}
            </StateMessage>
          )}

          {status === "ready" && tampil.length > 0 && (
            <>
              <ul className="grid gap-5 md:grid-cols-2">
                {tampil.map((proker) => {
                  const warnaStatus = WARNA_STATUS[proker.status ?? ""] ?? "text-muted";
                  const warnaBadge =
                    proker.jenis === "MPK" ? "bg-mpk/10 text-mpk" : "bg-osis/10 text-osis";
                  const poinDeskripsi = pecahPoin(proker.deskripsi);
                  return (
                    <li key={proker.id}>
                      <article className="flex h-full flex-col rounded-[28px] border border-line/80 bg-surface p-6 shadow-soft transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:shadow-lift md:p-8">
                        <div className="flex items-center justify-between gap-3">
                          {proker.jenis ? (
                            <OrgTag jenis={proker.jenis} />
                          ) : (
                            <span className="text-sm font-semibold text-muted">OSIS &amp; MPK</span>
                          )}
                          {proker.status && (
                            <span className={`flex shrink-0 items-center gap-1.5 text-xs font-semibold ${warnaStatus}`}>
                              <span aria-hidden="true" className="size-2 rounded-full bg-current" />
                              {proker.status}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-4 text-balance font-display text-2xl font-extrabold leading-tight tracking-[-0.03em] text-ink">
                          {proker.judul}
                        </h3>

                        {poinDeskripsi.length > 1 ? (
                          <ol className="mt-4 space-y-2.5">
                            {poinDeskripsi.map((poin, i) => (
                              <li key={i} className="flex gap-3">
                                <span
                                  aria-hidden="true"
                                  className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold ${warnaBadge}`}
                                >
                                  {i + 1}
                                </span>
                                <p className="text-[15px] leading-relaxed text-muted">{poin}</p>
                              </li>
                            ))}
                          </ol>
                        ) : poinDeskripsi.length === 1 ? (
                          <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-muted">
                            {poinDeskripsi[0]}
                          </p>
                        ) : null}

                        {(proker.divisi || proker.tanggal) && (
                          <dl className="mt-auto flex flex-wrap gap-x-8 gap-y-3 pt-6 text-sm">
                            {proker.divisi && (
                              <div className="min-w-0">
                                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                                  Divisi / Penanggung Jawab
                                </dt>
                                <dd className="mt-1 font-semibold text-ink">{proker.divisi}</dd>
                              </div>
                            )}
                            {proker.tanggal && (
                              <div className="min-w-0">
                                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                                  Waktu
                                </dt>
                                <dd className="mt-1 font-semibold text-ink">{proker.tanggal}</dd>
                              </div>
                            )}
                          </dl>
                        )}
                      </article>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-8 text-center">
                <Link
                  href="/proker"
                  className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 text-sm font-medium text-ink shadow-sm transition-[transform,background-color,color] duration-300 ease-out hover:bg-ink hover:text-paper active:scale-[0.98]"
                >
                  Lihat semua program kerja
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
