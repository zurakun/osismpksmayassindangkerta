import type { Metadata } from "next";
import { GaleriDokumentasi } from "@/components/galeri-dokumentasi";
import { TautanArsipDokumen } from "@/components/gerbang-anggota";

export const metadata: Metadata = {
  title: "Dokumentasi",
  description: "Kumpulan foto kegiatan OSIS & MPK SMA YAS Sindangkerta.",
};

export default function Page() {
  return (
    <section className="wrap py-14 md:py-20">
      <div className="enter max-w-3xl">
        <p className="text-sm font-semibold text-osis">Dokumentasi</p>
        <h1 className="mt-2 text-balance font-display text-[clamp(2.4rem,6vw,4.4rem)] font-extrabold leading-[0.98] tracking-[-0.05em]">
          Momen yang sudah lewat.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Foto kegiatan OSIS dan MPK, dikelompokkan per acara. Ketuk foto untuk melihat ukuran penuh.
        </p>
      </div>

      <div className="reveal mt-9">
        <GaleriDokumentasi />
      </div>

      <TautanArsipDokumen />
    </section>
  );
}
