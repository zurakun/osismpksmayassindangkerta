// Utilitas teks dari database: dirapikan otomatis saat ditampilkan,
// tidak peduli asal tulisannya (satu paragraf panjang, banyak baris, atau bernomor).

export function rapikanTeks(teks: unknown): string {
  if (typeof teks !== "string") return "";
  return teks
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function pecahParagraf(teks: unknown): string[] {
  return rapikanTeks(teks)
    .split(/\n\s*\n/)
    .map((paragraf) => paragraf.replace(/\n/g, " ").trim())
    .filter(Boolean);
}

// Teks poin bisa berupa satu baris berisi "1. ... 2. ... 3. ...",
// beberapa baris, atau satu paragraf biasa. Semua diurai jadi daftar poin.
export function pecahPoin(teks: unknown): string[] {
  const bersih = rapikanTeks(teks);
  if (!bersih) return [];

  const baris = bersih
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  const tanpaPenanda = (item: string) =>
    item.replace(/^\s*(?:\d+[.)]\s*|[-•*]\s*)/, "").trim();

  if (baris.length > 1) {
    return baris.map(tanpaPenanda).filter(Boolean);
  }

  const penandaNomor = bersih.match(/(?:^|\s)\d+\.\s+/g) ?? [];
  if (penandaNomor.length > 1) {
    return bersih
      .split(/\s*\d+\.\s+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [bersih];
}
