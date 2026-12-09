"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { denganTimeout, keluarAkun, periksaPeran, pesanAuth } from "@/lib/auth";
import { getAuthClient, getDb } from "@/lib/firebase";
import { AuthCard } from "./auth-card";
import { Alert, Field, INPUT, TOMBOL_UTAMA } from "@/components/admin/ui";

export function MasukForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [lihat, setLihat] = useState(false);
  const [proses, setProses] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [sesi, setSesi] = useState<{ admin: boolean; email: string } | null>(null);

  // Kalau sudah ada sesi, tampilkan pintasan. Jangan pindah halaman otomatis:
  // pengguna mungkin ingin masuk dengan akun lain tanpa terlempar balik.
  useEffect(() => {
    return onAuthStateChanged(getAuthClient(), async (user) => {
      if (!user) {
        setSesi(null);
        return;
      }
      try {
        const { admin, anggota } = await periksaPeran(user.uid);
        setSesi(admin || anggota ? { admin, email: user.email ?? "" } : null);
      } catch {
        setSesi(null);
      }
    });
  }, []);

  async function masuk(event: FormEvent) {
    event.preventDefault();
    setError("");
    setInfo("");
    setProses(true);

    const id = identifier.trim();

    try {
      if (!id.includes("@")) {
        setError("Pakai alamat email ya. Login/reset pakai username sudah dinonaktifkan demi keamanan.");
        return;
      }
      const email = id;

      const kredensial = await denganTimeout(
        signInWithEmailAndPassword(getAuthClient(), email, password),
      );
      const { admin, anggota } = await denganTimeout(periksaPeran(kredensial.user.uid), 15);

      if (admin) {
        router.replace("/admin");
        return;
      }

      if (anggota) {
        router.replace("/profil");
        return;
      }

      await keluarAkun();
      setError("Akun ini belum terdaftar sebagai anggota. Daftar dulu dengan kode undangan.");
    } catch (err) {
      const kode = (err as { code?: string }).code;
      setError(
        kode === "timeout"
          ? "Pemeriksaan akun kelamaan. Coba lagi."
          : pesanAuth(kode),
      );
    } finally {
      setProses(false);
    }
  }

  async function lupaPassword() {
    setError("");
    setInfo("");

    const id = identifier.trim();
    if (!id) {
      setError("Isi alamat email dulu, lalu klik lupa password.");
      return;
    }

    setProses(true);
    try {
      if (!id.includes("@")) {
        setError("Pakai alamat email ya. Login/reset pakai username sudah dinonaktifkan demi keamanan.");
        return;
      }
      const email = id;

      await sendPasswordResetEmail(getAuthClient(), email);
      setInfo(`Kalau ${email} terdaftar, link reset password sudah dikirim. Cek inbox dan folder spam.`);
    } catch (err) {
      const kode = (err as { code?: string }).code;
      setError(
        kode === "auth/user-not-found"
          ? "Email ini belum terdaftar sebagai akun."
          : pesanAuth(kode),
      );
    } finally {
      setProses(false);
    }
  }

  return (
    <AuthCard
      judul="Masuk akun"
      deskripsi="Satu pintu untuk anggota dan admin. Setelah masuk, kamu diarahkan sesuai akses akun."
      kembali="/"
      labelKembali="Kembali ke situs"
      footer={
        <p className="text-muted">
          Belum punya akun?{" "}
          <Link href="/daftar" className="font-semibold text-osis transition-opacity hover:opacity-80">
            Daftar dengan kode undangan
          </Link>
        </p>
      }
    >
      {sesi && (
        <div className="mb-4 rounded-2xl border border-line bg-paper p-3 text-sm">
          <p className="font-semibold">
            Kamu sudah masuk{sesi.email ? ` sebagai ${sesi.email}` : ""}.
          </p>
          <Link
            href={sesi.admin ? "/admin" : "/profil"}
            className="mt-1 inline-flex font-semibold text-osis transition-opacity hover:opacity-80"
          >
            {sesi.admin ? "Buka dashboard" : "Buka profil"}
          </Link>
        </div>
      )}

      <form onSubmit={masuk} className="space-y-4">
        <Field label="Email">
          <input
            required
            type="email"
            autoComplete="email"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            className={INPUT}
            placeholder="email@contoh.com"
          />
        </Field>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <label htmlFor="masuk-password" className="text-sm font-semibold">
              Password
            </label>
            <button
              type="button"
              onClick={lupaPassword}
              disabled={proses}
              className="min-h-8 rounded-lg px-1 text-xs font-semibold text-osis transition-opacity hover:opacity-80 disabled:opacity-60"
            >
              Lupa password?
            </button>
          </div>
          <div className="relative">
            <input
              id="masuk-password"
              type={lihat ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={`${INPUT} pr-24`}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setLihat((nilai) => !nilai)}
              className="absolute right-1.5 top-1/2 min-h-9 -translate-y-1/2 rounded-xl px-3 text-xs font-semibold text-muted transition-colors hover:bg-paper hover:text-ink"
            >
              {lihat ? "Sembunyikan" : "Tampilkan"}
            </button>
          </div>
        </div>

        {error && <Alert pesan={error} />}
        {info && <Alert pesan={info} tipe="sukses" />}

        <button type="submit" disabled={proses} className={`${TOMBOL_UTAMA} w-full`}>
          {proses ? "Memeriksa akun..." : "Masuk"}
        </button>
      </form>
    </AuthCard>
  );
}
