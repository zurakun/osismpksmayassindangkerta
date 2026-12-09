import type { Metadata } from "next";
import { DaftarDokumen } from "@/components/daftar-dokumen";

export const metadata: Metadata = {
  title: "Dokumen",
  description:
    "Kumpulan dokumen kegiatan OSIS & MPK SMA YAS Sindangkerta: proposal, surat, materi, dan arsip yang bisa diunduh atau dibuka lewat Google Drive.",
};

export default function Page() {
  return (
    <section className="wrap py-14 md:py-20">
      <div className="enter max-w-3xl">
        <p className="text-sm font-semibold text-osis">Dokumen</p>
        <h1 className="mt-2 text-balance font-display text-[clamp(2.4rem,6vw,4.4rem)] font-extrabold leading-[0.98] tracking-[-0.05em]">
          Arsip yang bisa diunduh.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Proposal, surat, materi, dan dokumen kegiatan OSIS &amp; MPK yang tersimpan rapi.
          Aksesnya khusus anggota terdaftar — masuk dulu untuk mengunduh atau membuka dokumennya.
        </p>
      </div>

      <div className="reveal mt-9">
        <DaftarDokumen />
      </div>
    </section>
  );
}
