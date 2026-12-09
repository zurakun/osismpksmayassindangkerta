"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { addDoc, collection, deleteDoc, doc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { mediaUrl } from "@/config/site";
import { getGithubToken, setGithubToken } from "@/lib/github-upload";
import { UploadFoto } from "@/components/admin/upload-foto";
import { useAuthUser } from "@/hooks/use-auth-user";
import { useCollection } from "@/hooks/use-collection";
import { getDb } from "@/lib/firebase";
import { formatTanggal, inisialNama } from "@/lib/format";

import type { Berita, Member } from "@/lib/types";
import { Icon } from "@/components/icons";
import { Alert, AREA, Field, INPUT, TOMBOL_KEDUA, TOMBOL_UTAMA } from "@/components/admin/ui";
import { LoadingBlock, StateMessage } from "./state-message";

const KATEGORI = ["Pengumuman", "Kegiatan Siswa", "Akademik", "Open Rekrutmen"];
const MAX_JUDUL = 100;
const MAX_ISI = 1000;

type StatusProfil = "memuat" | "siap" | "tamu" | "bukan-anggota";

export function BeritaFeed() {
  const { user, memuat } = useAuthUser();
  const { status, data } = useCollection<Berita>("berita", "createdAt");

  const [profil, setProfil] = useState<Member | null>(null);
  const [statusProfil, setStatusProfil] = useState<StatusProfil>("memuat");
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      return;
    }
    let batal = false;
    getDoc(doc(getDb(), "admins", user.uid))
      .then((snap) => {
        if (!batal) setIsAdmin(snap.exists());
      })
      .catch(() => {
        if (!batal) setIsAdmin(false);
      });
    return () => {
      batal = true;
    };
  }, [user]);

  useEffect(() => {
    if (memuat) return;

    if (!user) {
      setProfil(null);
      setStatusProfil("tamu");
      return;
    }

    let batal = false;
    setStatusProfil("memuat");

    getDoc(doc(getDb(), "members", user.uid))
      .then((snap) => {
        if (batal) return;
        if (!snap.exists()) {
          setProfil(null);
          setStatusProfil("bukan-anggota");
          return;
        }
        setProfil({ id: snap.id, ...snap.data() } as Member);
        setStatusProfil("siap");
      })
      .catch((error) => {
        console.error("Gagal memuat profil anggota:", error);
        if (!batal) setStatusProfil("bukan-anggota");
      });

    return () => {
      batal = true;
    };
  }, [user, memuat]);

  return (
    <div className="space-y-6">
      <Composer user={user} statusProfil={statusProfil} profil={profil} />

      <div>
        {status === "loading" && <LoadingBlock className="h-72" />}
        {status === "error" && (
          <StateMessage kind="error">Gagal memuat berita. Coba muat ulang halaman.</StateMessage>
        )}
        {status === "ready" && data.length === 0 && (
          <StateMessage kind="empty">Belum ada berita atau pengumuman.</StateMessage>
        )}

        {status === "ready" && data.length > 0 && (
          <ul className="space-y-4">
            {data.map((berita) => (
              <li key={berita.id}>
                <KartuBerita berita={berita} uid={user?.uid} admin={isAdmin} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Composer({
  user,
  statusProfil,
  profil,
}: {
  user: ReturnType<typeof useAuthUser>["user"];
  statusProfil: StatusProfil;
  profil: Member | null;
}) {
  const [judul, setJudul] = useState("");
  const [kategori, setKategori] = useState(KATEGORI[0]);
  const [isi, setIsi] = useState("");
  const [gambar, setGambar] = useState("");
  const [token, setToken] = useState("");
  const [tokenTersimpan, setTokenTersimpan] = useState(false);
  const [alert, setAlert] = useState<{ tipe: "sukses" | "error"; pesan: string } | null>(null);
  const [proses, setProses] = useState(false);
  const [buka, setBuka] = useState(false);

  useEffect(() => {
    const t = getGithubToken();
    setToken(t);
    setTokenTersimpan(Boolean(t));
  }, []);

  if (statusProfil === "memuat") {
    return (
      <div className="rounded-[26px] border border-line/80 bg-surface p-5 shadow-soft">
        <p className="text-sm text-muted" role="status">
          Memeriksa akun anggota...
        </p>
      </div>
    );
  }

  if (statusProfil === "tamu") {
    return (
      <div className="rounded-[26px] border border-line/80 bg-surface p-5 shadow-soft sm:p-6">
        <p className="text-sm font-semibold text-osis">Berita &amp; pengumuman</p>
        <h2 className="mt-1.5 text-balance font-display text-2xl font-extrabold leading-tight tracking-[-0.03em]">
          Mau ikut posting?
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          Anggota OSIS &amp; MPK yang sudah masuk bisa menulis pengumuman atau kabar kegiatan lengkap dengan foto.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/masuk" className={TOMBOL_KEDUA}>
            Masuk akun
          </Link>
          <Link href="/daftar" className={TOMBOL_UTAMA}>
            Daftar (Khusus Anggota)
          </Link>
        </div>
      </div>
    );
  }

  if (statusProfil === "bukan-anggota" || !user) {
    return (
      <div className="rounded-[26px] border border-line/80 bg-surface p-5 text-sm leading-relaxed text-muted shadow-soft">
        Akun ini belum terdaftar sebagai anggota, jadi belum bisa posting berita. Hubungi admin kalau kamu merasa
        seharusnya punya akses.
      </div>
    );
  }

  const uid = user.uid;

  function simpanToken() {
    setGithubToken(token);
    setTokenTersimpan(Boolean(token.trim()));
    setAlert({
      tipe: "sukses",
      pesan: token.trim() ? "Token GitHub tersimpan di tab ini." : "Token GitHub dihapus.",
    });
  }

  async function kirim(event: FormEvent) {
    event.preventDefault();
    setAlert(null);

    const judulBersih = judul.trim();
    const isiBersih = isi.trim();
    if (!judulBersih || !isiBersih) {
      setAlert({ tipe: "error", pesan: "Judul dan isi wajib diisi." });
      return;
    }

    setProses(true);
    try {
      await addDoc(collection(getDb(), "berita"), {
        judul: judulBersih,
        kategori,
        isi: isiBersih,
        gambar: gambar.trim(),
        authorUid: uid,
        authorNama: profil?.nama ?? "",
        authorUsername: profil?.username ?? "",
        authorFoto: profil?.foto ?? "",
        authorRole: profil?.role ?? "",
        authorVerified: Boolean(profil?.verified),
        createdAt: serverTimestamp(),
      });
      setJudul("");
      setIsi("");
      setGambar("");
      setKategori(KATEGORI[0]);
      setBuka(false);
      setAlert({ tipe: "sukses", pesan: "Berita terkirim." });
    } catch (error) {
      console.error("Gagal memposting berita:", error);
      const code = (error as { code?: string }).code;
      if (code === "permission-denied") {
        setAlert({ tipe: "error", pesan: "Gagal memposting (izin ditolak). Pastikan akun terdaftar sebagai anggota dan Firestore Rules sudah di-deploy." });
      } else {
        setAlert({ tipe: "error", pesan: "Gagal memposting. Cek koneksi, lalu coba lagi." });
      }
    } finally {
      setProses(false);
    }
  }

  return (
    <section className="rounded-[26px] border border-line/80 bg-surface p-5 shadow-soft sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div>
          <p className="text-sm font-semibold text-osis">Tulis berita</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold leading-tight tracking-[-0.03em]">
            Bagikan kabar terbaru
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <p className="hidden text-sm text-muted sm:block">{profil?.nama || "Anggota"}</p>
          <button
            type="button"
            aria-expanded={buka}
            aria-controls="form-berita"
            onClick={() => setBuka((v) => !v)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink shadow-sm transition-[transform,background-color,color] duration-300 ease-out hover:bg-ink hover:text-paper active:scale-[0.98]"
          >
            {buka ? "Tutup" : "Tulis berita"}
            <Icon name="kanan" className={`size-4 transition-transform duration-300 ${buka ? "rotate-90" : ""}`} />
          </button>
        </div>
      </div>

      {alert && (
        <div className="mt-4">
          <Alert pesan={alert.pesan} tipe={alert.tipe} />
        </div>
      )}

      {buka && (
      <form id="form-berita" onSubmit={kirim} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
          <Field label="Judul">
            <input
              value={judul}
              onChange={(event) => setJudul(event.target.value)}
              maxLength={MAX_JUDUL}
              className={INPUT}
              placeholder="Judul berita atau pengumuman"
            />
          </Field>
          <Field label="Kategori">
            <select
              value={kategori}
              onChange={(event) => setKategori(event.target.value)}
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
            value={isi}
            onChange={(event) => setIsi(event.target.value)}
            maxLength={MAX_ISI}
            rows={4}
            className={AREA}
            placeholder="Tulis isi berita atau pengumuman di sini..."
          />
        </Field>

        <UploadFoto folder="berita" namaDasar={judul || "berita"} onUploaded={(url) => setGambar(url)} />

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
          <p className="mt-2 text-xs leading-relaxed text-muted">
            {tokenTersimpan ? "Token sudah tersimpan di tab ini." : "Isi token sekali kalau mau upload foto dari sini."}
          </p>
        </div>

        {gambar && (
          <div className="overflow-hidden rounded-2xl border border-line bg-paper">
            <div className="relative aspect-[16/9]">
              {/* eslint-disable-next-line @next/next/no-img-element -- pratinjau URL bisa dari domain mana saja */}
              <img src={mediaUrl(gambar)} alt="Pratinjau foto berita" className="absolute inset-0 size-full object-cover" />
            </div>
            <div className="flex items-center justify-between gap-3 px-3 py-2">
              <p className="truncate text-xs text-muted">Pratinjau foto</p>
              <button type="button" onClick={() => setGambar("")} className="min-h-9 rounded-xl px-2 text-xs font-semibold text-muted hover:bg-surface hover:text-ink">
                Hapus foto
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted">
            {isi.length} / {MAX_ISI} karakter
          </p>
          <button type="submit" disabled={proses} className={TOMBOL_UTAMA}>
            {proses ? "Memposting..." : "Posting"}
          </button>
        </div>
      </form>
      )}
    </section>
  );
}

function KartuBerita({ berita, uid, admin }: { berita: Berita; uid?: string; admin?: boolean }) {
  const [pesanAksi, setPesanAksi] = useState("");
  const [salin, setSalin] = useState(false);
  const [sedangEdit, setSedangEdit] = useState(false);
  const [judulEdit, setJudulEdit] = useState("");
  const [kategoriEdit, setKategoriEdit] = useState(KATEGORI[0]);
  const [isiEdit, setIsiEdit] = useState("");
  const [gambarEdit, setGambarEdit] = useState("");
  const [prosesEdit, setProsesEdit] = useState(false);
  const milikSendiri = Boolean(uid && berita.authorUid === uid);
  const bisaKelola = milikSendiri || Boolean(admin);
  const nama = berita.authorNama || berita.authorUsername || "(tanpa nama)";
  const namaInisial = berita.authorNama || berita.authorUsername || "?";

  async function bagikan() {
    const url = `${window.location.origin}${window.location.pathname}#berita-${berita.id}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: berita.judul,
          text: berita.isi.slice(0, 160),
          url,
        });
        return;
      } catch {
        // Pengguna membatalkan dialog bagikan; lanjut ke salin link.
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setSalin(true);
      setTimeout(() => setSalin(false), 2000);
    } catch {
      setPesanAksi("Gagal menyalin link. Salin manual dari address bar.");
    }
  }

  function bukaEdit() {
    setJudulEdit(berita.judul ?? "");
    setKategoriEdit(berita.kategori || KATEGORI[0]);
    setIsiEdit(berita.isi ?? "");
    setGambarEdit(berita.gambar ?? "");
    setPesanAksi("");
    setSedangEdit(true);
  }

  async function simpanEdit(event: FormEvent) {
    event.preventDefault();
    const judulBersih = judulEdit.trim();
    const isiBersih = isiEdit.trim();
    if (!judulBersih || !isiBersih) {
      setPesanAksi("Judul dan isi wajib diisi.");
      return;
    }
    setProsesEdit(true);
    setPesanAksi("");
    try {
      await updateDoc(doc(getDb(), "berita", berita.id), {
        judul: judulBersih,
        kategori: kategoriEdit,
        isi: isiBersih,
        gambar: gambarEdit.trim(),
      });
      setSedangEdit(false);
    } catch (error) {
      console.error("Gagal mengedit berita:", error);
      const code = (error as { code?: string }).code;
      setPesanAksi(
        code === "permission-denied"
          ? "Gagal mengedit (izin ditolak). Pastikan Firestore Rules terbaru sudah di-deploy."
          : "Gagal mengedit postingan. Coba lagi."
      );
    } finally {
      setProsesEdit(false);
    }
  }

  async function hapus() {
    if (!window.confirm("Hapus postingan ini? Tindakan ini tidak bisa dibatalkan.")) return;
    setPesanAksi("");
    try {
      await deleteDoc(doc(getDb(), "berita", berita.id));
    } catch (error) {
      console.error("Gagal menghapus berita:", error);
      setPesanAksi("Gagal menghapus postingan. Coba lagi.");
    }
  }

  return (
    <article
      id={`berita-${berita.id}`}
      className="scroll-mt-24 overflow-hidden rounded-[26px] border border-line/80 bg-surface shadow-soft"
    >
      <header className="flex items-center gap-3 p-4 sm:p-5">
        {berita.authorFoto ? (
          <Image
            src={mediaUrl(berita.authorFoto)}
            alt=""
            width={44}
            height={44}
            className="size-11 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-osis/10 text-sm font-bold text-osis"
          >
            {inisialNama(namaInisial)}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 truncate text-sm font-bold">
            {berita.authorUsername ? (
              <Link
                href={`/profil?u=${encodeURIComponent(berita.authorUsername)}`}
                className="truncate transition-opacity hover:opacity-80"
              >
                {nama}
              </Link>
            ) : (
              <span className="truncate">{nama}</span>
            )}
            {berita.authorVerified && (
              <span
                title="Akun terverifikasi"
                className="grid size-4 shrink-0 place-items-center rounded-full bg-osis text-[10px] font-bold text-on-osis"
              >
                ✓
              </span>
            )}
          </p>
          <p className="truncate text-xs text-muted">
            {berita.authorRole || (berita.authorUsername ? `@${berita.authorUsername}` : "Anggota")}
          </p>
        </div>
      </header>

      {berita.gambar && (
        <div className="relative aspect-[16/10] bg-line">
          <Image
            src={mediaUrl(berita.gambar)}
            alt={berita.judul}
            fill
            sizes="(min-width: 768px) 768px, 100vw"
            className="object-cover"
          />
        </div>
      )}

      <div className="p-4 sm:p-5">
        {sedangEdit ? (
          <form onSubmit={simpanEdit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
              <Field label="Judul">
                <input
                  value={judulEdit}
                  onChange={(event) => setJudulEdit(event.target.value)}
                  maxLength={MAX_JUDUL}
                  className={INPUT}
                  placeholder="Judul berita atau pengumuman"
                />
              </Field>
              <Field label="Kategori">
                <select
                  value={kategoriEdit}
                  onChange={(event) => setKategoriEdit(event.target.value)}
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
                value={isiEdit}
                onChange={(event) => setIsiEdit(event.target.value)}
                maxLength={MAX_ISI}
                rows={4}
                className={AREA}
                placeholder="Tulis isi berita atau pengumuman di sini..."
              />
            </Field>
            <UploadFoto folder="berita" namaDasar={judulEdit || "berita"} onUploaded={(url) => setGambarEdit(url)} />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setSedangEdit(false)} className={TOMBOL_KEDUA}>
                Batal
              </button>
              <button type="submit" disabled={prosesEdit} className={TOMBOL_UTAMA}>
                {prosesEdit ? "Menyimpan..." : "Simpan perubahan"}
              </button>
            </div>
          </form>
        ) : (
          <>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-osis">
              {berita.kategori || "Pengumuman"}
            </p>
            <h2 className="mt-1.5 text-balance font-display text-2xl font-extrabold leading-tight tracking-[-0.03em]">
              {berita.judul}
            </h2>
            <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-muted">{berita.isi}</p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line/70 pt-3">
              <time className="text-xs text-muted">{formatTanggal(berita.createdAt)}</time>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={bagikan}
                  className="inline-flex min-h-10 items-center rounded-2xl px-3 text-sm font-semibold text-muted transition-colors hover:bg-paper hover:text-ink"
                >
                  {salin ? "Link tersalin" : "Bagikan"}
                </button>
                {bisaKelola && (
                  <>
                    <button
                      type="button"
                      onClick={bukaEdit}
                      className="inline-flex min-h-10 items-center rounded-2xl px-3 text-sm font-semibold text-osis transition-colors hover:bg-osis/10"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={hapus}
                      className="inline-flex min-h-10 items-center rounded-2xl px-3 text-sm font-semibold text-red-700 transition-colors hover:bg-red-500/10 dark:text-red-400"
                    >
                      Hapus
                    </button>
                  </>
                )}
              </div>
            </div>
          </>
        )}

        {pesanAksi && (
          <p role="alert" className="mt-2 text-sm leading-relaxed text-red-700 dark:text-red-300">
            {pesanAksi}
          </p>
        )}
      </div>
    </article>
  );
}
