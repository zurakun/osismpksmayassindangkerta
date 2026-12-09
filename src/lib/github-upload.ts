import { githubMedia } from "@/config/site";

const TOKEN_KEY = "omyassin_github_token";

export function getGithubToken() {
  if (typeof window === "undefined") return "";
  return sessionStorage.getItem(TOKEN_KEY) ?? "";
}

export function setGithubToken(token: string) {
  if (typeof window === "undefined") return;
  const bersih = token.trim();
  if (bersih) sessionStorage.setItem(TOKEN_KEY, bersih);
  else sessionStorage.removeItem(TOKEN_KEY);
}

function fileToBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("File gagal dibaca."));
    reader.readAsDataURL(file);
  });
}

function slugify(teks: string) {
  return teks
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Upload satu file ke repo media GitHub, lalu kembalikan URL raw-nya.
 * Token hanya disimpan di sessionStorage dan hilang saat tab ditutup.
 */
const EKSTENSI_BLOKIR = ["html", "htm", "xhtml", "js", "mjs", "exe", "dll", "bat", "cmd", "sh", "ps1", "jar", "scr", "msi", "php"];
const MAKS_UKURAN_UPLOAD = 25 * 1024 * 1024;

export async function uploadKeGithub(file: File, folder: string, namaDasar?: string) {
  const token = getGithubToken();
  if (!token) {
    throw new Error("Token GitHub belum diisi. Isi dulu di panel Pengaturan atau panel terkait.");
  }
  if (!(githubMedia.folders as readonly string[]).includes(folder)) {
    throw new Error(`Folder tujuan "${folder}" tidak terdaftar di konfigurasi media.`);
  }
  if (file.size > MAKS_UKURAN_UPLOAD) {
    throw new Error("Ukuran file terlalu besar. Maksimal 25 MB untuk upload lewat web.");
  }

  const base64 = await fileToBase64(file);
  const ext = (file.name.includes(".") ? file.name.split(".").pop() : "")?.toLowerCase() ?? "";
  if (EKSTENSI_BLOKIR.includes(ext)) {
    throw new Error("Jenis file itu tidak boleh diunggah ke repo media.");
  }
  const timestamp = Date.now();
  const namaFile = namaDasar
    ? `${slugify(namaDasar)}_${timestamp}${ext ? `.${ext}` : ""}`
    : `${timestamp}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const path = `${folder}/${namaFile}`;

  const response = await fetch(
    `https://api.github.com/repos/${githubMedia.owner}/${githubMedia.repo}/contents/${path}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: `Upload ${namaFile}`,
        content: base64,
        branch: githubMedia.branch,
      }),
    },
  );

  const data = (await response.json()) as { message?: string };
  if (!response.ok) {
    throw new Error(data.message || "Upload ke GitHub gagal. Cek token dan koneksi.");
  }

  return `https://raw.githubusercontent.com/${githubMedia.owner}/${githubMedia.repo}/${githubMedia.branch}/${path}`;
}
