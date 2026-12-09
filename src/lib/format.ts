import type { Pesan } from "./types";

export function formatTanggal(nilai: Pesan["createdAt"] | string | number | null | undefined) {
  if (!nilai) return "Baru saja";

  let tanggal: Date | null = null;
  if (typeof nilai === "object" && typeof nilai.toDate === "function") {
    tanggal = nilai.toDate();
  } else if (typeof nilai === "string" || typeof nilai === "number") {
    tanggal = new Date(nilai);
  }

  if (!tanggal || Number.isNaN(tanggal.getTime())) return "Baru saja";

  return tanggal.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatUkuran(bytes: number | undefined | null): string {
  if (!bytes || Number.isNaN(bytes)) return "";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb < 10 ? 1 : 0)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(1)} GB`;
}

export function inisialNama(nama: string) {
  return nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0])
    .join("")
    .toUpperCase();
}
