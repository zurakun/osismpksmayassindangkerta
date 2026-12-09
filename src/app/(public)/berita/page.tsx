import type { Metadata } from "next";
import { BeritaFeed } from "@/components/berita-feed";

export const metadata: Metadata = {
  title: "Berita & Pengumuman",
  description: "Info terkini, pengumuman, dan kabar kegiatan dari OSIS & MPK SMA YAS Sindangkerta.",
};

export default function Page() {
  return (
    <section className="wrap py-14 md:py-20">
      <div className="enter max-w-3xl">
        <p className="text-sm font-semibold text-osis">Berita</p>
        <h1 className="mt-2 text-balance font-display text-[clamp(2.4rem,6vw,4.4rem)] font-extrabold leading-[0.98] tracking-[-0.05em]">
          Kabar dari pengurus.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Pengumuman, kegiatan siswa, dan informasi lain dari OSIS &amp; MPK, ditulis langsung oleh anggota.
        </p>
      </div>

      <div className="reveal mt-9 max-w-3xl">
        <BeritaFeed />
      </div>
    </section>
  );
}
