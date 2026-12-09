import Link from "next/link";
import type { ReactNode } from "react";

export function SectionHeading({
  id,
  title,
  note,
  action,
}: {
  id: string;
  title: string;
  note?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="max-w-2xl">
        <h2
          id={id}
          className="text-balance font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[1.05] tracking-[-0.035em]"
        >
          {title}
        </h2>
        {note && <p className="mt-2 text-muted">{note}</p>}
      </div>
      {action}
    </div>
  );
}

export function SectionLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center rounded-2xl border border-line bg-surface/70 px-4 text-sm font-semibold shadow-sm transition-[transform,background-color,color] duration-300 ease-out hover:-translate-y-0.5 hover:bg-ink hover:text-paper"
    >
      {children}
    </Link>
  );
}
