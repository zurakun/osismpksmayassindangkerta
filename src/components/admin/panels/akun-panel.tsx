"use client";

import Image from "next/image";
import { useMemo, useState, type FormEvent } from "react";
import { deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { mediaUrl } from "@/config/site";
import { useCollection } from "@/hooks/use-collection";
import { getDb } from "@/lib/firebase";
import { inisialNama } from "@/lib/format";
import type { Member } from "@/lib/types";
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

export function AkunPanel() {
  const { status, data } = useCollection<Member>("members");
  const [pilih, setPilih] = useState<Member | null>(null);
  const [role, setRole] = useState("");
  const [organisasi, setOrganisasi] = useState("");
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState("");
  const [proses, setProses] = useState(false);
  const [hapus, setHapus] = useState<Member | null>(null);
  const [sedangHapus, setSedangHapus] = useState(false);

  const urut = useMemo(
    () => [...data].sort((a, b) => (a.nama || "").localeCompare(b.nama || "")),
    [data],
  );

  function bukaEdit(member: Member) {
    setPilih(member);
    setRole(member.role ?? "");
    setOrganisasi(member.organisasi ?? "");
    setVerified(Boolean(member.verified));
    setError("");
  }

  async function simpan(event: FormEvent) {
    event.preventDefault();
    if (!pilih) return;
    setProses(true);
    setError("");
    try {
      await updateDoc(doc(getDb(), "members", pilih.id), { role: role.trim(), organisasi, verified });
      setPilih(null);
    } catch (err) {
      console.error("Gagal menyimpan akun:", err);
      setError("Gagal menyimpan. Cek Firestore Rules dan coba lagi.");
    } finally {
      setProses(false);
    }
  }

  async function hapusAkun() {
    if (!hapus) return;
    setSedangHapus(true);
    try {
      // Tandai uid ini dicabut: rules menolak membersPrivate baru untuk uid ini
      // walau yang bersangkutan tahu kode undangan yang masih berlaku.
      await setDoc(doc(getDb(), "revokedMembers", hapus.id), { dicabutPada: serverTimestamp() });
      if (hapus.username) await deleteDoc(doc(getDb(), "usernames", hapus.username.toLowerCase()));
      await deleteDoc(doc(getDb(), "membersPrivate", hapus.id));
      await deleteDoc(doc(getDb(), "members", hapus.id));
      setHapus(null);
    } catch (err) {
      console.error("Gagal menghapus akun:", err);
    } finally {
      setSedangHapus(false);
    }
  }

  return (
    <Panel
      title="Akun anggota"
      note="Akun yang mendaftar sendiri lewat halaman Daftar. Admin bisa memberi jabatan dan centang biru."
    >
      {status === "loading" && <EmptyState>Memuat akun anggota...</EmptyState>}
      {status === "error" && <EmptyState>Gagal memuat akun. Muat ulang halaman atau cek Firestore Rules.</EmptyState>}
      {status === "ready" && urut.length === 0 && <EmptyState>Belum ada anggota yang membuat akun.</EmptyState>}

      {status === "ready" && urut.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {urut.map((member) => (
            <li key={member.id} className="rounded-[22px] border border-line/80 bg-paper/60 p-3">
              <div className="flex items-center gap-3">
                <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-line">
                  {member.foto ? (
                    <Image src={mediaUrl(member.foto)} alt="" fill sizes="48px" className="object-cover" />
                  ) : (
                    <span className="text-sm font-extrabold text-osis">{inisialNama(member.nama || member.username)}</span>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate text-sm font-bold">
                    {member.nama || "(tanpa nama)"}
                    {member.verified && (
                      <span className="grid size-4 shrink-0 place-items-center rounded-full bg-osis text-[10px] font-bold text-on-osis">
                        ✓
                      </span>
                    )}
                  </p>
                  <p className="truncate text-xs text-muted">@{member.username}</p>
                </div>
              </div>
              <p className="mt-2 truncate text-xs font-semibold text-muted">
                {[member.organisasi, member.role].filter(Boolean).join(" • ") || "Belum ada jabatan"}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => bukaEdit(member)}
                  className="min-h-9 rounded-xl px-2.5 text-xs font-semibold text-osis transition-colors hover:bg-osis/10"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setHapus(member)}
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
        open={Boolean(pilih)}
        onClose={() => setPilih(null)}
        title="Edit akun anggota"
        description={pilih ? `${pilih.nama || "(tanpa nama)"} — @${pilih.username}` : undefined}
      >
        <form onSubmit={simpan} className="space-y-4">
          <Field label="Organisasi">
            <select value={organisasi} onChange={(event) => setOrganisasi(event.target.value)} className={INPUT}>
              <option value="">Belum ditentukan</option>
              <option value="OSIS">OSIS</option>
              <option value="MPK">MPK</option>
            </select>
          </Field>

          <Field label="Jabatan / title">
            <input
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className={INPUT}
              placeholder="Ketua OSIS, Anggota Sie. Humas, dll"
            />
          </Field>

          <label className="flex items-start gap-2.5 rounded-2xl border border-line bg-paper p-3 text-sm">
            <input
              type="checkbox"
              checked={verified}
              onChange={(event) => setVerified(event.target.checked)}
              className="mt-0.5 size-4 accent-[var(--osis)]"
            />
            <span>
              <span className="block font-semibold">Centang biru (verified)</span>
              <span className="block text-xs leading-relaxed text-muted">
                Muncul di profil anggota sebagai tanda akun resmi.
              </span>
            </span>
          </label>

          {error && <Alert pesan={error} />}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setPilih(null)} className={TOMBOL_KEDUA}>
              Batal
            </button>
            <button type="submit" disabled={proses} className={TOMBOL_UTAMA}>
              {proses ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(hapus)}
        judul="Hapus akun anggota?"
        pesan="Profil, username, dan data privatnya dihapus. Akun Firebase Auth tidak bisa dihapus dari client."
        onBatal={() => setHapus(null)}
        onKonfirmasi={hapusAkun}
        sedangProses={sedangHapus}
      />
    </Panel>
  );
}
