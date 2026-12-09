"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { useCollection } from "@/hooks/use-collection";
import { formatTanggal, formatUkuran } from "@/lib/format";
import { getDb } from "@/lib/firebase";
import { getGithubToken, setGithubToken, uploadKeGithub } from "@/lib/github-upload";
import type { Dokumen, JenisDokumen } from "@/lib/types";
import {
  AdminModal,
  Alert,
  AREA,
  ConfirmDialog,
  EmptyState,
  Field,
  INPUT,
  Panel,
  TOMBOL_KEDUA,
  TOMBOL_UTAMA,
} from "../ui";

const ACCEPT_DOKUMEN =
  ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.csv,.rtf,.odt,.ods,.odp";
const MAKS_UKURAN = 25 * 1024 * 1024;

type FormDokumen = {
  id: string;
  judul: string;
  keterangan: string;
  jenis: JenisDokumen;
  url: string;
  namaFile: string;
  ekstensi: string;
  ukuran: number;
};

const KOSONG: FormDokumen = {
  id: "",
  judul: "",
  keterangan: "",
  jenis: "file",
  url: "",
  namaFile: "",
  ekstensi: "",
  ukuran: 0,
};

function ekstensiDari(nama: string): string {
  const titik = nama.lastIndexOf(".");
  return titik >= 0 ? nama.slice(titik + 1).toLowerCase() : "";
}

export function DokumenPanel() {
  const { status, data } = useCollection<Dokumen>("dokumen", "dibuatPada");
  const [form, setForm] = useState<FormDokumen>(KOSONG);
  const [buka, setBuka] = useState(false);
  const [error, setError] = useState("");
  const [proses, setProses] = useState(false);
  const [hapusId, setHapusId] = useState<string | null>(null);
  const [sedangHapus, setSedangHapus] = useState(false);

  const [filePilihan, setFilePilihan] = useState<File | null>(null);
  const [statusUpload, setStatusUpload] = useState("");
  const [mengunggah, setMengunggah] = useState(false);

  const [token, setToken] = useState("");
  const [tokenTersimpan, setTokenTersimpan] = useState(false);

  useEffect(() => {
    const t = getGithubToken();
    setToken(t);
    setTokenTersimpan(Boolean(t));
  }, []);

  function ubah(patch: Partial<FormDokumen>) {
    setForm((lama) => ({ ...lama, ...patch }));
  }

  function bukaTambah() {
    setForm(KOSONG);
    setFilePilihan(null);
    setStatusUpload("");
    setError("");
    setBuka(true);
  }

  function bukaEdit(dokumen: Dokumen) {
    setForm({
      id: dokumen.id,
      judul: dokumen.judul ?? "",
      keterangan: dokumen.keterangan ?? "",
      jenis: dokumen.jenis ?? "file",
      url: dokumen.url ?? "",
      namaFile: dokumen.namaFile ?? "",
      ekstensi: dokumen.ekstensi ?? "",
      ukuran: dokumen.ukuran ?? 0,
    });
    setFilePilihan(null);
    setStatusUpload("");
    setError("");
    setBuka(true);
  }

  function simpanToken() {
    setGithubToken(token);
    setTokenTersimpan(Boolean(token.trim()));
  }

  function pilihFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setFilePilihan(file);
    setStatusUpload("");
    if (file && !form.judul.trim()) {
      ubah({ judul: file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim() });
    }
  }

  async function unggahFile() {
    if (!filePilihan) {
      setStatusUpload("Pilih file dulu sebelum upload.");
      return;
    }
    if (filePilihan.size > MAKS_UKURAN) {
      setStatusUpload("Ukuran file terlalu besar. Maksimal 25 MB untuk upload lewat web; untuk file besar gunakan Google Drive lalu tempel linknya.");
      return;
    }
    setMengunggah(true);
    setStatusUpload("Mengunggah ke GitHub folder dokumen...");
    try {
      const url = await uploadKeGithub(filePilihan, "dokumen", form.judul || undefined);
      ubah({
        url,
        namaFile: filePilihan.name,
        ekstensi: ekstensiDari(filePilihan.name),
        ukuran: filePilihan.size,
      });
      setStatusUpload("File berhasil diunggah. Judul dan keterangan tinggal dilengkapi, lalu Simpan.");
      setFilePilihan(null);
    } catch (err) {
      setStatusUpload(err instanceof Error ? err.message : "Upload gagal.");
    } finally {
      setMengunggah(false);
    }
  }

  async function simpan(event: FormEvent) {
    event.preventDefault();
    setError("");

    const judulBersih = form.judul.trim();
    const urlBersih = form.url.trim();
    if (!judulBersih) {
      setError("Judul dokumen wajib diisi.");
      return;
    }
    if (!urlBersih) {
      setError(form.jenis === "file" ? "Upload file dulu sampai selesai, atau beralih ke mode link." : "Tempel link Drive/tautan dulu.");
      return;
    }
    if (!/^https?:\/\//i.test(urlBersih)) {
      setError("Link harus diawali http:// atau https://");
      return;
    }

    const sumber =
      form.jenis === "file"
        ? "GitHub"
        : urlBersih.includes("drive.google.com")
          ? "Google Drive"
          : "Tautan";

    const payload: Record<string, unknown> = {
      judul: judulBersih,
      keterangan: form.keterangan.trim(),
      jenis: form.jenis,
      sumber,
      url: urlBersih,
    };
    if (form.jenis === "file") {
      if (form.namaFile) payload.namaFile = form.namaFile;
      if (form.ekstensi) payload.ekstensi = form.ekstensi;
      if (form.ukuran > 0) payload.ukuran = form.ukuran;
    }

    setProses(true);
    try {
      if (form.id) {
        await updateDoc(doc(getDb(), "dokumen", form.id), payload);
      } else {
        await addDoc(collection(getDb(), "dokumen"), {
          ...payload,
          dibuatPada: serverTimestamp(),
        });
      }
      setBuka(false);
    } catch (err) {
      console.error("Gagal menyimpan dokumen:", err);
      const code = (err as { code?: string }).code;
      setError(
        code === "permission-denied"
          ? "Gagal menyimpan (izin ditolak). Pastikan Firestore Rules terbaru sudah di-deploy."
          : "Gagal menyimpan dokumen. Coba lagi."
      );
    } finally {
      setProses(false);
    }
  }

  async function hapus() {
    if (!hapusId) return;
    setSedangHapus(true);
    try {
      await deleteDoc(doc(getDb(), "dokumen", hapusId));
    } catch (err) {
      console.error("Gagal menghapus dokumen:", err);
    } finally {
      setSedangHapus(false);
      setHapusId(null);
    }
  }

  return (
    <Panel
      title="Dokumen"
      note="File asli disimpan di folder dokumen repo GitHub dan bisa diunduh kapan saja. Untuk file besar atau arsip kegiatan, upload ke Google Drive lalu tempel linknya di sini."
      action={
        <button type="button" onClick={bukaTambah} className={TOMBOL_UTAMA}>
          Tambah dokumen
        </button>
      }
    >
      {!tokenTersimpan && (
        <div className="mb-4 rounded-2xl border border-line bg-paper p-3">
          <p className="text-xs font-semibold text-muted">Token GitHub untuk upload file</p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              type="password"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              className={INPUT}
              placeholder="ghp_..."
              autoComplete="off"
            />
            <button type="button" onClick={simpanToken} className={`${TOMBOL_KEDUA} shrink-0`}>
              Simpan token
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Token hanya disimpan di tab ini. Isi sekali kalau mau upload file dari panel ini.
          </p>
        </div>
      )}

      {status === "loading" && <EmptyState>Memuat dokumen...</EmptyState>}
      {status === "error" && <EmptyState>Gagal memuat dokumen. Muat ulang halaman atau cek Firestore Rules.</EmptyState>}
      {status === "ready" && data.length === 0 && <EmptyState>Belum ada dokumen. Klik Tambah dokumen untuk mulai.</EmptyState>}

      {status === "ready" && data.length > 0 && (
        <ul className="grid gap-3 lg:grid-cols-2">
          {data.map((dokumen) => {
            const isLink = dokumen.jenis === "link";
            const labelEkstensi = isLink
              ? dokumen.sumber || "Tautan"
              : (dokumen.ekstensi || "file").toUpperCase();
            return (
              <li key={dokumen.id} className="rounded-[22px] border border-line/80 bg-paper/60 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-osis/10 px-2.5 py-1 text-xs font-semibold text-osis">
                    {labelEkstensi}
                  </span>
                  <span className="rounded-full border border-line px-2.5 py-1 text-xs font-medium text-muted">
                    {dokumen.sumber || (isLink ? "Google Drive" : "GitHub")}
                  </span>
                </div>
                <h3 className="mt-2 text-balance text-lg font-extrabold leading-tight tracking-[-0.025em]">
                  {dokumen.judul}
                </h3>
                {dokumen.keterangan && (
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{dokumen.keterangan}</p>
                )}
                <p className="mt-2 text-xs text-muted">
                  {[dokumen.namaFile, formatUkuran(dokumen.ukuran), formatTanggal(dokumen.dibuatPada)].filter(Boolean).join(" • ")}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-0.5">
                  <a
                    href={dokumen.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-9 items-center rounded-xl px-2.5 text-xs font-semibold text-osis transition-colors hover:bg-osis/10"
                  >
                    {isLink ? "Buka link" : "Unduh / Buka"}
                  </a>
                  <button
                    type="button"
                    onClick={() => bukaEdit(dokumen)}
                    className="min-h-9 rounded-xl px-2.5 text-xs font-semibold text-osis transition-colors hover:bg-osis/10"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setHapusId(dokumen.id)}
                    className="min-h-9 rounded-xl px-2.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-500/10 dark:text-red-400"
                  >
                    Hapus
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <AdminModal
        open={buka}
        onClose={() => setBuka(false)}
        title={form.id ? "Edit dokumen" : "Tambah dokumen"}
        description="File disimpan di folder dokumen repo GitHub. Link Google Drive cukup ditempel di sini."
      >
        <form onSubmit={simpan} className="space-y-4">
          <Field label="Judul">
            <input
              value={form.judul}
              onChange={(event) => ubah({ judul: event.target.value })}
              className={INPUT}
              placeholder="Contoh: Proposal LDKS 2026"
            />
          </Field>

          <Field label="Keterangan (opsional)">
            <textarea
              value={form.keterangan}
              onChange={(event) => ubah({ keterangan: event.target.value })}
              rows={3}
              className={AREA}
              placeholder="Keterangan singkat isi dokumen"
            />
          </Field>

          <Field label="Jenis">
            <select
              value={form.jenis}
              onChange={(event) => {
                ubah({ jenis: event.target.value as JenisDokumen });
                setStatusUpload("");
              }}
              className={INPUT}
            >
              <option value="file">File — upload ke GitHub</option>
              <option value="link">Google Drive / Tautan</option>
            </select>
          </Field>

          {form.jenis === "file" ? (
            <div className="space-y-2">
              <div className="rounded-2xl border border-line bg-paper p-3">
                <p className="text-xs font-semibold text-muted">Upload file ke GitHub (folder dokumen)</p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="file"
                    accept={ACCEPT_DOKUMEN}
                    onChange={pilihFile}
                    className="block w-full text-sm text-muted file:mr-3 file:min-h-9 file:rounded-xl file:border file:border-line file:bg-surface file:px-3 file:text-sm file:font-semibold file:text-ink"
                  />
                  <button
                    type="button"
                    onClick={unggahFile}
                    disabled={mengunggah}
                    className={`${TOMBOL_KEDUA} shrink-0`}
                  >
                    {mengunggah ? "Mengunggah..." : "Upload"}
                  </button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  PDF, Word, Excel, PowerPoint, ZIP, dan sejenisnya. Maksimal 25 MB lewat web;
                  file lebih besar upload ke Google Drive lalu pilih jenis Tautan.
                </p>
              </div>
              {statusUpload && (
                <p className="text-xs leading-relaxed text-muted" role="status">
                  {statusUpload}
                </p>
              )}
              {form.url && (
                <p className="truncate text-xs text-muted" title={form.url}>
                  Terupload: {form.namaFile || form.url}
                </p>
              )}
            </div>
          ) : (
            <Field label="Link Google Drive / tautan" hint="Tempel link yang bisa dibuka publik, misalnya link folder atau file dari Google Drive.">
              <input
                value={form.url}
                onChange={(event) => ubah({ url: event.target.value })}
                className={INPUT}
                placeholder="https://drive.google.com/..."
                autoCapitalize="none"
                spellCheck={false}
              />
            </Field>
          )}

          {error && <Alert pesan={error} />}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setBuka(false)} className={TOMBOL_KEDUA}>
              Batal
            </button>
            <button type="submit" disabled={proses} className={TOMBOL_UTAMA}>
              {proses ? "Menyimpan..." : "Simpan dokumen"}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(hapusId)}
        judul="Hapus dokumen ini?"
        pesan="Data dokumen akan dihapus dari daftar situs. File asli di GitHub atau Google Drive tidak ikut terhapus."
        onBatal={() => setHapusId(null)}
        onKonfirmasi={hapus}
        sedangProses={sedangHapus}
      />
    </Panel>
  );
}
