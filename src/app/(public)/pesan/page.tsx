import type { Metadata } from "next";
import { TabPesan } from "@/components/tab-pesan";

export const metadata: Metadata = {
  title: "Pesan Anonim & Ruang Obrolan",
  description:
    "Kirim aspirasi secara anonim ke pengurus OSIS & MPK, atau ngobrol santai dengan siswa lain di ruang obrolan publik sebagai tamu.",
};

export default function Page() {
  return (
    <section className="wrap py-14 md:py-20">
      <div className="enter max-w-3xl">
        <p className="text-sm font-semibold text-osis">Pesan &amp; obrolan</p>
        <h1 className="mt-2 text-balance font-display text-[clamp(2.4rem,6vw,4.4rem)] font-extrabold leading-[0.98] tracking-[-0.05em]">
          Ada yang mau disampaikan? Tulis di sini.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Pilih jalurnya: kirim masukan secara anonim langsung ke pengurus, atau ngobrol bareng siswa lain di ruang obrolan publik.
        </p>
      </div>

      <div className="mt-9">
        <TabPesan />
      </div>
    </section>
  );
}
