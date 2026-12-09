"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Timestamp,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { getDb } from "@/lib/firebase";
import { getGithubToken, setGithubToken } from "@/lib/github-upload";
import {
  Alert,
  Field,
  INPUT,
  Panel,
  TOMBOL_KEDUA,
  TOMBOL_UTAMA,
} from "../ui";

type AdminItem = { id: string; email?: string };

export function PengaturanPanel({ uid }: { uid: string }) {
  const [kode, setKode] = useState("");
  const [statusKode, setStatusKode] = useState("");
  const [tipeKode, setTipeKode] = useState<"info" | "sukses" | "error">("info");
  const [prosesKode, setProsesKode] = useState(false);
  const [statusScrub, setStatusScrub] = useState("");
  const [prosesScrub, setProsesScrub] = useState(false);

  const [username, setUsername] = useState("");
  const [statusAdmin, setStatusAdmin] = useState("");
  const [tipeAdmin, setTipeAdmin] = useState<"info" | "sukses" | "error">("info");
  const [prosesAdmin, setProsesAdmin] = useState(false);

  const [daftarAdmin, setDaftarAdmin] = useState<AdminItem[]>([]);
  const [statusDaftar, setStatusDaftar] = useState("");

  const [token, setToken] = useState("");
  const [statusToken, setStatusToken] = useState("");
  const [tipeToken, setTipeToken] = useState<"info" | "sukses" | "error">("info");

  const muatAdmin = useCallback(async () => {
    setStatusDaftar("Memuat daftar admin...");
    try {
      const snap = await getDocs(collection(getDb(), "admins"));
      setDaftarAdmin(snap.docs.map((item) => ({ id: item.id, ...item.data() })) as AdminItem[]);
      setStatusDaftar("");
    } catch (error) {
      console.error("Gagal memuat admin:", error);
      setStatusDaftar("Gagal memuat daftar admin. Cek Firestore Rules.");
    }
  }, []);

  useEffect(() => {
    setToken(getGithubToken());
    muatAdmin();

    (async () => {
      try {
        const snap = await getDoc(doc(getDb(), "settings", "kodeUndangan"));
        if (snap.exists()) setKode(String(snap.data().kode ?? ""));
      } catch (error) {
        console.error("Gagal memuat kode undangan:", error);
        setTipeKode("error");
        setStatusKode("Gagal memuat kode undangan. Cek Firestore Rules.");
      }
    })();
  }, [muatAdmin]);

  async function simpanKode() {
    const bersih = kode.trim();
    if (bersih.length < 8) {
      setTipeKode("error");
      setStatusKode("Kode minimal 8 karakter supaya tidak gampang ditebak. Buat yang acak dan panjang.");
      return;
    }
    setProsesKode(true);
    setTipeKode("info");
    setStatusKode("Menyimpan...");
    try {
      await setDoc(doc(getDb(), "settings", "kodeUndangan"), {
        kode: bersih,
        berlakuSampai: Timestamp.fromDate(new Date(Date.now() + 30 * 24 * 3600 * 1000)),
      });
      setTipeKode("sukses");
      setStatusKode("Kode disimpan dan berlaku 30 hari. Kode lama otomatis tidak berlaku untuk pendaftar baru.");
    } catch (error) {
      console.error("Gagal menyimpan kode:", error);
      setTipeKode("error");
      setStatusKode("Gagal menyimpan. Cek Firestore Rules.");
    } finally {
      setProsesKode(false);
    }
  }

  // Migrasi keamanan: hapus field email dari dokumen registry lama.
  // Registry baru hanya menyimpan uid; email tidak lagi terekspos publik.
  async function bersihkanEmailRegistry() {
    setProsesScrub(true);
    setStatusScrub("");
    try {
      const snap = await getDocs(collection(getDb(), "usernames"));
      let dibersihkan = 0;
      for (const dokumen of snap.docs) {
        if ("email" in dokumen.data()) {
          await updateDoc(dokumen.ref, { email: deleteField() });
          dibersihkan += 1;
        }
      }
      setStatusScrub(
        dibersihkan > 0
          ? `Selesai. ${dibersihkan} dokumen registry dibersihkan dari field email.`
          : "Tidak ada dokumen registry yang masih menyimpan email."
      );
    } catch (error) {
      console.error("Gagal membersihkan registry:", error);
      setStatusScrub("Gagal membersihkan. Coba lagi.");
    } finally {
      setProsesScrub(false);
    }
  }

  async function jadikanAdmin() {
    const nama = username.trim().toLowerCase();
    if (!nama) {
      setTipeAdmin("error");
      setStatusAdmin("Isi username dulu.");
      return;
    }

    setProsesAdmin(true);
    setTipeAdmin("info");
    setStatusAdmin("Memproses...");
    try {
      const snap = await getDoc(doc(getDb(), "usernames", nama));
      if (!snap.exists()) {
        setTipeAdmin("error");
        setStatusAdmin("Username tidak ditemukan. Pastikan anggota sudah mendaftar.");
        return;
      }
      const { uid: targetUid, email } = snap.data() as { uid: string; email?: string };
      await setDoc(doc(getDb(), "admins", targetUid), { email, updatedAt: serverTimestamp() });

      // Admin langsung tampil terverifikasi di profil publiknya.
      const memberRef = doc(getDb(), "members", targetUid);
      const memberSnap = await getDoc(memberRef);
      if (memberSnap.exists()) {
        const data = memberSnap.data() as { role?: string };
        await updateDoc(memberRef, {
          verified: true,
          ...(data.role ? {} : { role: "Admin" }),
        }).catch(() => {});
      }

      setTipeAdmin("sukses");
      setStatusAdmin(`@${nama} sekarang jadi admin.`);
      setUsername("");
      muatAdmin();
    } catch (error) {
      console.error("Gagal menjadikan admin:", error);
      setTipeAdmin("error");
      setStatusAdmin("Gagal memproses. Cek Firestore Rules.");
    } finally {
      setProsesAdmin(false);
    }
  }

  async function cabutAdmin(item: AdminItem) {
    if (!confirm(`Cabut akses admin untuk ${item.email || item.id}?`)) return;
    try {
      await deleteDoc(doc(getDb(), "admins", item.id));

      // Kalau jabatannya hanya "Admin", ikut bersihkan centang birunya.
      const memberRef = doc(getDb(), "members", item.id);
      const memberSnap = await getDoc(memberRef).catch(() => null);
      if (memberSnap?.exists() && memberSnap.data().role === "Admin") {
        await updateDoc(memberRef, { role: "", verified: false }).catch(() => {});
      }

      muatAdmin();
    } catch (error) {
      console.error("Gagal mencabut admin:", error);
      alert("Gagal mencabut akses admin. Coba lagi.");
    }
  }

  function simpanToken() {
    setGithubToken(token);
    setTipeToken("sukses");
    setStatusToken(token.trim() ? "Token tersimpan di tab ini." : "Token dihapus dari tab ini.");
  }

  return (
    <div className="space-y-5">
      <Panel title="Kode undangan" note="Dipakai anggota untuk mendaftar akun. Ganti kapan saja.">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Field label="Kode undangan aktif">
              <input
                value={kode}
                onChange={(event) => setKode(event.target.value)}
                className={INPUT}
                placeholder="Contoh: OSISMPK2026"
              />
            </Field>
          </div>
          <button type="button" onClick={simpanKode} disabled={prosesKode} className={TOMBOL_UTAMA}>
            {prosesKode ? "Menyimpan..." : "Simpan kode"}
          </button>
        </div>
        {statusKode && (
          <div className="mt-3">
            <Alert pesan={statusKode} tipe={tipeKode === "error" ? "error" : "sukses"} />
          </div>
        )}
        <p className="mt-3 text-xs leading-relaxed text-muted">
          Kode berlaku 30 hari sejak disimpan. Registry username lama yang masih menyimpan email bisa
          dibersihkan sekali jalan dari tombol di bawah.
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <button type="button" onClick={bersihkanEmailRegistry} disabled={prosesScrub} className={`${TOMBOL_KEDUA} min-h-9 px-3 text-xs`}>
            {prosesScrub ? "Membersihkan..." : "Bersihkan email lama dari registry"}
          </button>
          {statusScrub && <span className="text-xs text-muted">{statusScrub}</span>}
        </div>
      </Panel>

      <Panel
        title="Akses admin"
        note="Cari anggota lewat username, lalu beri akses dashboard. Admin otomatis dapat centang biru di profil publik."
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Field label="Username anggota">
              <input
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className={INPUT}
                placeholder="username"
              />
            </Field>
          </div>
          <button type="button" onClick={jadikanAdmin} disabled={prosesAdmin} className={TOMBOL_UTAMA}>
            {prosesAdmin ? "Memproses..." : "Jadikan admin"}
          </button>
        </div>
        {statusAdmin && (
          <div className="mt-3">
            <Alert pesan={statusAdmin} tipe={tipeAdmin === "error" ? "error" : "sukses"} />
          </div>
        )}

        <div className="mt-5 border-t border-line/70 pt-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold">Admin aktif</p>
            <button type="button" onClick={muatAdmin} className={`${TOMBOL_KEDUA} min-h-9 px-3 text-xs`}>
              Muat ulang
            </button>
          </div>
          {statusDaftar && <p className="mt-2 text-xs text-muted">{statusDaftar}</p>}
          <ul className="mt-2 divide-y divide-line/70 rounded-2xl border border-line/70">
            {daftarAdmin.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm">
                <span className="min-w-0 break-all">
                  {item.email || item.id}
                  {item.id === uid && <span className="ml-1.5 text-xs text-muted">(kamu)</span>}
                </span>
                {item.id !== uid && (
                  <button
                    type="button"
                    onClick={() => cabutAdmin(item)}
                    className="min-h-9 rounded-xl px-2.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-500/10 dark:text-red-400"
                  >
                    Cabut
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </Panel>

      <Panel
        title="Token GitHub"
        note="Dipakai untuk upload foto langsung dari form. Disimpan di sessionStorage tab ini saja, hilang saat tab ditutup."
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Field label="Personal access token">
              <input
                type="password"
                value={token}
                onChange={(event) => setToken(event.target.value)}
                className={INPUT}
                placeholder="ghp_..."
                autoComplete="off"
              />
            </Field>
          </div>
          <button type="button" onClick={simpanToken} className={TOMBOL_UTAMA}>
            Simpan token
          </button>
        </div>
        {statusToken && (
          <div className="mt-3">
            <Alert pesan={statusToken} tipe={tipeToken === "error" ? "error" : "sukses"} />
          </div>
        )}
        <p className="mt-3 rounded-2xl border border-line bg-paper px-3.5 py-3 text-xs leading-relaxed text-muted">
          Token butuh izin <strong>Contents: Read and write</strong> pada repo media. Jangan pakai token
          akun pribadi di komputer bersama.
        </p>
      </Panel>
    </div>
  );
}
