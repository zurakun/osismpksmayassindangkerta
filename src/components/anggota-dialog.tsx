"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { mediaUrl } from "@/config/site";
import type { Anggota } from "@/lib/types";
import { Icon } from "./icons";
import { OrgTag } from "./org-tag";

export const inisial = (nama: string) =>
  nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0])
    .join("")
    .toUpperCase();

type Props = {
  anggota: Anggota;
  posisi: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
};

export function AnggotaDialog({ anggota, posisi, total, onClose, onPrev, onNext }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleClose = () => onCloseRef.current();
    el.addEventListener("close", handleClose);
    if (!el.open) el.showModal();
    document.documentElement.style.overflow = "hidden";

    return () => {
      el.removeEventListener("close", handleClose);
      document.documentElement.style.overflow = "";
    };
  }, []);

  const osis = anggota.jenis === "OSIS";

  return (
    <dialog
      ref={ref}
      aria-labelledby="anggota-nama"
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") onPrev();
        if (e.key === "ArrowRight") onNext();
      }}
      className="dialog-panel m-auto max-h-[92dvh] w-[min(92vw,26rem)] overflow-y-auto rounded-[28px] border border-line/70 bg-surface p-0 text-ink shadow-lift backdrop:bg-black/60"
    >
      <div className="relative aspect-square bg-line">
        {anggota.foto ? (
          <Image src={mediaUrl(anggota.foto)} alt={`Foto ${anggota.nama}`} fill sizes="416px" className="object-cover" />
        ) : (
          <span
            aria-hidden="true"
            className={`grid size-full place-items-center text-7xl font-extrabold ${
              osis ? "bg-osis/10 text-osis" : "bg-mpk/10 text-mpk"
            }`}
          >
            {inisial(anggota.nama)}
          </span>
        )}
        <button
          type="button"
          aria-label="Tutup"
          onClick={() => ref.current?.close()}
          className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-black/50 text-white transition-[transform,background-color] duration-300 hover:bg-black active:scale-95"
        >
          <Icon name="tutup" />
        </button>
      </div>

      <div className="p-6">
        <OrgTag jenis={anggota.jenis} />
        <h2 id="anggota-nama" className="mt-2 text-balance font-display text-[1.8rem] font-extrabold leading-tight tracking-[-0.03em]">
          {anggota.nama}
        </h2>
        <p className="mt-1.5 font-semibold">{anggota.jabatan}</p>
        {anggota.divisi && <p className="text-muted">{anggota.divisi}</p>}

        {total > 1 && (
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-line/70 pt-5">
            <button
              type="button"
              aria-label="Anggota sebelumnya"
              onClick={onPrev}
              className="grid size-11 place-items-center rounded-full border border-line/80 bg-surface transition-[transform,background-color,color] duration-300 hover:bg-ink hover:text-paper active:scale-95"
            >
              <Icon name="kiri" />
            </button>
            <span className="text-sm font-medium text-muted">
              {posisi + 1} dari {total}
            </span>
            <button
              type="button"
              aria-label="Anggota berikutnya"
              onClick={onNext}
              className="grid size-11 place-items-center rounded-full border border-line/80 bg-surface transition-[transform,background-color,color] duration-300 hover:bg-ink hover:text-paper active:scale-95"
            >
              <Icon name="kanan" />
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
