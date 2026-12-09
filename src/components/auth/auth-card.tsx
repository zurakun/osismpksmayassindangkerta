import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LOGO_URL } from "@/config/site";

export function AuthCard({
  judul,
  deskripsi,
  children,
  footer,
  kembali = "/profil",
  labelKembali = "Kembali ke profil",
}: {
  judul: string;
  deskripsi: string;
  children: ReactNode;
  footer?: ReactNode;
  kembali?: string;
  labelKembali?: string;
}) {
  return (
    <div className="enter w-full max-w-md">
      <div className="rounded-[30px] border border-line/80 bg-surface p-6 shadow-lift sm:p-8">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl border border-line bg-paper p-1.5">
            <Image src={LOGO_URL} alt="" width={40} height={40} className="size-9 object-contain" />
          </span>
          <div>
            <p className="text-sm font-bold leading-tight">OSIS &amp; MPK</p>
            <p className="text-xs text-muted">SMA YAS Sindangkerta</p>
          </div>
        </div>

        <h1 className="mt-7 font-display text-3xl font-extrabold tracking-[-0.04em]">{judul}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{deskripsi}</p>

        <div className="mt-6">{children}</div>

        {footer && <div className="mt-6 border-t border-line/70 pt-4 text-sm">{footer}</div>}
      </div>

      <div className="mt-4 px-1 text-sm">
        <Link href={kembali} className="font-semibold text-muted transition-colors hover:text-ink">
          {labelKembali}
        </Link>
      </div>
    </div>
  );
}
