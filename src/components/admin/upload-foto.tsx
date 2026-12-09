"use client";

import { useState, type ChangeEvent } from "react";
import { uploadKeGithub } from "@/lib/github-upload";
import { TOMBOL_KEDUA } from "./ui";

export function UploadFoto({
  folder,
  namaDasar,
  accept = "image/*",
  onUploaded,
}: {
  folder: string;
  namaDasar?: string;
  accept?: string;
  onUploaded: (url: string) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");
  const [tipe, setTipe] = useState<"info" | "sukses" | "error">("info");
  const [proses, setProses] = useState(false);
  const [inputKey, setInputKey] = useState(0);

  function pilih(event: ChangeEvent<HTMLInputElement>) {
    setFile(event.target.files?.[0] ?? null);
    setStatus("");
  }

  async function unggah() {
    if (!file) {
      setTipe("error");
      setStatus("Pilih file dulu sebelum upload.");
      return;
    }

    setProses(true);
    setTipe("info");
    setStatus("Mengunggah ke GitHub...");

    try {
      const url = await uploadKeGithub(file, folder, namaDasar);
      onUploaded(url);
      setTipe("sukses");
      setStatus("Berhasil. URL otomatis terisi.");
      setFile(null);
      setInputKey((nilai) => nilai + 1);
    } catch (error) {
      setTipe("error");
      setStatus(error instanceof Error ? error.message : "Upload gagal.");
    } finally {
      setProses(false);
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-paper p-3">
      <p className="text-xs font-semibold text-muted">Upload langsung ke GitHub</p>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          key={inputKey}
          type="file"
          accept={accept}
          onChange={pilih}
          className="block w-full text-sm text-muted file:mr-3 file:min-h-9 file:rounded-xl file:border file:border-line file:bg-surface file:px-3 file:text-sm file:font-semibold file:text-ink"
        />
        <button type="button" onClick={unggah} disabled={proses} className={`${TOMBOL_KEDUA} shrink-0`}>
          {proses ? "Mengunggah..." : "Upload"}
        </button>
      </div>
      {status && (
        <p
          className={`mt-2 text-xs leading-relaxed ${
            tipe === "error" ? "text-red-600 dark:text-red-400" : tipe === "sukses" ? "text-emerald-700 dark:text-emerald-400" : "text-muted"
          }`}
        >
          {status}
        </p>
      )}
    </div>
  );
}
