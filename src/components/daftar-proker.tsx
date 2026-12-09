"use client";

import { useMemo, useState } from "react";
import { useCollection } from "@/hooks/use-collection";
import type { Proker } from "@/lib/types";
import { LoadingBlock, StateMessage } from "./state-message";

const URUTAN_STATUS = ["Direncanakan", "Berjalan", "Selesai"];

export function DaftarProker() {
  const { status, data } = useCollection<Proker>("proker", "dibuatPada");
  const [filter, setFilter] = useState("semua");

  const statusTersedia = useMemo(() => {
    const unik = Array.from(
      new Set(data.map((p) => p.status?.trim()).filter((nilai): nilai is string => Boolean(nilai))),
    );
    return unik.sort((a, b) => {
      const posisiA = URUTAN_STATUS.indexOf(a);
      const posisiB = URUTAN_STATUS.indexOf(b);
      if (posisiA === -1 && posisiB === -1) return a.localeCompare(b);
      if (posisiA === -1) return 1;
      if (posisiB === -1) return -1;
      return posisiA - posisiB;
    });
  }, [data]);

  const tampil = useMemo(
    () =>
      filter === "semua"
        ? data
        : data.filter((p) => (p.status?.trim() ?? "") === filter),
    [data, filter],
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="text-sm text-muted" role="status">
          {status === "ready"
            ? `${data.length} program kerja`
            : "Memuat program kerja..."}
        </p>

        {status === "ready" && statusTersedia.length > 0 && (
          <div
            role="group"
            aria-label="Filter status program kerja"
            className="flex flex-wrap gap-1.5 rounded-full border border-line/80 bg-surface/70 p-1 shadow-sm"
          >
            {["semua", ...statusTersedia].map((nilai) => (
              <button
                key={nilai}
                type="button"
                aria-pressed={filter === nilai}
                onClick={() => setFilter(nilai)}
                className={`min-h-10 rounded-full px-3.5 text-sm transition-[background-color,color,transform] duration-300 ease-out ${
                  filter === nilai
                    ? "bg-ink font-semibold text-paper shadow-sm"
                    : "font-medium text-muted hover:bg-paper hover:text-ink"
                }`}
              >
                {nilai === "semua" ? "Semua" : nilai}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6">
        {status === "loading" && <LoadingBlock className="h-64" />}
        {status === "error" && (
          <StateMessage kind="error">Gagal memuat program kerja. Coba muat ulang halaman.</StateMessage>
        )}
        {status === "ready" && tampil.length === 0 && (
          <StateMessage kind="empty">
            {data.length === 0
              ? "Belum ada program kerja yang dipublikasikan."
              : `Belum ada program kerja dengan status ${filter.toLowerCase()}.`}
          </StateMessage>
        )}

        {status === "ready" && tampil.length > 0 && (
          <ul className="grid gap-3 md:grid-cols-2 md:gap-4">
            {tampil.map((p) => {
              const adaMeta = Boolean(p.divisi || p.tanggal);
              return (
                <li key={p.id}>
                  <article className="flex h-full flex-col rounded-[22px] border border-line/70 bg-surface p-5 shadow-sm transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1 hover:shadow-lift sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <h2 className="text-balance font-display text-xl font-bold leading-tight tracking-[-0.025em]">
                        {p.judul}
                      </h2>
                      {p.status && (
                        <span className="flex shrink-0 items-center gap-1.5 pt-1 text-xs font-semibold text-osis">
                          <span aria-hidden="true" className="size-2 rounded-full bg-osis" />
                          {p.status}
                        </span>
                      )}
                    </div>

                    {p.deskripsi && (
                      <p className="mt-3 text-sm leading-relaxed text-muted">{p.deskripsi}</p>
                    )}

                    {adaMeta && (
                      <dl className="mt-auto flex flex-wrap gap-x-8 gap-y-2 border-t border-line/70 pt-4 text-sm">
                        {p.divisi && (
                          <div className="min-w-0">
                            <dt className="text-muted">Divisi</dt>
                            <dd className="mt-0.5 font-semibold">{p.divisi}</dd>
                          </div>
                        )}
                        {p.tanggal && (
                          <div className="min-w-0">
                            <dt className="text-muted">Tanggal</dt>
                            <dd className="mt-0.5 font-semibold">{p.tanggal}</dd>
                          </div>
                        )}
                      </dl>
                    )}
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
