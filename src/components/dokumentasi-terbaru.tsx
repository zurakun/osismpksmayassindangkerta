"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { mediaUrl } from "@/config/site";
import { useCollection } from "@/hooks/use-collection";
import type { Dokumentasi } from "@/lib/types";
import { Icon } from "./icons";
import { SectionHeading, SectionLink } from "./section-heading";
import { LoadingBlock, StateMessage } from "./state-message";

const labelAcara = (d: Dokumentasi) => (d.acara || d.judul || "Dokumentasi Lainnya").trim();

const tombolFoto =
  "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white shadow-sm transition-[transform,background-color] duration-300 hover:bg-black active:scale-95";

export function DokumentasiTerbaru() {
  const { status, data } = useCollection<Dokumentasi>("dokumentasi", "dibuatPada");
  const [index, setIndex] = useState(0);

  // Foto paling baru menentukan acara; semua foto acara yang sama ikut tampil.
  const foto = useMemo(() => {
    if (data.length === 0) return [];
    const kunci = labelAcara(data[0]).toLowerCase();
    return data.filter((d) => labelAcara(d).toLowerCase() === kunci);
  }, [data]);

  const aktifIndex = Math.min(index, Math.max(foto.length - 1, 0));
  const aktif = foto[aktifIndex];
  const banyak = foto.length > 1;

  return (
    <section id="dokumentasi" aria-labelledby="dokumentasi-judul" className="border-t border-line/70">
      <div className="reveal wrap py-16 md:py-24">
        <SectionHeading
          id="dokumentasi-judul"
          title="Dokumentasi terbaru"
          note={
            status === "ready" && data.length > 0
              ? `${data.length} foto terunggah`
              : "Momen terbaru dari kegiatan OSIS & MPK."
          }
          action={<SectionLink href="/dokumentasi">Semua dokumentasi</SectionLink>}
        />

        <div className="mt-8">
          {status === "loading" && <LoadingBlock className="aspect-[4/3] sm:aspect-[16/9]" />}
          {status === "error" && (
            <StateMessage kind="error">Gagal memuat dokumentasi. Coba muat ulang halaman.</StateMessage>
          )}
          {status === "ready" && !aktif && <StateMessage kind="empty">Belum ada dokumentasi yang diunggah.</StateMessage>}
          {status === "ready" && aktif && (
            <figure className="overflow-hidden rounded-[30px] border border-line/80 bg-surface shadow-soft">
              <div className="grid lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
                <div className="relative aspect-[4/3] overflow-hidden bg-line lg:aspect-auto lg:min-h-[30rem]">
                  <Image
                    key={aktif.id}
                    src={mediaUrl(aktif.gambar)}
                    alt={aktif.judul || labelAcara(aktif)}
                    fill
                    sizes="(min-width: 1152px) 725px, (min-width: 1024px) 62vw, 100vw"
                    className="object-cover"
                  />
                  {banyak && (
                    <>
                      <button
                        type="button"
                        aria-label="Foto sebelumnya"
                        onClick={() => setIndex((aktifIndex - 1 + foto.length) % foto.length)}
                        className={`${tombolFoto} left-3`}
                      >
                        <Icon name="kiri" className="size-6" />
                      </button>
                      <button
                        type="button"
                        aria-label="Foto berikutnya"
                        onClick={() => setIndex((aktifIndex + 1) % foto.length)}
                        className={`${tombolFoto} right-3`}
                      >
                        <Icon name="kanan" className="size-6" />
                      </button>
                    </>
                  )}
                  <p className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-sm font-semibold text-white">
                    {aktifIndex + 1} / {foto.length}
                  </p>
                </div>

                <figcaption className="flex flex-col gap-5 p-5 sm:p-6 lg:p-7">
                  <div>
                    <p className="text-sm font-semibold text-osis">Acara</p>
                    <h3 className="mt-1 text-balance font-display text-2xl font-bold leading-tight tracking-[-0.025em]">
                      {labelAcara(aktif)}
                    </h3>
                    <p className="mt-2 text-sm text-muted">
                      {foto.length} foto dalam acara ini
                    </p>
                  </div>

                  {banyak && (
                    <ul className="flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0">
                      {foto.map((f, i) => (
                        <li key={f.id}>
                          <button
                            type="button"
                            onClick={() => setIndex(i)}
                            aria-label={`Lihat foto ke-${i + 1}`}
                            aria-current={i === aktifIndex ? "true" : undefined}
                            className={`relative block aspect-square w-16 shrink-0 overflow-hidden rounded-2xl border-2 transition-[border-color,opacity,transform] duration-300 sm:w-20 lg:w-full ${
                              i === aktifIndex
                                ? "border-osis"
                                : "border-transparent opacity-60 hover:opacity-100 active:scale-95"
                            }`}
                          >
                            <Image src={mediaUrl(f.gambar)} alt="" fill sizes="80px" className="object-cover" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </figcaption>
              </div>
            </figure>
          )}
        </div>
      </div>
    </section>
  );
}
