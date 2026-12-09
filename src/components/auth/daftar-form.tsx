"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { denganTimeout, pesanAuth } from "@/lib/auth";
import { getAuthClient, getDb } from "@/lib/firebase";
import type { Organisasi } from "@/lib/types";
import { AuthCard } from "./auth-card";
import { Alert, Field, INPUT, TOMBOL_UTAMA } from "@/components/admin/ui";

export function DaftarForm() {
  const router = useRouter();
  const [nama, setNama] = useState("");
  const [username, setUsername] = useState("");
  const [organisasi, setOrganisasi] = useState<Organisasi>("OSIS");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [kode, setKode] = useState("");
  const [lihat, setLihat] = useState(false);
  const [proses, setProses] = useState(false);
  const [error, setError] = useState("");
  const [tahap, setTahap] = useState("");

  async function daftar(event: FormEvent) {
    event.preventDefault();
    setError("");

    const namaBersih = nama.trim();
    const user = username.trim().toLowerCase();
    const emailBersih = email.trim();

    if (!/^[a-z0-9_]{3,20}$/.test(user)) {
      setError("Username hanya boleh huruf kecil, angka, underscore, 3-20 karakter.");
      return;
    }
    if (["admin", "osis", "mpk", "guru", "pengurus", "resmi", "osismpk"].includes(user)) {
      setError("Username itu khusus pengurus. Pakai username lain ya.");
      return;
    }

    setProses(true);
    setTahap("Mengecek username...");
    let baru: Awaited<ReturnType<typeof createUserWithEmailAndPassword>>["user"] | null = null;

    try {
      const snap = await denganTimeout(getDoc(doc(getDb(), "usernames", user)));
      if (snap.exists()) {
        setError("Username sudah dipakai. Coba yang lain.");
        return;
      }

      setTahap("Membuat akun...");
      const kredensial = await denganTimeout(
        createUserWithEmailAndPassword(getAuthClient(), emailBersih, password),
        25,
      );
      baru = kredensial.user;

      setTahap("Memverifikasi kode undangan...");
      await denganTimeout(
        setDoc(doc(getDb(), "membersPrivate", baru.uid), {
          email: emailBersih,
          kodeDipakai: kode.trim(),
        }),
        25,
      );

      setTahap("Menyiapkan profil...");
      await denganTimeout(
        setDoc(doc(getDb(), "members", baru.uid), {
          nama: namaBersih,
          username: user,
          organisasi,
          role: "",
          bio: "",
          foto: "",
          createdAt: serverTimestamp(),
        }),
        25,
      );
      await denganTimeout(
        setDoc(doc(getDb(), "usernames", user), {
          uid: baru.uid,
        }),
        25,
      );

      router.replace("/profil");
    } catch (err) {
      const kodeError = (err as { code?: string }).code;

      // Timeout ambigu: jangan hapus akun yang mungkin sudah jadi.
      if (baru && kodeError !== "timeout") {
        try {
          await baru.delete();
        } catch (hapusError) {
          console.error("Gagal membersihkan akun:", hapusError);
        }
      }

      if (kodeError === "permission-denied") {
        setError("Kode undangan salah. Tanya ulang ke pengurus OSIS/MPK.");
      } else if (kodeError === "timeout") {
        setError("Prosesnya kelamaan. Cek halaman Profil dulu, mungkin akun sudah terbuat.");
      } else {
        setError(pesanAuth(kodeError));
      }
    } finally {
      setProses(false);
      setTahap("");
    }
  }

  return (
    <AuthCard
      judul="Daftar akun anggota"
      deskripsi="Khusus anggota OSIS & MPK. Butuh kode undangan dari admin."
      footer={
        <p className="text-muted">
          Sudah punya akun?{" "}
          <Link href="/masuk" className="font-semibold text-osis transition-opacity hover:opacity-80">
            Masuk di sini
          </Link>
        </p>
      }
    >
      <form onSubmit={daftar} className="space-y-4">
        <Field label="Nama lengkap">
          <input
            required
            value={nama}
            onChange={(event) => setNama(event.target.value)}
            className={INPUT}
            placeholder="Nama kamu"
          />
        </Field>

        <Field label="Username" hint="Huruf kecil, angka, underscore. 3-20 karakter.">
          <input
            required
            pattern="[a-zA-Z0-9_]{3,20}"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className={INPUT}
            placeholder="username"
            autoComplete="username"
          />
        </Field>

        <Field label="Organisasi" hint="Pilih organisasi tempat kamu bertugas. Ini tampil sebagai tag di profil dan obrolan.">
          <select
            value={organisasi}
            onChange={(event) => setOrganisasi(event.target.value as Organisasi)}
            className={INPUT}
          >
            <option value="OSIS">OSIS</option>
            <option value="MPK">MPK</option>
          </select>
        </Field>

        <Field label="Email">
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={INPUT}
            placeholder="email@contoh.com"
            autoComplete="email"
          />
        </Field>

        <Field label="Password">
          <div className="relative">
            <input
              type={lihat ? "text" : "password"}
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={`${INPUT} pr-24`}
              placeholder="Minimal 6 karakter"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setLihat((nilai) => !nilai)}
              className="absolute right-1.5 top-1/2 min-h-9 -translate-y-1/2 rounded-xl px-3 text-xs font-semibold text-muted transition-colors hover:bg-paper hover:text-ink"
            >
              {lihat ? "Sembunyikan" : "Tampilkan"}
            </button>
          </div>
        </Field>

        <Field label="Kode undangan">
          <input
            required
            value={kode}
            onChange={(event) => setKode(event.target.value)}
            className={INPUT}
            placeholder="Minta ke pengurus OSIS/MPK"
          />
        </Field>

        {error && <Alert pesan={error} />}

        <button type="submit" disabled={proses} className={`${TOMBOL_UTAMA} w-full`}>
          {proses ? tahap || "Memproses..." : "Daftar"}
        </button>
      </form>
    </AuthCard>
  );
}
