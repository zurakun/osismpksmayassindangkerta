import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfilAkun } from "@/components/profil-akun";

export const metadata: Metadata = {
  title: "Profil",
  description: "Profil pengurus OSIS & MPK SMA YAS Sindangkerta, lengkap dengan postingan yang pernah diunggah.",
};

export default function Page() {
  return (
    <section className="wrap py-14 md:py-20">
      <div className="enter max-w-2xl">
        <p className="text-sm font-semibold text-osis">Akun anggota</p>
        <h1 className="mt-2 text-balance font-display text-[clamp(2.4rem,5.4vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.05em]">
          Profil pengurus
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">
          Satu tempat untuk nama, jabatan, dan bio anggota OSIS &amp; MPK.
        </p>
      </div>

      <div className="mt-8 max-w-3xl">
        <Suspense
          fallback={
            <div className="rounded-[28px] border border-line/80 bg-surface p-6 text-sm text-muted shadow-soft">
              Memuat profil...
            </div>
          }
        >
          <ProfilAkun />
        </Suspense>
      </div>
    </section>
  );
}
