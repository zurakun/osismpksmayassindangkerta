"use client";

import { useState, type FormEvent } from "react";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { useCollection } from "@/hooks/use-collection";
import { formatTanggal } from "@/lib/format";
import { getDb } from "@/lib/firebase";
import type { Berita } from "@/lib/types";
import { UploadFoto } from "@/components/admin/upload-foto";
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

const KATEGORI = ["Pengumuman", "Kegiatan Siswa", "Akademik", "Open Rekrutmen"];
const MAX_JUDUL = 100;
const MAX_ISI = 1000;

type FormBerita = {
  id: string;
  judul: string;
  kategori: string;
  isi: string;
  gambar: string;
};

const KOSONG: FormBerita = {
  id: "",
  judul: "",
  kategori: KATEGORI[0],
  isi: "",
  gambar: "",
};

export function BeritaPanel() {
  const { status, data } = useCollection<Berita>("berita", "createdAt");
  const [form, setForm] = useState<FormBerita>(KOSONG);
  const [buka, setBuka] = useState(false);
  const [error, setError] = useState("");
  const [proses, setProses] = useState(false);
  const [hapusId, setHapusId] = useState<string | null>(null);
  const [sedangHapus, setSedangHapus] = useState(false);

  function ubah(patch: Partial<FormBerita>) {
    setForm((lama) => ({ ...lama, ...patch }));
  }

  function bukaEdit(berita: Berita) {
    setForm({
      id: berita.id,
      judul: berita.judul ?? "",
      kategori: berita.kategori || KATEGORI[0],
      isi: berita.isi ?? "",
      gambar: berita.gambar ?? "",
    });
    setError("");
    setBuka(true);
  }

  async function simpan(event: FormEvent) {
    event.preventDefault();
    setError("");

    const judulBersih = form.judul.trim();
    const isiBersih = form.isi.trim();
    if (!judulBersih || !isiBersih) {
      setError("Judul dan isi wajib diisi.");
      return;
    }

    setProses(true);
    try {
      await updateDoc(doc(getDb(), "berita", form.id), {
        judul: judulBersih,
        kategori: form.kategori,
        isi: isiBersih,
        gambar: form.gambar.trim(),
      });
      setBuka(false);
    } catch (err) {
      console.error("Gagal mengedit berita:", err);
      const code = (err as { code?: string }).code;
      setError(
        code === "permission-denied"
          ? "Gagal menyimpan (izin ditolak). Pastikan Firestore Rules terbaru sudah di-deploy."
          : "Gagal menyimpan berita. Coba lagi."
      );
    } finally {
      setProses(false);
    }
  }

  async function hapus() {
    if (!hapusId) return;
    setSedangHapus(true);
    try {
      await deleteDoc(doc(getDb(), "berita", hapusId));
      setHapusId(null);
    } catch (err) {
      console.error("Gagal menghapus berita:", err);
      setHapusId(null);
    } finally {
      setSedangHapus(false);
    }
  }

  return (
    <Panel
      title="Berita & pengumuman"
      note="Semua postingan dari halaman Berita. Admin bisa mengedit isi atau menghapus postingan dari sini."
      action={null}
    >
      {status === "loading" && <EmptyState>Memuat berita...</EmptyState>}
      {status === "error" && <EmptyState>Gagal memuat berita. Muat ulang halaman atau cek Firestore Rules.</EmptyState>}
      {status === "ready" && data.length === 0 && <EmptyState>Belum ada berita atau pengumuman.</EmptyState>}

      {status === "ready" && data.length > 0 && (
        <ul className="grid gap-3 lg:grid-cols-2">
          {data.map((berita) => {
            const nama = berita.authorNama || berita.authorUsername || "Anggota";
            return (
              <li key={berita.id} className="rounded-[22px] border border-line/80 bg-paper/60 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-osis/10 px-2.5 py-1 text-xs font-semibold text-osis">
                    {berita.kategori || "Pengumuman"}
                  </span>
                </div>
                <h3 className="mt-2 text-balance text-lg font-extrabold leading-tight tracking-[-0.025em]">
                  {berita.judul}
                </h3>
                <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-muted">{berita.isi}</p>
                <p className="mt-2 text-xs text-muted">
                  {nama} • {formatTanggal(berita.createdAt)}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => bukaEdit(berita)}
                    className="min-h-9 rounded-xl px-2.5 text-xs font-semibold text-osis transition-colors hover:bg-osis/10"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setHapusId(berita.id)}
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
        title="Edit berita"
        description="Perubahan judul, kategori, isi, dan foto langsung tampil di halaman Berita."
      >
        <form onSubmit={simpan} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
            <Field label="Judul">
              <input
                value={form.judul}
                onChange={(event) => ubah({ judul: event.target.value })}
                maxLength={MAX_JUDUL}
                className={INPUT}
                placeholder="Judul berita atau pengumuman"
              />
            </Field>
            <Field label="Kategori">
              <select
                value={form.kategori}
                onChange={(event) => ubah({ kategori: event.target.value })}
                className={INPUT}
              >
                {KATEGORI.map((nilai) => (
                  <option key={nilai} value={nilai}>
                    {nilai}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Isi">
            <textarea
              value={form.isi}
              onChange={(event) => ubah({ isi: event.target.value })}
              maxLength={MAX_ISI}
              rows={5}
              className={AREA}
              placeholder="Tulis isi berita atau pengumuman di sini..."
            />
          </Field>

          <UploadFoto folder="berita" namaDasar={form.judul || "berita"} onUploaded={(url) => ubah({ gambar: url })} />

          {error && <Alert pesan={error} />}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setBuka(false)} className={TOMBOL_KEDUA}>
              Batal
            </button>
            <button type="submit" disabled={proses} className={TOMBOL_UTAMA}>
              {proses ? "Menyimpan..." : "Simpan perubahan"}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(hapusId)}
        judul="Hapus postingan ini?"
        pesan="Postingan akan dihapus permanen dari halaman Berita."
        onBatal={() => setHapusId(null)}
        onKonfirmasi={hapus}
        sedangProses={sedangHapus}
      />
    </Panel>
  );
}
