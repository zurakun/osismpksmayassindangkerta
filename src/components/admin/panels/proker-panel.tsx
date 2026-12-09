"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { useCollection } from "@/hooks/use-collection";
import { getDb } from "@/lib/firebase";
import { pecahPoin, rapikanTeks } from "@/lib/teks";
import type { Organisasi, Proker } from "@/lib/types";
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

type FormProker = {
  id: string;
  judul: string;
  deskripsi: string;
  status: string;
  divisi: string;
  tanggal: string;
  jenis: Organisasi;
  unggulan: boolean;
};

const KOSONG: FormProker = {
  id: "",
  judul: "",
  deskripsi: "",
  status: "Direncanakan",
  divisi: "",
  tanggal: "",
  jenis: "OSIS",
  unggulan: false,
};

// Judul tidak diisi manual: diambil dari baris/pernyataan pertama deskripsi,
// dipotong rapi kalau kepanjangan. Dipakai untuk proker baru atau judul lama yang kosong.
function buatJudulOtomatis(deskripsi: string, jenis: Organisasi): string {
  const pertama = (pecahPoin(deskripsi)[0] ?? "").trim();
  if (!pertama) return `Program kerja ${jenis}`;
  if (pertama.length <= 70) return pertama;
  const potongan = pertama.slice(0, 70);
  const spasiTerakhir = potongan.lastIndexOf(" ");
  return `${(spasiTerakhir > 40 ? potongan.slice(0, spasiTerakhir) : potongan).trim()}…`;
}

const WARNA_STATUS: Record<string, string> = {
  Berjalan: "bg-osis/10 text-osis",
  Selesai: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Direncanakan: "bg-mpk/10 text-mpk",
};

export function ProkerPanel() {
  const { status, data } = useCollection<Proker>("proker", "dibuatPada");
  const [form, setForm] = useState<FormProker>(KOSONG);
  const [buka, setBuka] = useState(false);
  const [error, setError] = useState("");
  const [proses, setProses] = useState(false);
  const [hapusId, setHapusId] = useState<string | null>(null);
  const [sedangHapus, setSedangHapus] = useState(false);

  const urut = useMemo(() => data, [data]);

  function ubah(patch: Partial<FormProker>) {
    setForm((lama) => ({ ...lama, ...patch }));
  }

  function bukaTambah() {
    setForm(KOSONG);
    setError("");
    setBuka(true);
  }

  function bukaEdit(proker: Proker) {
    setForm({
      id: proker.id,
      judul: proker.judul,
      deskripsi: proker.deskripsi ?? "",
      status: proker.status ?? "Direncanakan",
      divisi: proker.divisi ?? "",
      tanggal: proker.tanggal ?? "",
      jenis: proker.jenis ?? "OSIS",
      unggulan: Boolean(proker.unggulan),
    });
    setError("");
    setBuka(true);
  }

  async function simpan(event: FormEvent) {
    event.preventDefault();
    setError("");

    const deskripsiBersih = rapikanTeks(form.deskripsi);
    const payload = {
      judul: form.judul.trim() || buatJudulOtomatis(deskripsiBersih, form.jenis),
      deskripsi: deskripsiBersih,
      status: form.status,
      divisi: form.divisi.trim(),
      tanggal: form.tanggal.trim(),
      jenis: form.jenis,
      unggulan: form.unggulan,
    };

    if (!payload.deskripsi && !form.judul.trim()) {
      setError("Deskripsi program kerja wajib diisi.");
      return;
    }

    setProses(true);
    try {
      if (form.id) await updateDoc(doc(getDb(), "proker", form.id), payload);
      else
        await addDoc(collection(getDb(), "proker"), {
          ...payload,
          dibuatPada: serverTimestamp(),
        });
      setBuka(false);
    } catch (err) {
      console.error("Gagal menyimpan proker:", err);
      setError("Gagal menyimpan data. Cek Firestore Rules dan coba lagi.");
    } finally {
      setProses(false);
    }
  }

  async function hapus() {
    if (!hapusId) return;
    setSedangHapus(true);
    try {
      await deleteDoc(doc(getDb(), "proker", hapusId));
      setHapusId(null);
    } catch (err) {
      console.error("Gagal menghapus proker:", err);
    } finally {
      setSedangHapus(false);
    }
  }

  return (
    <Panel
      title="Program kerja"
      note="Program yang ditandai sebagai proker ketua tampil di beranda. Semua program tetap tampil di halaman Program Kerja."
      action={
        <button type="button" onClick={bukaTambah} className={TOMBOL_UTAMA}>
          Tambah proker
        </button>
      }
    >
      {status === "loading" && <EmptyState>Memuat program kerja...</EmptyState>}
      {status === "error" && <EmptyState>Gagal memuat proker. Muat ulang halaman atau cek Firestore Rules.</EmptyState>}
      {status === "ready" && urut.length === 0 && <EmptyState>Belum ada program kerja.</EmptyState>}

      {status === "ready" && urut.length > 0 && (
        <ul className="grid gap-3 lg:grid-cols-2">
          {urut.map((proker) => (
            <li key={proker.id} className="rounded-[22px] border border-line/80 bg-paper/60 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    WARNA_STATUS[proker.status ?? ""] ?? "border border-line text-muted"
                  }`}
                >
                  {proker.status || "Direncanakan"}
                </span>
                {proker.unggulan && (
                  <span className="rounded-full bg-osis px-2.5 py-1 text-xs font-semibold text-on-osis">
                    Proker ketua
                  </span>
                )}
              </div>
              <h3 className="mt-2 text-balance text-lg font-extrabold leading-tight tracking-[-0.025em]">
                {proker.judul}
              </h3>
              {proker.deskripsi && (
                <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-muted">{proker.deskripsi}</p>
              )}
              {(proker.jenis || proker.divisi || proker.tanggal) && (
                <p className="mt-2 text-xs text-muted">
                  {[proker.jenis, proker.divisi, proker.tanggal].filter(Boolean).join(" • ")}
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => bukaEdit(proker)}
                  className="min-h-9 rounded-xl px-2.5 text-xs font-semibold text-osis transition-colors hover:bg-osis/10"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setHapusId(proker.id)}
                  className="min-h-9 rounded-xl px-2.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-500/10 dark:text-red-400"
                >
                  Hapus
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AdminModal
        open={buka}
        onClose={() => setBuka(false)}
        title={form.id ? "Edit program kerja" : "Tambah program kerja"}
        description="Proker ketua akan tampil sebagai kartu di beranda."
      >
        <form onSubmit={simpan} className="space-y-4">
          <Field
            label="Deskripsi"
            hint="Judul dibuat otomatis dari baris pertama deskripsi. Satu program per baris akan tampil sebagai daftar bernomor di beranda."
          >
            <textarea
              rows={6}
              value={form.deskripsi}
              onChange={(event) => ubah({ deskripsi: event.target.value })}
              className={AREA}
              placeholder={"Contoh:\n1. Rapat kerja dua minggu sekali\n2. Evaluasi kegiatan setelah event"}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Status">
              <select
                value={form.status}
                onChange={(event) => ubah({ status: event.target.value })}
                className={INPUT}
              >
                <option value="Direncanakan">Direncanakan</option>
                <option value="Berjalan">Berjalan</option>
                <option value="Selesai">Selesai</option>
              </select>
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
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Divisi / PJ (opsional)">
              <input
                value={form.divisi}
                onChange={(event) => ubah({ divisi: event.target.value })}
                className={INPUT}
                placeholder="Sie. Olahraga"
              />
            </Field>
            <Field label="Tanggal (opsional)">
              <input
                value={form.tanggal}
                onChange={(event) => ubah({ tanggal: event.target.value })}
                className={INPUT}
                placeholder="Agustus 2026"
              />
            </Field>
          </div>

          <label className="flex items-start gap-2.5 rounded-2xl border border-line bg-paper p-3 text-sm">
            <input
              type="checkbox"
              checked={form.unggulan}
              onChange={(event) => ubah({ unggulan: event.target.checked })}
              className="mt-0.5 size-4 accent-[var(--osis)]"
            />
            <span>
              <span className="block font-semibold">Jadikan proker ketua</span>
              <span className="block text-xs leading-relaxed text-muted">
                Program ini tampil sebagai kartu di beranda, dikelompokkan berdasarkan organisasi.
              </span>
            </span>
          </label>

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
        judul="Hapus program kerja ini?"
        pesan="Data program kerja akan dihapus permanen dari Firestore."
        onBatal={() => setHapusId(null)}
        onKonfirmasi={hapus}
        sedangProses={sedangHapus}
      />
    </Panel>
  );
}
