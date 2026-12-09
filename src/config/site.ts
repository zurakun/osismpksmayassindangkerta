/**
 * KONFIGURASI PUSAT — OSIS & MPK SMA YAS Sindangkerta
 *
 * SUMBER DATA: src/config/pengaturan.json
 * Untuk mengganti GitHub/Firebase, edit file JSON itu saja.
 * File ini hanya membaca JSON dan menyiapkan helper untuk komponen.
 */

import pengaturan from "./pengaturan.json";

export const siteConfig = {
  nama: pengaturan.site?.nama ?? "OSIS & MPK SMA YAS Sindangkerta",
  url: pengaturan.site?.url ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

/** Tautan media sosial. Isi handle (@nama) atau URL penuh di pengaturan.json; kosong = tidak ditampilkan. */
function urlSosmed(nilai: string | undefined, basis: string): string {
  const bersih = (nilai ?? "").trim();
  if (!bersih) return "";
  if (/^https?:\/\//i.test(bersih)) return bersih;
  const handle = bersih.replace(/^@/, "").split("/").filter(Boolean).pop() ?? "";
  return handle ? `${basis}${handle}` : "";
}

export const sosmed = {
  instagram: urlSosmed(pengaturan.site?.instagram, "https://www.instagram.com/"),
  tiktok: urlSosmed(pengaturan.site?.tiktok, "https://www.tiktok.com/@"),
} as const;

/* ------------------------------------------------------------------ */
/* GitHub — tempat file media disimpan                                 */
/* ------------------------------------------------------------------ */

const gh = pengaturan.github;

export const githubMedia = {
  /** Pemilik repo media. */
  owner: gh.owner,
  /** Nama repo media. */
  repo: gh.repo,
  /** Branch yang dibaca. */
  branch: gh.branch,
  /** Folder yang dipakai di dalam repo media. */
  folders: gh.folders ?? [],
} as const;

/** Logo memakai repo terpisah dan bisa dipin ke satu commit. */
export const siteLogo = {
  owner: gh.logo.owner,
  repo: gh.logo.repo,
  ref: gh.logo.ref,
  path: gh.logo.path,
} as const;

const RAW_GITHUB = "https://raw.githubusercontent.com";

function tanpaSlashAwal(path: string) {
  return path.replace(/^\/+/, "");
}

/**
 * Membuat URL publik sebuah file media di repo GitHub.
 * Path relatif terhadap root repo, mis. "dokumentasi/01.jpg".
 */
export function githubMediaUrl(path: string, ref: string = githubMedia.branch) {
  return `${RAW_GITHUB}/${githubMedia.owner}/${githubMedia.repo}/${ref}/${tanpaSlashAwal(path)}`;
}

/** Halaman repo media GitHub. */
export const githubRepoUrl = `https://github.com/${githubMedia.owner}/${githubMedia.repo}`;

/** URL logo situs. */
export const LOGO_URL = `${RAW_GITHUB}/${siteLogo.owner}/${siteLogo.repo}/${siteLogo.ref}/${tanpaSlashAwal(siteLogo.path)}`;

/**
 * Mengubah nilai dari Firestore menjadi URL gambar yang bisa dipakai <Image>.
 * - URL penuh/data URI/path lokal: dibiarkan.
 * - Path relatif: diarahkan ke repo media GitHub.
 */
export function mediaUrl(value?: string | null) {
  if (!value) return "";

  const trimmed = value.trim().replace(/\\/g, "/");
  if (!trimmed) return "";

  // Tolak skema skrip dan segmen ".." supaya path relatif tidak bisa keluar
  // dari repo media yang dimaksud.
  if (/^(data|blob|javascript):/i.test(trimmed) || trimmed.startsWith("//")) return "";
  if (trimmed.split("/").includes("..")) return "";

  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/")) {
    return trimmed;
  }

  return githubMediaUrl(trimmed);
}

/* ------------------------------------------------------------------ */
/* Firebase — tempat data teks disimpan                                */
/* ------------------------------------------------------------------ */

const fb = pengaturan.firebase;

export const firebaseConfig = {
  apiKey: fb.apiKey ?? "",
  authDomain: fb.authDomain ?? "",
  projectId: fb.projectId ?? "",
  storageBucket: fb.storageBucket ?? "",
  messagingSenderId: fb.messagingSenderId ?? "",
  appId: fb.appId ?? "",
} as const;

/** True kalau konfigurasi Firebase minimum sudah terisi. */
export const firebaseSiap = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

/** Nama koleksi Firestore yang dipakai situs. */
export const firestoreCollections = {
  anggota: "anggota",
  proker: "proker",
  dokumentasi: "dokumentasi",
  dokumen: "dokumen",
  berita: "berita",
  pesan: "pesan",
  obrolan: "obrolan",
} as const;

/** Menyamarkan kunci agar aman ditampilkan di halaman Pengaturan. */
export function samarkan(nilai: string, tampil = 6) {
  if (!nilai) return "—";
  if (nilai.length <= tampil) return nilai;
  return `${nilai.slice(0, tampil)}${"•".repeat(Math.min(nilai.length - tampil, 12))}`;
}
