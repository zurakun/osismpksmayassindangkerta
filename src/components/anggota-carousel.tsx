"use client";

import { useMemberSlider } from "@/hooks/use-member-slider";
import type { Anggota } from "@/lib/types";
import styles from "./anggota-carousel.module.css";
import { Icon } from "./icons";
import { MemberSlide } from "./member-slide";
import { OrgTag } from "./org-tag";

type Props = {
  anggota: Anggota[];
  onOpen: (id: string) => void;
};

export function AnggotaCarousel({ anggota, onOpen }: Props) {
  const slider = useMemberSlider(anggota.length);
  const member = anggota[slider.index];

  if (!member) return null;

  const faseKelas =
    slider.phase === "enter" ? styles.infoEnter : slider.phase === "exit" ? styles.infoExit : "";
  const aksen = member.jenis === "OSIS" ? "bg-osis" : "bg-mpk";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Daftar anggota"
      className="relative flex flex-1 flex-col"
    >
      <div
        ref={slider.stageRef}
        className={`${styles.viewport} relative mt-2 h-[clamp(24rem,44dvh,27rem)] touch-pan-y select-none overflow-hidden`}
      >
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {`${member.nama}, ${member.jabatan}, ${member.divisi ?? member.jenis}`}
        </p>

        {anggota.map((a, i) => {
          const offset = i - slider.index;
          if (Math.abs(offset) > 2) return null;

          return (
            <MemberSlide
              key={a.id}
              member={a}
              offset={offset}
              aktif={offset === 0}
              onPilih={() => (offset === 0 ? onOpen(a.id) : slider.goTo(i))}
            />
          );
        })}

        <button
          type="button"
          data-no-swipe
          aria-label="Anggota sebelumnya"
          onClick={slider.prev}
          disabled={slider.index === 0}
          className="absolute left-0 top-1/2 z-30 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-ink shadow-soft transition-[transform,background-color,color,opacity] duration-300 ease-out hover:bg-ink hover:text-paper active:scale-95 disabled:opacity-40"
        >
          <Icon name="kiri" />
        </button>

        <button
          type="button"
          data-no-swipe
          aria-label="Anggota berikutnya"
          onClick={slider.next}
          disabled={slider.index === slider.total - 1}
          className="absolute right-0 top-1/2 z-30 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-ink shadow-soft transition-[transform,background-color,color,opacity] duration-300 ease-out hover:bg-ink hover:text-paper active:scale-95 disabled:opacity-40"
        >
          <Icon name="kanan" />
        </button>
      </div>

      <div
        className={`relative z-10 mt-5 flex min-h-[8.5rem] flex-col items-center text-center ${faseKelas}`}
      >
        <p className="text-sm font-medium text-muted">Pengurus {member.jenis}</p>
        <div aria-hidden="true" className={`my-2.5 h-px w-10 ${aksen}`} />
        <h3 className="font-display text-2xl font-extrabold leading-tight tracking-[-0.03em] md:text-3xl">
          {member.nama}
        </h3>
        <p className="mt-1 text-sm text-muted">{member.jabatan}</p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
          <OrgTag jenis={member.jenis} />
          {member.divisi && <span className="text-sm text-muted">{member.divisi}</span>}
          <button
            type="button"
            onClick={() => onOpen(member.id)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-paper transition-[transform,background-color,color] duration-300 ease-out hover:bg-osis hover:text-on-osis active:scale-[0.98]"
          >
            Lihat detail
            <Icon name="kanan" className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
