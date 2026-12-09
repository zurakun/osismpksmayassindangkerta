import Link from "next/link";

// TODO(migrasi): halaman ini belum dipindah dari versi HTML lama.
export function ComingSoon({ judul }: { judul: string }) {
  return (
    <section className="wrap py-16 md:py-24">
      <div className="reveal mx-auto max-w-2xl rounded-[28px] border border-line bg-surface p-8 shadow-soft sm:p-10">
        <p className="text-sm font-semibold text-osis">Halaman</p>
        <h1 className="mt-2 text-balance font-display text-5xl font-extrabold tracking-[-0.045em] md:text-6xl">
          {judul}
        </h1>
        <p className="mt-4 max-w-xl text-muted">
          Halaman ini sedang dipindahkan ke versi baru situs dan belum tersedia.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex min-h-11 items-center rounded-2xl bg-ink px-4 text-sm font-semibold text-paper shadow-sm transition-[transform,background-color,color] duration-300 ease-out hover:-translate-y-0.5 hover:bg-osis hover:text-on-osis"
        >
          Kembali ke beranda
        </Link>
      </div>
    </section>
  );
}
