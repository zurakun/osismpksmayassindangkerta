import Link from "next/link";
import { Icon } from "./icons";
import { OrgTag } from "./org-tag";

export function Hero() {
  return (
    <section>
      <div className="wrap py-16 sm:py-24 lg:py-32">
        <div className="max-w-4xl">
          <div className="enter flex flex-wrap items-center gap-x-5 gap-y-2">
            <OrgTag jenis="OSIS" />
            <OrgTag jenis="MPK" />
            <span className="text-sm font-medium text-muted">SMA YAS Sindangkerta</span>
          </div>

          <h1
            className="enter mt-7 max-w-4xl text-balance font-display text-[clamp(2.8rem,6.6vw,5.2rem)] font-extrabold leading-[0.98] tracking-[-0.045em]"
            style={{ animationDelay: "70ms" }}
          >
            Ada aspirasi? Sampaikan ke <span className="text-osis">OSIS</span> &amp;{" "}
            <span className="text-mpk">MPK</span>.
          </h1>

          <p
            className="enter mt-7 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl"
            style={{ animationDelay: "140ms" }}
          >
            Tulis pesan tanpa nama, lihat program kerja yang sedang berjalan, dan ikuti dokumentasi kegiatan.
          </p>

          <div
            className="enter mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
            style={{ animationDelay: "210ms" }}
          >
            <Link
              href="/pesan"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-osis px-5 text-sm font-semibold text-on-osis shadow-sm transition-[transform,background-color,color] duration-300 ease-out hover:-translate-y-0.5 hover:bg-ink hover:text-paper active:translate-y-0"
            >
              <Icon name="pesan" className="size-5" />
              Kirim pesan anonim
            </Link>
            <Link
              href="#proker"
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-line/80 bg-surface/70 px-5 text-sm font-semibold transition-[transform,background-color,color] duration-300 ease-out hover:-translate-y-0.5 hover:bg-ink hover:text-paper active:translate-y-0"
            >
              Lihat program kerja
              <Icon
                name="kanan"
                className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
