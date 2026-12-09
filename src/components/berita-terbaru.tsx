import Image from "next/image";
import Link from "next/link";
import { mediaUrl } from "@/config/site";
import type { ListState } from "@/hooks/use-collection";
import { formatTanggal, inisialNama } from "@/lib/format";
import type { Berita } from "@/lib/types";
import { SectionHeading, SectionLink } from "./section-heading";
import { LoadingBlock, StateMessage } from "./state-message";

export function BeritaTerbaru({ state }: { state: ListState<Berita> }) {
  const { status, data } = state;
  const tampil = data.slice(0, 3);

  return (
    <section id="berita" aria-labelledby="berita-judul" className="border-t border-line/70">
      <div className="reveal wrap py-16 md:py-24">
        <SectionHeading
          id="berita-judul"
          title="Berita terbaru"
          note="Pengumuman dan kabar kegiatan dari pengurus."
          action={<SectionLink href="/berita">Semua berita</SectionLink>}
        />

        <div className="mt-8">
          {status === "loading" && (
            <div className="grid gap-4 md:grid-cols-3">
              <LoadingBlock className="h-72" />
              <LoadingBlock className="hidden h-72 md:block" />
              <LoadingBlock className="hidden h-72 md:block" />
            </div>
          )}
          {status === "error" && (
            <StateMessage kind="error">Gagal memuat berita. Coba muat ulang halaman.</StateMessage>
          )}
          {status === "ready" && tampil.length === 0 && (
            <StateMessage kind="empty">Belum ada berita atau pengumuman.</StateMessage>
          )}
          {status === "ready" && tampil.length > 0 && (
            <div className="space-y-6">
              <ul className="grid gap-4 md:grid-cols-3">
                {tampil.map((berita) => {
                  const nama = berita.authorNama || berita.authorUsername || "Anggota";
                  return (
                    <li key={berita.id}>
                      <Link
                        href={`/berita#berita-${berita.id}`}
                        className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-line/80 bg-surface shadow-soft transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:shadow-lift"
                      >
                        {berita.gambar ? (
                          <div className="relative aspect-[16/10] overflow-hidden bg-line">
                            <Image
                              src={mediaUrl(berita.gambar)}
                              alt={berita.judul}
                              fill
                              sizes="(min-width: 768px) 33vw, 100vw"
                              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                            />
                          </div>
                        ) : (
                          <div className="flex aspect-[16/10] items-end bg-[radial-gradient(90%_90%_at_15%_10%,color-mix(in_srgb,var(--osis)_18%,transparent),transparent_70%),linear-gradient(180deg,color-mix(in_srgb,var(--paper)_80%,white),var(--paper))] p-5">
                            <span className="rounded-full border border-line/80 bg-surface/80 px-3 py-1 text-xs font-semibold text-muted">
                              {berita.kategori || "Pengumuman"}
                            </span>
                          </div>
                        )}

                        <div className="flex flex-1 flex-col p-5">
                          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-osis">
                            {berita.kategori || "Pengumuman"}
                          </p>
                          <h3 className="mt-2 line-clamp-2 text-balance font-display text-xl font-extrabold leading-tight tracking-[-0.03em]">
                            {berita.judul}
                          </h3>
                          <div className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{berita.isi}</div>

                          <div className="mt-4 flex items-center gap-3 border-t border-line/70 pt-3">
                            <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-osis/10 text-[11px] font-bold text-osis">
                              {berita.authorFoto ? (
                                <Image
                                  src={mediaUrl(berita.authorFoto)}
                                  alt=""
                                  width={32}
                                  height={32}
                                  className="size-8 object-cover"
                                />
                              ) : (
                                inisialNama(nama)
                              )}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold">{nama}</p>
                              <p className="text-[11px] text-muted">{formatTanggal(berita.createdAt)}</p>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-6 text-center">
                <Link
                  href="/berita"
                  className="inline-flex rounded-full border border-line bg-surface text-sm font-medium text-ink px-4 py-2 transition-colors duration-300 hover:bg-ink hover:text-paper active:scale-[0.98] shadow-sm"
                >
                  Baca Selengkapnya
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
