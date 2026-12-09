"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { mediaUrl } from "@/config/site";
import { useCollection } from "@/hooks/use-collection";
import type { Dokumentasi } from "@/lib/types";
import { Icon } from "./icons";
import { LoadingBlock, StateMessage } from "./state-message";

const labelAcara = (d: Dokumentasi) => (d.acara || d.judul || "Dokumentasi Lainnya").trim();

type Grup = { kunci: string; label: string; items: Dokumentasi[] };

export function GaleriDokumentasi() {
  const { status, data } = useCollection<Dokumentasi>("dokumentasi", "dibuatPada");
  const [aktifId, setAktifId] = useState<string | null>(null);

  const grup = useMemo(() => {
    const peta = new Map<string, Grup>();
    for (const item of data) {
      const label = labelAcara(item);
      const kunci = label.toLowerCase();
      const sudah = peta.get(kunci);
      if (sudah) {
        sudah.items.push(item);
      } else {
        peta.set(kunci, { kunci, label, items: [item] });
      }
    }
    return Array.from(peta.values());
  }, [data]);

  const posisi = data.findIndex((d) => d.id === aktifId);
  const aktif = posisi >= 0 ? data[posisi] : null;

  const geser = (arah: 1 | -1) => {
    if (data.length === 0) return;
    const berikut = data[(posisi + arah + data.length) % data.length];
    setAktifId(berikut.id);
  };

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className="text-sm text-muted" role="status">
          {status === "ready" ? `${data.length} foto terunggah` : "Memuat dokumentasi..."}
        </p>
        {status === "ready" && data.length > 0 && (
          <p className="text-sm text-muted">{grup.length} acara</p>
        )}
      </div>

      <div className="mt-6">
        {status === "loading" && <LoadingBlock className="aspect-[4/3]" />}
        {status === "error" && (
          <StateMessage kind="error">Gagal memuat dokumentasi. Coba muat ulang halaman.</StateMessage>
        )}
        {status === "ready" && data.length === 0 && (
          <StateMessage kind="empty">Belum ada dokumentasi yang diunggah.</StateMessage>
        )}

        {status === "ready" && data.length > 0 && (
          <div className="space-y-10 md:space-y-12">
            {grup.map(({ kunci, label, items }, urutan) => {
              const idJudul = `acara-${urutan}`;
              return (
                <section key={kunci} aria-labelledby={idJudul}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <h2
                      id={idJudul}
                      className="text-balance font-display text-2xl font-extrabold leading-tight tracking-[-0.03em]"
                    >
                      {label}
                    </h2>
                    <p className="text-sm text-muted">{items.length} foto</p>
                  </div>

                  <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
                    {items.map((foto) => (
                      <li key={foto.id}>
                        <button
                          type="button"
                          onClick={() => setAktifId(foto.id)}
                          aria-label={`Lihat foto ${foto.judul || label}`}
                          className="group block w-full overflow-hidden rounded-[18px] border border-line/70 bg-surface text-left shadow-sm transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-0.5 hover:shadow-lift"
                        >
                          <span className="relative block aspect-square overflow-hidden bg-line">
                            <Image
                              src={mediaUrl(foto.gambar)}
                              alt=""
                              fill
                              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                            />
                          </span>
                          {foto.judul && (
                            <span className="block border-t border-line/70 px-3 py-2 text-xs font-semibold leading-snug">
                              {foto.judul}
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </div>

      {aktif && (
        <Lightbox
          foto={aktif}
          fotoKe={posisi + 1}
          total={data.length}
          onClose={() => setAktifId(null)}
          onPrev={() => geser(-1)}
          onNext={() => geser(1)}
        />
      )}
    </div>
  );
}

function Lightbox({
  foto,
  fotoKe,
  total,
  onClose,
  onPrev,
  onNext,
}: {
  foto: Dokumentasi;
  fotoKe: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleClose = () => onCloseRef.current();
    el.addEventListener("close", handleClose);
    el.showModal();
    const sebelumnya = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    return () => {
      el.removeEventListener("close", handleClose);
      document.documentElement.style.overflow = sebelumnya;
      if (el.open) el.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label="Lihat foto dokumentasi"
      onClick={(event) => {
        if (event.target === event.currentTarget) ref.current?.close();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") onPrev();
        if (event.key === "ArrowRight") onNext();
      }}
      className="dialog-panel m-auto max-h-[92dvh] w-[min(94vw,64rem)] overflow-y-auto rounded-[28px] border border-line/70 bg-surface p-0 text-ink shadow-lift backdrop:bg-black/70"
    >
      <div className="relative bg-black">
        <Image
          src={mediaUrl(foto.gambar)}
          alt={foto.judul || labelAcara(foto)}
          width={1600}
          height={1067}
          sizes="(min-width: 1024px) 1024px, 94vw"
          className="max-h-[70dvh] w-full object-contain"
        />

        <button
          type="button"
          aria-label="Tutup"
          onClick={() => ref.current?.close()}
          className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-black/55 text-white transition-[transform,background-color] duration-300 hover:bg-black active:scale-95"
        >
          <Icon name="tutup" />
        </button>

        {total > 1 && (
          <>
            <button
              type="button"
              aria-label="Foto sebelumnya"
              onClick={onPrev}
              className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-white transition-[transform,background-color] duration-300 hover:bg-black active:scale-95"
            >
              <Icon name="kiri" />
            </button>
            <button
              type="button"
              aria-label="Foto berikutnya"
              onClick={onNext}
              className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-white transition-[transform,background-color] duration-300 hover:bg-black active:scale-95"
            >
              <Icon name="kanan" />
            </button>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-osis">{labelAcara(foto)}</p>
          {foto.judul && foto.acara && (
            <p className="mt-1 text-balance font-display text-lg font-bold leading-tight tracking-[-0.02em]">
              {foto.judul}
            </p>
          )}
          {foto.tanggal && <p className="mt-1 text-sm text-muted">{foto.tanggal}</p>}
        </div>
        <p className="text-sm font-medium text-muted">
          {fotoKe} dari {total}
        </p>
      </div>
    </dialog>
  );
}
