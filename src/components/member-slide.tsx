"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { mediaUrl } from "@/config/site";
import type { Anggota } from "@/lib/types";
import { inisial } from "./anggota-dialog";
import styles from "./anggota-carousel.module.css";

type Props = {
  member: Anggota;
  offset: number;
  aktif: boolean;
  onPilih: () => void;
};

const JARAK = 96;

export function MemberSlide({ member, offset, aktif, onPilih }: Props) {
  const jauh = Math.abs(offset);
  const skala = aktif ? 1.12 : jauh === 1 ? 0.86 : 0.68;
  const opasitas = aktif ? 1 : jauh === 1 ? 0.82 : 0.52;
  const rotasi = offset * -8;
  const warna = member.jenis === "OSIS" ? "text-osis" : "text-mpk";

  const gaya: CSSProperties = {
    transform: `translate(-50%, -50%) translateX(${offset * JARAK}%) rotateY(${rotasi}deg) scale(${skala})`,
    opacity: opasitas,
    zIndex: 10 - jauh,
  };

  return (
    <button
      type="button"
      data-aktif={aktif ? "true" : "false"}
      aria-label={
        aktif
          ? `Lihat detail ${member.nama}, ${member.jabatan}`
          : `Tampilkan ${member.nama}, ${member.jabatan}`
      }
      aria-current={aktif ? "true" : undefined}
      onClick={onPilih}
      style={gaya}
      className={`${styles.kartu} absolute left-1/2 top-1/2 overflow-hidden rounded-[22px] border border-line bg-surface`}
    >
      {member.foto ? (
        <Image
          src={mediaUrl(member.foto)}
          alt=""
          fill
          sizes="(min-width: 1024px) 17vw, 12rem"
          className="object-cover object-[center_22%]"
        />
      ) : (
        <span className={`grid size-full place-items-center bg-line font-display text-5xl font-extrabold ${warna}`}>
          {inisial(member.nama)}
        </span>
      )}
    </button>
  );
}
