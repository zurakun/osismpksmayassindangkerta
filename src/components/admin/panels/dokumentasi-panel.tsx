"use client";

import Image from "next/image";
import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { mediaUrl } from "@/config/site";
import { useCollection } from "@/hooks/use-collection";
import { getDb } from "@/lib/firebase";
import { uploadKeGithub } from "@/lib/github-upload";
import type { Dokumentasi } from "@/lib/types";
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

type FormDokumentasi = {
  id: string;
  judul: string;
  acara: string;
  gambar: string;
  tanggal: string;
};

const KOSONG: FormDokumentasi = { id: "", judul: "", acara: "", gambar: "", tanggal: "" };

export function DokumentasiPanel() {
  const { status, data } = useCollection<Dokumentasi>("dokumentasi", "dibuatPada");
  const [form, setForm] = useState<FormDokumentasi>(KOSONG);
  const [buka, setBuka] = useState(false);
  const [error, setError] = useState("");
  const [proses, setProses] = useState(false);
  const [hapusId, setHapusId] = useState<string | null>(null);
  const [sedangHapus, setSedangHapus] = useState(false);
  const [fileBanyak, setFileBanyak] = useState<File[]>([]);
  const [progres, setProgres] = useState("");

  const acaraUnik = useMemo(
    () => [...new Set(data.map((item) => item.acara).filter(Boolean))] as string[],
    [data],
  );

  function ubah(patch: Partial<FormDokumentasi>) {
    setForm((lama) => ({ ...lama, ...patch }));
  }

  function bukaTambah() {
    setForm(KOSONG);
    setFileBanyak([]);
    setProgres("");
    setError("");
    setBuka(true);
  }

  function bukaEdit(item: Dokumentasi) {
    setForm({
      id: item.id,
      judul: item.judul ?? "",
      acara: item.acara ?? "",
      gambar: item.gambar ?? "",
      tanggal: item.tanggal ?? "",
    });
    setFileBanyak([]);
    setProgres("");
    setError("");
    setBuka(true);
  }

  function pilihBanyak(event: ChangeEvent<HTMLInputElement>) {
    setFileBanyak(Array.from(event.target.files ?? []));
    setProgres("");
  }

  async function simpan(event: FormEvent) {
    event.preventDefault();
    setError("");
    setProgres("");

    const payload = {
      judul: form.judul.trim(),
      acara: form.acara.trim(),
      gambar: form.gambar.trim(),
      tanggal: form.tanggal.trim(),
    };

    if (!payload.acara) {
      setError("Nama acara wajib diisi.");
      return;
    }
    if (form.id && !payload.gambar) {
      setError("URL gambar wajib diisi.");
      return;
    }
    if (!form.id && fileBanyak.length === 0 && !payload.gambar) {
      setError("Pilih foto atau isi URL gambar dulu.");
      return;
    }

    setProses(true);
    try {
      if (form.id) {
        await updateDoc(doc(getDb(), "dokumentasi", form.id), payload);
      } else if (fileBanyak.length > 0) {
        const total = fileBanyak.length;
        for (let i = 0; i < fileBanyak.length; i++) {
          const file = fileBanyak[i];
          setProgres(`Mengunggah ${i + 1} dari ${total} foto...`);
          const gambar = await uploadKeGithub(file, "dokumentasi", payload.acara || "dokumentasi");
          await addDoc(collection(getDb(), "dokumentasi"), {
            ...payload,
            gambar,
            dibuatPada: serverTimestamp(),
          });
        }
      } else {
        await addDoc(collection(getDb(), "dokumentasi"), {
          ...payload,
          dibuatPada: serverTimestamp(),
        });
      }
      setBuka(false);
      setFileBanyak([]);
      setProgres("");
    } catch (err) {
      console.error("Gagal menyimpan dokumentasi:", err);
      const msg = err instanceof Error ? err.message : "Gagal menyimpan data.";
      setError(msg.includes("Token") ? msg : "Gagal menyimpan data. Cek token GitHub / Firestore Rules, lalu coba lagi.");
    } finally {
      setProses(false);
    }
  }

  async function hapus() {
    if (!hapusId) return;
    setSedangHapus(true);
    try {
      await deleteDoc(doc(getDb(), "dokumentasi", hapusId));
      setHapusId(null);
    } catch (err) {
      console.error("Gagal menghapus dokumentasi:", err);
    } finally {
      setSedangHapus(false);
    }
  }

  return (
    <Panel
      title="Dokumentasi"
      note="Gambar disimpan di GitHub, Firestore hanya menyimpan URL-nya."
      action={
        <button type="button" onClick={bukaTambah} className={TOMBOL_UTAMA}>
          Tambah dokumentasi
        </button>
      }
    >
      {status === "loading" && <EmptyState>Memuat dokumentasi...</EmptyState>}
      {status === "error" && <EmptyState>Gagal memuat dokumentasi. Muat ulang halaman atau cek Firestore Rules.</EmptyState>}
      {status === "ready" && data.length === 0 && <EmptyState>Belum ada dokumentasi.</EmptyState>}

      {status === "ready" && data.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((item) => (
            <li
              key={item.id}
              className="overflow-hidden rounded-[22px] border border-line/80 bg-paper/60"
            >
              <div className="relative aspect-[4/3] bg-line">
                <Image
                  src={mediaUrl(item.gambar)}
                  alt={item.judul || item.acara || "Dokumentasi"}
                  fill
                  sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="p-3">
                <p className="text-xs font-semibold text-osis">{item.acara || "Tanpa acara"}</p>
                <p className="mt-1 truncate text-sm font-bold">{item.judul || "Tanpa judul"}</p>
                {item.tanggal && <p className="mt-0.5 text-xs text-muted">{item.tanggal}</p>}
                <div className="mt-2 flex flex-wrap items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => bukaEdit(item)}
                    className="min-h-9 rounded-xl px-2.5 text-xs font-semibold text-osis transition-colors hover:bg-osis/10"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setHapusId(item.id)}
                    className="min-h-9 rounded-xl px-2.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-500/10 dark:text-red-400"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AdminModal
        open={buka}
        onClose={() => setBuka(false)}
        title={form.id ? "Edit dokumentasi" : "Tambah dokumentasi"}
        description={form.id ? "Ubah detail foto dokumentasi." : "Pilih beberapa foto sekaligus untuk satu acara yang sama. Nama acara dipakai untuk mengelompokkan foto di beranda."}
      >
        <form onSubmit={simpan} className="space-y-4">
          <Field label="Nama acara">
            <input
              required
              list="daftar-acara"
              value={form.acara}
              onChange={(event) => ubah({ acara: event.target.value })}
              className={INPUT}
              placeholder="MPLS 2026"
            />
            <datalist id="daftar-acara">
              {acaraUnik.map((acara) => (
                <option key={acara} value={acara} />
              ))}
            </datalist>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Judul (opsional)">
              <input
                value={form.judul}
                onChange={(event) => ubah({ judul: event.target.value })}
                className={INPUT}
                placeholder="Upacara pembukaan"
              />
            </Field>
            <Field label="Tanggal (opsional)">
              <input
                value={form.tanggal}
                onChange={(event) => ubah({ tanggal: event.target.value })}
                className={INPUT}
                placeholder="17 Agustus 2026"
              />
            </Field>
          </div>

          {!form.id && (
            <Field label="Pilih beberapa foto sekaligus" hint="Bisa pilih lebih dari satu foto. Semua foto akan masuk ke acara yang sama.">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={pilihBanyak}
                className="block w-full text-sm text-muted file:mr-3 file:min-h-9 file:rounded-xl file:border file:border-line file:bg-surface file:px-3 file:text-sm file:font-semibold file:text-ink"
              />
            </Field>
          )}

          {!form.id && fileBanyak.length > 0 && (
            <p className="text-xs leading-relaxed text-muted">
              {fileBanyak.length} foto dipilih. Saat disimpan, setiap foto akan diupload dan dibuatkan entri dokumentasi.
            </p>
          )}

          {(form.id || fileBanyak.length === 0) && (
            <Field label="URL gambar" hint={form.id ? "Boleh URL penuh atau path pendek seperti dokumentasi/foto.jpg" : "Isi ini kalau cuma mau tambah 1 foto lewat URL (tanpa pilih file)."}>
              <input
                value={form.gambar}
                onChange={(event) => ubah({ gambar: event.target.value })}
                className={INPUT}
                placeholder="https://..."
              />
            </Field>
          )}

          {form.gambar && (
            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-line bg-line">
              {/* eslint-disable-next-line @next/next/no-img-element -- pratinjau URL bisa dari domain mana saja */}
              <img
                src={mediaUrl(form.gambar)}
                alt="Pratinjau"
                className="absolute inset-0 size-full object-cover"
              />
            </div>
          )}

          {(form.id || fileBanyak.length === 0) && (
            <UploadFoto
              folder="dokumentasi"
              accept="image/*"
              namaDasar={[form.acara, form.tanggal].filter(Boolean).join(" - ") || "dokumentasi"}
              onUploaded={(gambar) => ubah({ gambar })}
            />
          )}

          {progres && <p className="text-xs leading-relaxed text-muted">{progres}</p>}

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
        judul="Hapus dokumentasi ini?"
        pesan="Data akan dihapus dari Firestore. File di GitHub tidak ikut terhapus."
        onBatal={() => setHapusId(null)}
        onKonfirmasi={hapus}
        sedangProses={sedangHapus}
      />
    </Panel>
  );
}
