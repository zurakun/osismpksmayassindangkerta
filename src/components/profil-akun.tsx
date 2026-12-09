"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { collection, doc, getDoc, onSnapshot, query, updateDoc, where, writeBatch } from "firebase/firestore";
import { mediaUrl } from "@/config/site";
import { useAuthUser } from "@/hooks/use-auth-user";
import { keluarAkun } from "@/lib/auth";
import { getDb } from "@/lib/firebase";
import { formatTanggal, inisialNama } from "@/lib/format";
import type { Berita, Member } from "@/lib/types";
import { UploadFoto } from "@/components/admin/upload-foto";
import { getGithubToken, setGithubToken } from "@/lib/github-upload";
import {
  Alert,
  AREA,
  Field,
  INPUT,
  TOMBOL_KEDUA,
  TOMBOL_UTAMA,
} from "@/components/admin/ui";

type Status = "memuat" | "siap" | "admin" | "tamu" | "tidak-ada" | "gagal";

export function ProfilAkun() {
  const router = useRouter();
  const params = useSearchParams();
  const target = (params.get("u") ?? "").trim().toLowerCase();
  const { user, memuat } = useAuthUser();

  const [status, setStatus] = useState<Status>("memuat");
  const [profil, setProfil] = useState<Member | null>(null);
  const [adminView, setAdminView] = useState(false);
  const [editBuka, setEditBuka] = useState(false);
  const [nama, setNama] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [foto, setFoto] = useState("");
  const [token, setToken] = useState("");

  const [error, setError] = useState("");
  const [proses, setProses] = useState(false);
  const [info, setInfo] = useState("");

  const readOnly = Boolean(target);

  useEffect(() => {
    if (!target && memuat) return;

    let unsub: (() => void) | undefined;
    let batal = false;
    setStatus("memuat");
    setProfil(null);
    setAdminView(false);

    async function mulai() {
      try {
        let uid = user?.uid ?? "";

        if (target) {
          const username = await getDoc(doc(getDb(), "usernames", target));
          if (!username.exists()) {
            if (!batal) setStatus("tidak-ada");
            return;
          }
          uid = String(username.data().uid ?? "");
        } else if (!uid) {
          if (!batal) setStatus("tamu");
          return;
        }

        if (!uid) {
          if (!batal) setStatus("tidak-ada");
          return;
        }

        // Admin tetap bisa membuka halaman profil walau belum punya profil anggota.
        let admin = false;
        if (!target) {
          try {
            admin = (await getDoc(doc(getDb(), "admins", uid))).exists();
          } catch (err) {
            if ((err as { code?: string }).code !== "permission-denied") throw err;
          }
        }

        unsub = onSnapshot(
          doc(getDb(), "members", uid),
          (snap) => {
            if (batal) return;

            if (snap.exists()) {
              const data = { id: snap.id, ...snap.data() } as Member;
              // Registry (usernames) harus sinkron dengan username kanonis di members.
              // Alias liar yang tidak cocok dianggap tidak ditemukan.
              if (target && (data.username ?? "").trim().toLowerCase() !== target) {
                setStatus("tidak-ada");
                return;
              }
              setProfil(data);
              setAdminView(admin);
              setStatus("siap");
              return;
            }

            if (admin) {
              setProfil(null);
              setAdminView(true);
              setStatus("admin");
              return;
            }

            setStatus("tidak-ada");
          },
          (err) => {
            console.error("Gagal memuat profil:", err);
            if (!batal) setStatus("gagal");
          },
        );
      } catch (err) {
        console.error("Gagal menyiapkan profil:", err);
        if (!batal) setStatus("gagal");
      }
    }

    mulai();
    return () => {
      batal = true;
      unsub?.();
    };
  }, [target, user, memuat]);

  async function keluar() {
    await keluarAkun();
    router.replace("/profil");
  }

  function bukaEdit() {
    if (!profil) return;
    setNama(profil.nama ?? "");
    setUsername(profil.username ?? "");
    setBio(profil.bio ?? "");
    setFoto(profil.foto ?? "");
    setToken(getGithubToken());
    setError("");
    setInfo("");
    setEditBuka(true);
  }

  function simpanToken() {
    setGithubToken(token);
    setInfo(token.trim() ? "Token tersimpan di tab ini." : "Token dihapus.");
  }

  async function simpan(event: FormEvent) {
    event.preventDefault();
    if (!user || readOnly || !profil) return;
    setError("");
    setInfo("");

    const namaBersih = nama.trim();
    const usernameBaru = username.trim().toLowerCase();
    const usernameLama = (profil.username ?? "").trim().toLowerCase();
    const bioBersih = bio.trim();
    const fotoBersih = foto.trim();

    if (!namaBersih) {
      setError("Nama tidak boleh kosong.");
      return;
    }
    if (!/^[a-z0-9_]{3,20}$/.test(usernameBaru)) {
      setError("Username hanya boleh huruf kecil, angka, underscore, 3-20 karakter.");
      return;
    }
    if (["admin", "osis", "mpk", "guru", "pengurus", "resmi", "osismpk"].includes(usernameBaru)) {
      setError("Username itu khusus pengurus. Pakai username lain ya.");
      return;
    }

    setProses(true);
    try {
      const db = getDb();

      if (usernameBaru !== usernameLama) {
        const usernameRef = doc(db, "usernames", usernameBaru);
        const usernameSnap = await getDoc(usernameRef);
        if (usernameSnap.exists() && String(usernameSnap.data().uid ?? "") !== user.uid) {
          setError("Username sudah dipakai. Coba yang lain.");
          return;
        }

        const batch = writeBatch(db);
        if (usernameLama) {
          batch.delete(doc(db, "usernames", usernameLama));
        }
        batch.set(usernameRef, {
          uid: user.uid,
        });
        batch.update(doc(db, "members", user.uid), {
          nama: namaBersih,
          username: usernameBaru,
          bio: bioBersih,
          foto: fotoBersih,
        });
        await batch.commit();
      } else {
        await updateDoc(doc(db, "members", user.uid), {
          nama: namaBersih,
          bio: bioBersih,
          foto: fotoBersih,
        });
      }

      setEditBuka(false);
      setInfo("Profil tersimpan.");
      router.replace("/profil");
    } catch (err) {
      console.error("Gagal menyimpan profil:", err);
      const code = (err as { code?: string }).code;
      if (code === "permission-denied") {
        setError("Gagal menyimpan (izin ditolak). Pastikan Firestore Rules terbaru sudah di-deploy.");
      } else {
        setError("Gagal menyimpan. Cek koneksi, lalu coba lagi.");
      }
    } finally {
      setProses(false);
    }
  }

  async function buatProfil(event: FormEvent) {
    event.preventDefault();
    if (!user || readOnly) return;
    setError("");
    setInfo("");

    const namaBersih = nama.trim();
    const usernameBaru = username.trim().toLowerCase();
    const bioBersih = bio.trim();
    const fotoBersih = foto.trim();

    if (!namaBersih) {
      setError("Nama tidak boleh kosong.");
      return;
    }
    if (!/^[a-z0-9_]{3,20}$/.test(usernameBaru)) {
      setError("Username hanya boleh huruf kecil, angka, underscore, 3-20 karakter.");
      return;
    }
    if (["admin", "osis", "mpk", "guru", "pengurus", "resmi", "osismpk"].includes(usernameBaru)) {
      setError("Username itu khusus pengurus. Pakai username lain ya.");
      return;
    }

    setProses(true);
    try {
      const db = getDb();
      const usernameRef = doc(db, "usernames", usernameBaru);
      const usernameSnap = await getDoc(usernameRef);
      if (usernameSnap.exists() && String(usernameSnap.data().uid ?? "") !== user.uid) {
        setError("Username sudah dipakai. Coba yang lain.");
        return;
      }

      const batch = writeBatch(db);
      batch.set(doc(db, "membersPrivate", user.uid), {
        email: user.email ?? "",
        kodeDipakai: "admin",
        dibuatOlehAdmin: true,
      }, { merge: true });
      batch.set(doc(db, "members", user.uid), {
        nama: namaBersih,
        username: usernameBaru,
        role: "Admin",
        bio: bioBersih,
        foto: fotoBersih,
        verified: true,
      }, { merge: true });
      batch.set(usernameRef, {
        uid: user.uid,
      });
      await batch.commit();

      setEditBuka(false);
      setInfo("Profil anggota berhasil dibuat.");
      router.replace("/profil");
    } catch (err) {
      console.error("Gagal membuat profil:", err);
      const code = (err as { code?: string }).code;
      if (code === "permission-denied") {
        setError("Gagal menyimpan (izin ditolak). Deploy Firestore Rules terbaru dulu.");
      } else {
        setError("Gagal membuat profil. Cek koneksi, lalu coba lagi.");
      }
    } finally {
      setProses(false);
    }
  }

  if (status === "memuat") {
    return (
      <div className="rounded-[28px] border border-line/80 bg-surface p-6 shadow-soft" role="status">
        <div className="flex items-center gap-4">
          <span className="size-16 animate-pulse rounded-full bg-line/60" />
          <div className="flex-1 space-y-2">
            <span className="block h-4 w-40 animate-pulse rounded-full bg-line/60" />
            <span className="block h-3 w-24 animate-pulse rounded-full bg-line/40" />
          </div>
        </div>
        <p className="mt-5 text-sm text-muted">Memuat profil...</p>
      </div>
    );
  }

  if (status === "tamu") {
    return (
      <div className="rounded-[28px] border border-line/80 bg-surface p-6 shadow-soft sm:p-8">
        <p className="text-sm font-semibold text-osis">Akun anggota</p>
        <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.04em]">
          Masuk buat lihat profilmu
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          Profil anggota dipakai untuk menyimpan nama, bio, dan foto. Akun ini terpisah dari akses admin.
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Link href="/masuk" className={TOMBOL_UTAMA}>
            Masuk akun
          </Link>
          <Link href="/daftar" className={TOMBOL_KEDUA}>
            Daftar dengan kode undangan
          </Link>
        </div>
      </div>
    );
  }

  if (status === "admin") {
    const namaAdmin = user?.displayName?.trim() || user?.email?.split("@")[0] || "Admin";
    const emailAdmin = user?.email ?? "";

    return (
      <div className="space-y-5">
        <section className="reveal overflow-hidden rounded-[30px] border border-line/80 bg-surface shadow-soft">
          <div
            aria-hidden="true"
            className="h-24 bg-[radial-gradient(80%_120%_at_20%_0%,color-mix(in_srgb,var(--osis)_18%,transparent),transparent_70%)] sm:h-28"
          />
          <div className="px-5 pb-6 sm:px-7">
            <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <span className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-surface bg-line shadow-soft sm:size-28">
                  <span className="text-2xl font-extrabold text-osis">{inisialNama(namaAdmin)}</span>
                </span>
                <div className="min-w-0 pb-1">
                  <h1 className="flex items-center gap-2 text-balance text-2xl font-extrabold leading-tight tracking-[-0.035em] sm:text-3xl">
                    {namaAdmin}
                    <span
                      title="Admin terverifikasi"
                      className="grid size-5 shrink-0 place-items-center rounded-full bg-osis text-xs font-bold text-on-osis"
                    >
                      ✓
                    </span>
                  </h1>
                  <p className="mt-0.5 break-all text-sm text-muted">{emailAdmin}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link href="/admin" className={TOMBOL_UTAMA}>
                  Buka dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setNama(namaAdmin);
                    setUsername((user?.email?.split("@")[0] ?? "").toLowerCase().replace(/[^a-z0-9_]/g, "_").slice(0, 20));
                    setBio("");
                    setFoto("");
                    setError("");
                    setInfo("");
                    setEditBuka((v) => !v);
                  }}
                  className={TOMBOL_KEDUA}
                >
                  {editBuka ? "Tutup" : "Buat profil publik"}
                </button>
                <button type="button" onClick={keluar} className={TOMBOL_KEDUA}>
                  Keluar
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-osis/10 px-3 py-1 text-sm font-semibold text-osis">Admin</span>
              <span className="rounded-full border border-line px-3 py-1 text-sm text-muted">Akses dashboard</span>
            </div>

            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted">
              Akun ini punya akses admin. Biar bisa posting berita dan punya profil publik seperti anggota, buat profil anggota dulu.
            </p>
          </div>
        </section>

        {info && !editBuka && <Alert pesan={info} tipe="sukses" />}

        {editBuka && (
          <section className="reveal rounded-[28px] border border-line/80 bg-surface p-5 shadow-soft sm:p-6">
            <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em]">Buat profil publik</h2>
            <p className="mt-1.5 text-sm text-muted">Profil ini akan tampil di halaman publik dan dipakai saat posting berita.</p>

            <form onSubmit={buatProfil} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nama">
                  <input value={nama} onChange={(event) => setNama(event.target.value)} className={INPUT} placeholder="Nama lengkap" />
                </Field>
                <Field label="Username" hint="Huruf kecil, angka, underscore. 3-20 karakter.">
                  <input
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    className={INPUT}
                    placeholder="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                  />
                </Field>
              </div>

              <Field label="Bio">
                <textarea rows={3} value={bio} onChange={(event) => setBio(event.target.value)} className={AREA} placeholder="Ceritakan sedikit tentang kamu" />
              </Field>

              <UploadFoto folder="profil" namaDasar={username || "profil"} onUploaded={(url) => setFoto(url)} />

              {error && <Alert pesan={error} />}

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setEditBuka(false)} className={TOMBOL_KEDUA}>
                  Batal
                </button>
                <button type="submit" disabled={proses} className={TOMBOL_UTAMA}>
                  {proses ? "Menyimpan..." : "Simpan profil"}
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    );
  }

  if (status === "tidak-ada" || status === "gagal") {
    return (
      <div className="rounded-[28px] border border-line/80 bg-surface p-6 shadow-soft sm:p-8">
        <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em]">
          {status === "tidak-ada" ? "Profil tidak ditemukan" : "Gagal memuat profil"}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {status === "tidak-ada"
            ? "Username ini belum terdaftar atau profilnya sudah dihapus."
            : "Cek koneksi dan Firestore Rules, lalu muat ulang halaman."}
        </p>
        <Link href="/profil" className={`${TOMBOL_KEDUA} mt-5`}>
          Ke profil sendiri
        </Link>
      </div>
    );
  }

  if (!profil) return null;

  return (
    <div className="space-y-5">
      <section className="reveal overflow-hidden rounded-[30px] border border-line/80 bg-surface shadow-soft">
        <div
          aria-hidden="true"
          className="h-24 bg-[radial-gradient(80%_120%_at_20%_0%,color-mix(in_srgb,var(--osis)_18%,transparent),transparent_70%)] sm:h-28"
        />
        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <span className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-surface bg-line shadow-soft sm:size-28">
                {profil.foto ? (
                  <Image src={mediaUrl(profil.foto)} alt="" fill sizes="112px" className="object-cover" />
                ) : (
                  <span className="text-2xl font-extrabold text-osis">{inisialNama(profil.nama || profil.username)}</span>
                )}
              </span>
              <div className="min-w-0 pb-1">
                <h1 className="flex items-center gap-2 text-balance text-2xl font-extrabold leading-tight tracking-[-0.035em] sm:text-3xl">
                  {profil.nama || "(tanpa nama)"}
                  {(profil.verified || adminView) && (
                    <span
                      className="grid size-5 shrink-0 place-items-center rounded-full bg-osis text-xs font-bold text-on-osis"
                      title={adminView ? "Admin terverifikasi" : "Akun terverifikasi"}
                    >
                      ✓
                    </span>
                  )}
                </h1>
                <p className="mt-0.5 text-sm text-muted">@{profil.username}</p>
              </div>
            </div>

            {!readOnly && (
              <div className="flex flex-wrap gap-2">
                {adminView && (
                  <Link href="/admin" className={TOMBOL_KEDUA}>
                    Dashboard
                  </Link>
                )}
                <button type="button" onClick={bukaEdit} className={TOMBOL_KEDUA}>
                  {editBuka ? "Tutup edit" : "Edit profil"}
                </button>
                <button
                  type="button"
                  onClick={keluar}
                  className="inline-flex min-h-11 items-center justify-center rounded-2xl px-3 text-sm font-semibold text-red-700 transition-colors hover:bg-red-500/10 dark:text-red-400"
                >
                  Keluar
                </button>
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {profil.organisasi && (
              <span
                className={`rounded-full px-3 py-1 text-sm font-semibold ${
                  profil.organisasi === "OSIS" ? "bg-osis/10 text-osis" : "bg-mpk/10 text-mpk"
                }`}
              >
                {profil.organisasi}
              </span>
            )}
            {profil.role || adminView ? (
              <span className="rounded-full bg-osis/10 px-3 py-1 text-sm font-semibold text-osis">
                {profil.role || "Admin"}
              </span>
            ) : (
              <span className="rounded-full border border-line px-3 py-1 text-sm text-muted">Anggota</span>
            )}
            <span className="rounded-full border border-line px-3 py-1 text-sm text-muted">
              {readOnly ? "Profil publik" : "Akun kamu"}
            </span>
          </div>

          <p className="mt-4 max-w-2xl whitespace-pre-wrap text-[15px] leading-relaxed text-muted">
            {profil.bio || "Belum ada bio."}
          </p>

          {readOnly && (
            <p className="mt-5 text-sm text-muted">
              Lagi lihat profil orang lain.{" "}
              <Link href="/profil" className="font-semibold text-osis hover:opacity-80">
                Ke profil sendiri
              </Link>
            </p>
          )}
        </div>
      </section>

      {info && !editBuka && <Alert pesan={info} tipe="sukses" />}

      {!readOnly && editBuka && (
        <section className="reveal rounded-[28px] border border-line/80 bg-surface p-5 shadow-soft sm:p-6">
          <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em]">Edit profil</h2>
          <p className="mt-1.5 text-sm text-muted">Nama, bio, dan foto bisa diubah kapan saja.</p>

          <form onSubmit={simpan} className="mt-5 space-y-4">
            <div className="flex items-center gap-4 rounded-2xl border border-line/70 bg-paper/70 p-3">
              <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-line/60">
                {foto ? (
                  // eslint-disable-next-line @next/next/no-img-element -- pratinjau URL bisa dari domain mana saja
                  <img src={mediaUrl(foto)} alt="" className="absolute inset-0 size-full object-cover" />
                ) : (
                  <span className="text-lg font-extrabold text-osis">{inisialNama(nama || username)}</span>
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{nama || "Nama anggota"}</p>
                <p className="truncate text-xs text-muted">@{username || "username"}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nama">
                <input value={nama} onChange={(event) => setNama(event.target.value)} className={INPUT} placeholder="Nama lengkap" />
              </Field>
              <Field label="Username" hint="Huruf kecil, angka, underscore. 3-20 karakter.">
                <input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className={INPUT}
                  placeholder="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                />
              </Field>
            </div>

            <Field label="Bio">
              <textarea
                rows={3}
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                className={AREA}
                placeholder="Ceritakan sedikit tentang kamu"
              />
            </Field>

            <div className="rounded-2xl border border-line bg-paper p-3">
              <p className="text-xs font-semibold text-muted">Token GitHub untuk upload foto</p>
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
            </div>

            <UploadFoto
              folder="profil"
              namaDasar={profil.username || "profil"}
              onUploaded={(url) => setFoto(url)}
            />

            {error && <Alert pesan={error} />}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setEditBuka(false)} className={TOMBOL_KEDUA}>
                Batal
              </button>
              <button type="submit" disabled={proses} className={TOMBOL_UTAMA}>
                {proses ? "Menyimpan..." : "Simpan profil"}
              </button>
            </div>
          </form>
        </section>
      )}

      <PostinganProfil uid={profil.id} />
    </div>
  );
}

function PostinganProfil({ uid }: { uid: string }) {
  const [postingan, setPostingan] = useState<Berita[] | null>(null);

  useEffect(() => {
    if (!uid) return;
    const q = query(collection(getDb(), "berita"), where("authorUid", "==", uid));
    return onSnapshot(
      q,
      (snap) => {
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Berita);
        data.sort((a, b) => {
          const ta = a.createdAt?.toDate?.()?.getTime() ?? 0;
          const tb = b.createdAt?.toDate?.()?.getTime() ?? 0;
          return tb - ta;
        });
        setPostingan(data);
      },
      (error) => {
        console.error("Gagal memuat postingan profil:", error);
        setPostingan([]);
      }
    );
  }, [uid]);

  return (
    <section className="reveal rounded-[28px] border border-line/80 bg-surface p-5 shadow-soft sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em]">Postingan</h2>
        {postingan && (
          <p className="text-sm text-muted">{postingan.length} postingan</p>
        )}
      </div>

      {postingan === null ? (
        <p className="mt-4 text-sm text-muted" role="status">
          Memuat postingan...
        </p>
      ) : postingan.length === 0 ? (
        <p className="mt-4 text-sm leading-relaxed text-muted">Belum ada postingan berita dari akun ini.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {postingan.map((berita) => (
            <li key={berita.id}>
              <Link
                href={`/berita#berita-${berita.id}`}
                className="block rounded-[22px] border border-line/70 bg-paper/60 p-4 transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lift"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-osis">
                  {berita.kategori || "Pengumuman"}
                </p>
                <h3 className="mt-1.5 line-clamp-2 text-balance font-display text-lg font-extrabold leading-tight tracking-[-0.025em]">
                  {berita.judul}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{berita.isi}</p>
                <p className="mt-2.5 text-xs text-muted">{formatTanggal(berita.createdAt)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
