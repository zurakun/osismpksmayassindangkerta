"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { useAuthUser } from "@/hooks/use-auth-user";
import { useCollection } from "@/hooks/use-collection";
import { getDb } from "@/lib/firebase";
import { TOMBOL_KEDUA, TOMBOL_UTAMA } from "./admin/ui";
import { formatTanggal, formatUkuran } from "@/lib/format";
import type { Dokumen, JenisDokumen } from "@/lib/types";
import { rapikanTeks } from "@/lib/teks";
import { LoadingBlock, StateMessage } from "./state-message";

type Filter = "semua" | JenisDokumen;

const FILTERS: { nilai: Filter; label: string }[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "file", label: "File" },
  { nilai: "link", label: "Drive & Tautan" },
];

type StatusAkses = "memuat" | "anggota" | "tamu" | "bukan-anggota";

// Arsip hanya untuk anggota terdaftar (atau admin). Tamu melihat ajakan masuk,
// bukan daftar dokumennya — penegakan sesungguhnya ada di Firestore Rules.
export function DaftarDokumen() {
  const { user, memuat } = useAuthUser();
  const [statusAkses, setStatusAkses] = useState<StatusAkses>("memuat");

  useEffect(() => {
    if (memuat) return;
    if (!user) {
      setStatusAkses("tamu");
      return;
    }
    let batal = false;
    (async () => {
      try {
        const member = await getDoc(doc(getDb(), "members", user.uid));
        if (!batal && member.exists()) {
          setStatusAkses("anggota");
          return;
        }
        const admin = await getDoc(doc(getDb(), "admins", user.uid));
        if (!batal) setStatusAkses(admin.exists() ? "anggota" : "bukan-anggota");
      } catch {
        if (!batal) setStatusAkses("bukan-anggota");
      }
    })();
    return () => {
      batal = true;
    };
  }, [user, memuat]);

  if (statusAkses === "memuat") {
    return <LoadingBlock className="h-40" />;
  }

  if (statusAkses === "tamu") {
    return (
      <div className="reveal rounded-[28px] border border-line/80 bg-surface p-6 shadow-soft sm:p-8">
        <p className="text-sm font-semibold text-osis">Khusus anggota</p>
        <h2 className="mt-1.5 text-balance font-display text-2xl font-extrabold leading-tight tracking-[-0.03em]">
          Arsip dokumen hanya untuk anggota terdaftar.
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          Proposal, surat, dan arsip dokumen kegiatan bisa diunduh oleh anggota OSIS &amp; MPK yang sudah
          masuk dengan akun terdaftar.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/masuk" className={TOMBOL_KEDUA}>
            Masuk akun
          </Link>
          <Link href="/daftar" className={TOMBOL_UTAMA}>
            Daftar (Khusus Anggota)
          </Link>
        </div>
      </div>
    );
  }

  if (statusAkses === "bukan-anggota") {
    return (
      <div className="reveal rounded-[28px] border border-line/80 bg-surface p-6 text-sm leading-relaxed text-muted shadow-soft">
        Akun ini belum terdaftar sebagai anggota, jadi arsip dokumen belum bisa dibuka. Hubungi admin kalau
        kamu merasa seharusnya punya akses.
      </div>
    );
  }

  return <DaftarDokumenAnggota />;
}

function DaftarDokumenAnggota() {
  const { status, data } = useCollection<Dokumen>("dokumen", "dibuatPada");
  const [filter, setFilter] = useState<Filter>("semua");
  const [kataKunci, setKataKunci] = useState("");

  const tampil = useMemo(() => {
    const kunci = rapikanTeks(kataKunci).toLowerCase();
    return data.filter((dokumen) => {
      if (filter !== "semua" && dokumen.jenis !== filter) return false;
      if (!kunci) return true;
      const teks = [dokumen.judul, dokumen.keterangan, dokumen.sumber, dokumen.namaFile]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return teks.includes(kunci);
    });
  }, [data, filter, kataKunci]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted" role="status">
          {status === "ready"
            ? `${data.length} dokumen tersedia`
            : status === "error"
              ? "Gagal memuat dokumen"
              : "Memuat dokumen..."}
        </p>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="sr-only" htmlFor="cari-dokumen">
            Cari dokumen
          </label>
          <input
            id="cari-dokumen"
            type="search"
            value={kataKunci}
            onChange={(event) => setKataKunci(event.target.value)}
            placeholder="Cari judul dokumen..."
            className="min-h-11 w-full rounded-2xl border border-line bg-surface px-4 text-sm text-ink shadow-sm outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-muted/70 focus:border-osis focus:ring-2 focus:ring-osis/20 sm:w-56"
          />
          <div
            role="group"
            aria-label="Filter jenis dokumen"
            className="flex shrink-0 gap-1 self-start rounded-full border border-line/80 bg-surface/70 p-1 shadow-sm"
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
        </div>
      </div>

      <div className="mt-6">
        {status === "loading" && <LoadingBlock className="h-56" />}
        {status === "error" && (
          <StateMessage kind="error">Gagal memuat dokumen. Coba muat ulang halaman.</StateMessage>
        )}
        {status === "ready" && tampil.length === 0 && (
          <StateMessage kind="empty">
            {data.length === 0
              ? "Belum ada dokumen yang diterbitkan."
              : "Tidak ada dokumen yang sesuai dengan pencarian atau filter."}
          </StateMessage>
        )}

        {status === "ready" && tampil.length > 0 && (
          <ul className="space-y-3">
            {tampil.map((dokumen) => {
              const isLink = dokumen.jenis === "link";
              const labelTile = isLink
                ? dokumen.sumber?.toLowerCase().includes("drive")
                  ? "DRIVE"
                  : "LINK"
                : (dokumen.ekstensi || "FILE").toUpperCase().slice(0, 5);
              const meta = [
                dokumen.sumber || (isLink ? "Google Drive" : "GitHub"),
                formatUkuran(dokumen.ukuran),
                formatTanggal(dokumen.dibuatPada),
              ].filter(Boolean);

              return (
                <li key={dokumen.id}>
                  <article className="flex flex-col gap-4 rounded-[24px] border border-line/80 bg-surface p-4 shadow-soft transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lift sm:flex-row sm:items-center sm:p-5">
                    <div className="flex min-w-0 flex-1 items-start gap-4">
                      <span
                        aria-hidden="true"
                        className={`grid size-12 shrink-0 place-items-center rounded-2xl text-[11px] font-extrabold tracking-wide ${
                          isLink ? "bg-mpk/10 text-mpk" : "bg-osis/10 text-osis"
                        }`}
                      >
                        {labelTile}
                      </span>
                      <div className="min-w-0">
                        <h2 className="line-clamp-2 text-balance font-display text-lg font-extrabold leading-tight tracking-[-0.025em] text-ink">
                          {dokumen.judul}
                        </h2>
                        {dokumen.keterangan && (
                          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">
                            {dokumen.keterangan}
                          </p>
                        )}
                        <p className="mt-1.5 truncate text-xs text-muted" title={meta.join(" • ")}>
                          {meta.join(" • ")}
                        </p>
                      </div>
                    </div>

                    <a
                      href={dokumen.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-2xl bg-ink px-5 text-sm font-semibold text-paper transition-[transform,background-color,color] duration-300 ease-out hover:bg-osis hover:text-on-osis active:scale-[0.98]"
                    >
                      {isLink ? "Buka" : "Unduh"}
                    </a>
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
