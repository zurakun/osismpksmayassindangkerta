"use client";

import Image from "next/image";
import { useMemo, useState, type FormEvent } from "react";
import { addDoc, collection, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { mediaUrl } from "@/config/site";
import { useCollection } from "@/hooks/use-collection";
import { getDb } from "@/lib/firebase";
import { inisialNama } from "@/lib/format";
import type { Anggota, Organisasi } from "@/lib/types";
import { UploadFoto } from "../upload-foto";
import {
  AdminModal,
  Alert,
  ConfirmDialog,
  EmptyState,
  Field,
  INPUT,
  Panel,
  TOMBOL_KEDUA,
  TOMBOL_UTAMA,
} from "../ui";

type FormAnggota = {
  id: string;
  nama: string;
  jabatan: string;
  jenis: Organisasi;
  divisi: string;
  foto: string;
};

const KOSONG: FormAnggota = { id: "", nama: "", jabatan: "", jenis: "OSIS", divisi: "", foto: "" };

export function AnggotaPanel() {
  const { status, data } = useCollection<Anggota>("anggota");
  const [form, setForm] = useState<FormAnggota>(KOSONG);
  const [buka, setBuka] = useState(false);
  const [error, setError] = useState("");
  const [proses, setProses] = useState(false);
  const [hapusId, setHapusId] = useState<string | null>(null);
  const [sedangHapus, setSedangHapus] = useState(false);

  const urut = useMemo(
    () => [...data].sort((a, b) => a.jenis.localeCompare(b.jenis) || a.nama.localeCompare(b.nama)),
    [data],
  );

  function ubah(patch: Partial<FormAnggota>) {
    setForm((lama) => ({ ...lama, ...patch }));
  }

  function bukaTambah() {
    setForm(KOSONG);
    setError("");
    setBuka(true);
  }

  function bukaEdit(anggota: Anggota) {
    setForm({
      id: anggota.id,
      nama: anggota.nama,
      jabatan: anggota.jabatan,
      jenis: anggota.jenis,
      divisi: anggota.divisi ?? "",
      foto: anggota.foto ?? "",
    });
    setError("");
    setBuka(true);
  }

  async function simpan(event: FormEvent) {
    event.preventDefault();
    setError("");

    const payload = {
      nama: form.nama.trim(),
      jabatan: form.jabatan.trim(),
      jenis: form.jenis,
      divisi: form.divisi.trim(),
      foto: form.foto.trim(),
    };

    if (!payload.nama || !payload.jabatan) {
      setError("Nama dan jabatan wajib diisi.");
      return;
    }

    setProses(true);
    try {
      if (form.id) await updateDoc(doc(getDb(), "anggota", form.id), payload);
      else await addDoc(collection(getDb(), "anggota"), payload);
      setBuka(false);
    } catch (err) {
      console.error("Gagal menyimpan anggota:", err);
      setError("Gagal menyimpan data. Cek Firestore Rules dan coba lagi.");
    } finally {
      setProses(false);
    }
  }

  async function hapus() {
    if (!hapusId) return;
    setSedangHapus(true);
    try {
      await deleteDoc(doc(getDb(), "anggota", hapusId));
      setHapusId(null);
    } catch (err) {
      console.error("Gagal menghapus anggota:", err);
    } finally {
      setSedangHapus(false);
    }
  }

  return (
    <Panel
      title="Anggota"
      note="Data ini tampil di bagian struktur organisasi di beranda."
      action={
        <button type="button" onClick={bukaTambah} className={TOMBOL_UTAMA}>
          Tambah anggota
        </button>
      }
    >
      {status === "loading" && <EmptyState>Memuat data anggota...</EmptyState>}
      {status === "error" && <EmptyState>Gagal memuat anggota. Muat ulang halaman atau cek Firestore Rules.</EmptyState>}
      {status === "ready" && urut.length === 0 && <EmptyState>Belum ada anggota. Tambahkan pengurus pertama.</EmptyState>}

      {status === "ready" && urut.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {urut.map((anggota) => {
            const osis = anggota.jenis === "OSIS";
            return (
              <li
                key={anggota.id}
                className="flex gap-3 rounded-[22px] border border-line/80 bg-paper/60 p-3 transition-colors duration-300 hover:bg-paper"
              >
                <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-line">
                  {anggota.foto ? (
                    <Image
                      src={mediaUrl(anggota.foto)}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : (
                    <span className={`text-lg font-extrabold ${osis ? "text-osis" : "text-mpk"}`}>
                      {inisialNama(anggota.nama)}
                    </span>
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <span className={`size-2 rounded-full ${osis ? "bg-osis" : "bg-mpk"}`} aria-hidden="true" />
                    <span className={osis ? "text-osis" : "text-mpk"}>{anggota.jenis}</span>
                  </div>
                  <p className="mt-1 truncate text-sm font-bold leading-tight">{anggota.nama}</p>
                  <p className="mt-0.5 truncate text-xs text-muted">{anggota.jabatan}</p>
                  {anggota.divisi && <p className="truncate text-xs text-muted">{anggota.divisi}</p>}
                  <div className="mt-1.5 flex flex-wrap items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => bukaEdit(anggota)}
                      className="min-h-9 rounded-xl px-2.5 text-xs font-semibold text-osis transition-colors hover:bg-osis/10"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setHapusId(anggota.id)}
                      className="min-h-9 rounded-xl px-2.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-500/10 dark:text-red-400"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <AdminModal
        open={buka}
        onClose={() => setBuka(false)}
        title={form.id ? "Edit anggota" : "Tambah anggota"}
        description="Nama dan jabatan wajib. Foto bisa diisi URL atau diunggah langsung."
      >
        <form onSubmit={simpan} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nama">
              <input
                required
                value={form.nama}
                onChange={(event) => ubah({ nama: event.target.value })}
                className={INPUT}
                placeholder="Nama lengkap"
              />
            </Field>
            <Field label="Jabatan">
              <input
                required
                value={form.jabatan}
                onChange={(event) => ubah({ jabatan: event.target.value })}
                className={INPUT}
                placeholder="Ketua OSIS, Sekretaris, dll"
              />
            </Field>
            <Field label="Organisasi">
              <select
                value={form.jenis}
                onChange={(event) => ubah({ jenis: event.target.value as Organisasi })}
                className={INPUT}
              >
                <option value="OSIS">OSIS</option>
                <option value="MPK">MPK</option>
              </select>
            </Field>
            <Field label="Divisi (opsional)">
              <input
                value={form.divisi}
                onChange={(event) => ubah({ divisi: event.target.value })}
                className={INPUT}
                placeholder="Sie. Humas"
              />
            </Field>
          </div>

          <UploadFoto folder="anggota" namaDasar={form.nama || "anggota"} onUploaded={(foto) => ubah({ foto })} />

          {error && <Alert pesan={error} />}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setBuka(false)} className={TOMBOL_KEDUA}>
              Batal
            </button>
            <button type="submit" disabled={proses} className={TOMBOL_UTAMA}>
              {proses ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(hapusId)}
        judul="Hapus anggota ini?"
        pesan="Data anggota akan dihapus permanen dari Firestore."
        onBatal={() => setHapusId(null)}
        onKonfirmasi={hapus}
        sedangProses={sedangHapus}
      />
    </Panel>
  );
}
