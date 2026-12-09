"use client";

import { useCollection } from "@/hooks/use-collection";
import type { Anggota, Berita, Proker } from "@/lib/types";
import { BeritaTerbaru } from "./berita-terbaru";
import { DokumentasiTerbaru } from "./dokumentasi-terbaru";
import { Hero } from "./hero";
import { ProkerUnggulan } from "./proker-unggulan";
import { StrukturOrganisasi } from "./struktur-organisasi";
import { VisiMisi } from "./visi-misi";

export function Beranda() {
  const anggota = useCollection<Anggota>("anggota");
  const proker = useCollection<Proker>("proker", "dibuatPada");
  const berita = useCollection<Berita>("berita", "createdAt");

  return (
    <>
      <Hero />
      <BeritaTerbaru state={berita} />
      <StrukturOrganisasi state={anggota} />
      <VisiMisi />
      <ProkerUnggulan state={proker} />
      <DokumentasiTerbaru />
    </>
  );
}
