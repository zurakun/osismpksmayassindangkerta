"use client";

import Link from "next/link";
import { useAksesAnggota, type StatusAkses } from "@/hooks/use-akses-anggota";
import { TOMBOL_KEDUA, TOMBOL_UTAMA } from "./admin/ui";
import { LoadingBlock } from "./state-message";

export function TautanArsipDokumen() {
  const akses = useAksesAnggota();
  if (akses !== "anggota") return null;

  return (
    <div className="reveal mt-10 flex flex-col items-start justify-between gap-4 rounded-[24px] border border-line/80 bg-surface p-6 shadow-soft sm:flex-row sm:items-center">
      <div>
        <h2 className="font-display text-xl font-extrabold tracking-[-0.025em]">Butuh dokumen kegiatannya?</h2>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
          Proposal, surat, dan arsip dokumen kegiatan tersimpan di halaman Dokumen khusus anggota, dan bisa
          diunduh kapan saja setelah masuk.
        </p>
      </div>
      <Link
        href="/dokumen"
        className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-ink px-5 text-sm font-semibold text-paper transition-[transform,background-color,color] duration-300 ease-out hover:bg-osis hover:text-on-osis active:scale-[0.98]"
      >
        Lihat dokumen
      </Link>
    </div>
  );
}

export function GerbangAnggota({
  status,
  judul,
  teks,
}: {
  status: Exclude<StatusAkses, "anggota">;
  judul: string;
  teks: string;
}) {
  if (status === "memuat") {
    return <LoadingBlock className="h-40" />;
  }

  return (
    <div className="reveal rounded-[28px] border border-line/80 bg-surface p-6 shadow-soft sm:p-8">
      <p className="text-sm font-semibold text-osis">Khusus anggota</p>
      <h2 className="mt-1.5 text-balance font-display text-2xl font-extrabold leading-tight tracking-[-0.03em]">
        {judul}
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{teks}</p>
      {status === "tamu" ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/masuk" className={TOMBOL_KEDUA}>
            Masuk akun
          </Link>
          <Link href="/daftar" className={TOMBOL_UTAMA}>
            Daftar (Khusus Anggota)
          </Link>
        </div>
      ) : (
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Akun ini belum terdaftar sebagai anggota. Hubungi admin kalau kamu merasa seharusnya punya akses.
        </p>
      )}
    </div>
  );
}
