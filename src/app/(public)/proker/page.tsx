import type { Metadata } from "next";
import { DaftarProker } from "@/components/daftar-proker";

export const metadata: Metadata = {
  title: "Program Kerja",
  description: "Daftar program kerja OSIS & MPK SMA YAS Sindangkerta yang direncanakan, berjalan, dan selesai.",
};

export default function Page() {
  return (
    <section className="wrap py-14 md:py-20">
      <div className="enter max-w-3xl">
        <p className="text-sm font-semibold text-osis">Program kerja</p>
        <h1 className="mt-2 text-balance font-display text-[clamp(2.4rem,6vw,4.4rem)] font-extrabold leading-[0.98] tracking-[-0.05em]">
          Yang sedang dan sudah dikerjakan.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Rencana kerja OSIS dan MPK sepanjang periode, lengkap dengan divisi dan tanggal pelaksanaannya.
        </p>
      </div>

      <div className="reveal mt-9">
        <DaftarProker />
      </div>
    </section>
  );
}
