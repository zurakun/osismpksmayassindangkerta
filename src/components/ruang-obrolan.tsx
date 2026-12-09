"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { addDoc, collection, doc, getDoc, getDocs, limitToLast, onSnapshot, orderBy, query, serverTimestamp } from "firebase/firestore";
import { mediaUrl } from "@/config/site";
import { getAuthClient, getDb } from "@/lib/firebase";
import { inisialNama } from "@/lib/format";
import { useAuthUser } from "@/hooks/use-auth-user";
import type { Member, Obrolan } from "@/lib/types";
import { Alert, INPUT, TOMBOL_KEDUA, TOMBOL_UTAMA } from "./admin/ui";
import { Icon } from "./icons";

const MAX_ISI = 500;
const NAMA_RESMI = ["admin", "osis", "mpk", "guru", "pengurus", "resmi", "osismpk"];

type IdentitasChat = {
  jenis: "anggota" | "google" | "pengguna";
  handle: string;
  namaTampil: string;
  foto: string;
  labelPill: string;
};

function formatJam(nilai: Obrolan["createdAt"]): string {
  const tanggal = nilai?.toDate?.();
  if (!tanggal || Number.isNaN(tanggal.getTime())) return "";
  return tanggal.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

function handleDariTeks(teks: string): string {
  let handle = teks
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 20);
  if (handle.length < 3) handle = `${handle}_user`.slice(0, 20);
  if (NAMA_RESMI.includes(handle)) handle = `${handle}_user`.slice(0, 20);
  return handle;
}

export function RuangObrolan() {
  const { user, memuat: memuatAuth } = useAuthUser();
  const [anggota, setAnggota] = useState<Member | null>(null);
  const [labelAnggota, setLabelAnggota] = useState("Anggota");
  const [memuatAnggota, setMemuatAnggota] = useState(true);
  const [pesanList, setPesanList] = useState<Obrolan[] | null>(null);
  const [galat, setGalat] = useState(false);
  const [isi, setIsi] = useState("");
  const [error, setError] = useState("");
  const [proses, setProses] = useState(false);
  const [jeda, setJeda] = useState(false);
  const [memuatGoogle, setMemuatGoogle] = useState(false);
  const wadahRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (memuatAuth) return;
    if (!user) {
      setAnggota(null);
      setMemuatAnggota(false);
      return;
    }
    let batal = false;
    setMemuatAnggota(true);
    getDoc(doc(getDb(), "members", user.uid))
      .then(async (snap) => {
        if (batal) return;
        const data = snap.exists() ? (snap.data() as Member) : null;
        setAnggota(data);
        setMemuatAnggota(false);
        if (!data) return;

        // Label role untuk tag chat: Admin > organisasi dari struktur > role profil.
        try {
          const [adminSnap, anggotaSnap] = await Promise.all([
            getDoc(doc(getDb(), "admins", user.uid)),
            getDocs(collection(getDb(), "anggota")),
          ]);
          if (batal) return;
          if (adminSnap.exists()) {
            setLabelAnggota("Admin");
            return;
          }
          if (data.organisasi === "OSIS" || data.organisasi === "MPK") {
            setLabelAnggota(data.organisasi);
            return;
          }
          const namaProfil = (data.nama ?? "").trim().toLowerCase();
          const cocok = anggotaSnap.docs
            .map((d) => d.data())
            .find(
              (a) =>
                (data.foto && a.foto === data.foto) ||
                (namaProfil && (a.nama ?? "").trim().toLowerCase() === namaProfil)
            );
          if (cocok?.jenis === "OSIS" || cocok?.jenis === "MPK") {
            setLabelAnggota(cocok.jenis);
            return;
          }
          const roleTeks = (data.role ?? "").toLowerCase();
          if (roleTeks.includes("osis")) setLabelAnggota("OSIS");
          else if (roleTeks.includes("mpk")) setLabelAnggota("MPK");
          else setLabelAnggota("Anggota");
        } catch {
          if (!batal) setLabelAnggota("Anggota");
        }
      })
      .catch(() => {
        if (!batal) {
          setAnggota(null);
          setMemuatAnggota(false);
        }
      });
    return () => {
      batal = true;
    };
  }, [user, memuatAuth]);

  useEffect(() => {
    const q = query(collection(getDb(), "obrolan"), orderBy("createdAt", "asc"), limitToLast(50));
    return onSnapshot(
      q,
      (snap) => {
        setGalat(false);
        setPesanList(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Obrolan));
      },
      (err) => {
        console.error("Gagal memuat obrolan:", err);
        setGalat(true);
        setPesanList([]);
      }
    );
  }, []);

  useEffect(() => {
    const wadah = wadahRef.current;
    if (wadah) wadah.scrollTop = wadah.scrollHeight;
  }, [pesanList]);

  const identitas: IdentitasChat | null = (() => {
    if (anggota?.username?.trim()) {
      return {
        jenis: "anggota",
        handle: anggota.username.trim(),
        namaTampil: anggota.nama?.trim() || anggota.username.trim(),
        foto: anggota.foto ?? "",
        labelPill: labelAnggota,
      };
    }
    if (!user) return null;

    const isGoogle = user.providerData.some((p) => p.providerId === "google.com");
    const namaTampil = user.displayName?.trim() || user.email?.split("@")[0] || "Pengguna";
    const sumberHandle = user.email?.split("@")[0] || namaTampil;
    return {
      jenis: isGoogle ? "google" : "pengguna",
      handle: handleDariTeks(sumberHandle),
      namaTampil,
      foto: user.photoURL ?? "",
      labelPill: isGoogle ? "Siswa" : "Pengguna",
    };
  })();

  async function masukGoogle() {
    setError("");
    setMemuatGoogle(true);
    try {
      await signInWithPopup(getAuthClient(), new GoogleAuthProvider());
    } catch (err) {
      console.error("Gagal masuk dengan Google:", err);
      setError("Gagal masuk dengan Google. Coba lagi atau masuk sebagai anggota lewat email.");
    } finally {
      setMemuatGoogle(false);
    }
  }

  async function kirim(event: FormEvent) {
    event.preventDefault();
    const teks = isi.trim();
    if (!teks || !identitas || !user || jeda) return;

    setProses(true);
    setError("");
    try {
      await addDoc(collection(getDb(), "obrolan"), {
        username: identitas.handle,
        namaTampil: identitas.namaTampil,
        isi: teks,
        anggota: identitas.jenis === "anggota",
        roleLabel: identitas.labelPill,
        authorVerified: identitas.jenis === "anggota" ? Boolean(anggota?.verified) : false,
        authorUid: user.uid,
        authorFoto: identitas.foto,
        createdAt: serverTimestamp(),
      });
      setIsi("");
      setJeda(true);
      window.setTimeout(() => setJeda(false), 3000);
    } catch (err) {
      console.error("Gagal mengirim obrolan:", err);
      const code = (err as { code?: string }).code;
      setError(
        code === "permission-denied"
          ? "Gagal mengirim (izin ditolak). Pastikan Firestore Rules terbaru sudah di-deploy."
          : "Gagal mengirim pesan. Coba lagi beberapa saat."
      );
    } finally {
      setProses(false);
    }
  }

  if (memuatAuth || memuatAnggota) {
    return (
      <section className="reveal rounded-[28px] border border-line/80 bg-surface p-5 shadow-soft sm:p-6">
        <p className="text-sm text-muted" role="status">
          Memuat ruang obrolan...
        </p>
      </section>
    );
  }

  const handleSaya = identitas?.handle.toLowerCase() ?? "";

  return (
    <section className="reveal overflow-hidden rounded-[28px] border border-line/80 bg-surface shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          {identitas?.foto ? (
            <Image
              src={mediaUrl(identitas.foto)}
              alt=""
              width={36}
              height={36}
              className="size-9 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-full bg-osis/10 text-xs font-bold text-osis"
            >
              {inisialNama(identitas?.namaTampil || "Tamu")}
            </span>
          )}
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-1.5 text-sm font-bold">
              <span className="truncate">
                {identitas ? identitas.namaTampil : "Ruang obrolan publik"}
              </span>
              {anggota?.verified && (
                <span
                  title="Anggota terverifikasi"
                  className="grid size-4 shrink-0 place-items-center rounded-full bg-osis text-[10px] font-bold text-on-osis"
                >
                  ✓
                </span>
              )}
              <span className="rounded-full border border-line px-2 py-0.5 text-[11px] font-semibold text-muted">
                {identitas ? identitas.labelPill : "Belum masuk"}
              </span>
            </p>
            <p className="mt-0.5 truncate text-xs text-muted">
              {identitas
                ? identitas.jenis === "anggota"
                  ? `Kamu masuk sebagai anggota (@${identitas.handle}). Pesan tampil realtime.`
                  : identitas.jenis === "google"
                    ? `Masuk dengan Google sebagai @${identitas.handle}. Pesan tampil realtime.`
                    : `Masuk sebagai @${identitas.handle}. Pesan tampil realtime.`
                : "Lihat isi obrolan bebas, ikut nimbrung setelah masuk."}
            </p>
          </div>
        </div>
      </div>

      <div ref={wadahRef} className="max-h-[26rem] space-y-3 overflow-y-auto px-4 py-4 sm:px-5">
        {pesanList === null ? (
          <p className="py-8 text-center text-sm text-muted" role="status">
            Memuat obrolan...
          </p>
        ) : galat ? (
          <p className="py-8 text-center text-sm text-muted">
            Gagal memuat obrolan. Coba muat ulang halaman beberapa saat lagi.
          </p>
        ) : pesanList.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">
            Belum ada pesan. Jadi yang pertama menyapa di obrolan ini.
          </p>
        ) : (
          pesanList.map((pesan) => {
            const milikSaya = Boolean(identitas && pesan.username.toLowerCase() === handleSaya && pesan.authorUid === user?.uid);
            const bisaKlikProfil = Boolean(pesan.anggota && pesan.username);
            const hrefProfil = bisaKlikProfil ? `/profil?u=${encodeURIComponent(pesan.username)}` : undefined;
            const fotoPesan = pesan.authorFoto || (milikSaya ? identitas?.foto ?? "" : "");
            const labelPesan = pesan.namaTampil?.trim() || `@${pesan.username}`;

            const pp = fotoPesan ? (
              <Image
                src={mediaUrl(fotoPesan)}
                alt=""
                width={32}
                height={32}
                className="size-8 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className={`grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                  pesan.anggota ? "bg-osis/10 text-osis" : "bg-line/70 text-muted"
                }`}
              >
                {inisialNama(pesan.namaTampil || pesan.username)}
              </span>
            );

            const labelTag = pesan.anggota
              ? pesan.roleLabel || (milikSaya ? identitas?.labelPill : undefined) || "Anggota"
              : pesan.authorUid
                ? "Siswa"
                : "Tamu";

            const terverifikasi = pesan.authorVerified ?? (milikSaya ? Boolean(anggota?.verified) : false);

            const namaPengirim = (
              <span className="inline-flex flex-wrap items-center gap-1.5">
                <span className="truncate">{labelPesan}</span>
                {terverifikasi && (
                  <span
                    title="Anggota terverifikasi"
                    className="grid size-4 shrink-0 place-items-center rounded-full bg-osis text-[10px] font-bold text-on-osis"
                  >
                    ✓
                  </span>
                )}
                {!milikSaya && (
                  <span className="rounded-full border border-line px-1.5 py-px text-[10px] font-semibold text-muted">
                    {labelTag}
                  </span>
                )}
              </span>
            );

            const avatar = hrefProfil ? (
              <Link href={hrefProfil} aria-label={`Lihat profil ${pesan.username}`} className="mt-0.5 shrink-0 transition-opacity hover:opacity-80">
                {pp}
              </Link>
            ) : (
              <span className="mt-0.5 shrink-0">{pp}</span>
            );

            return (
              <div key={pesan.id} className={`flex gap-2.5 ${milikSaya ? "justify-end" : "justify-start"}`}>
                {!milikSaya && avatar}
                <div
                  className={`max-w-[85%] rounded-[20px] px-3.5 py-2.5 sm:max-w-[70%] ${
                    milikSaya
                      ? "bg-osis text-on-osis"
                      : "border border-line/70 bg-paper text-ink"
                  }`}
                >
                  <p className={`text-xs font-semibold ${milikSaya ? "text-on-osis/80" : "text-muted"}`}>
                    {!milikSaya && hrefProfil ? (
                      <Link href={hrefProfil} className="transition-opacity hover:underline">
                        {namaPengirim}
                      </Link>
                    ) : (
                      namaPengirim
                    )}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-[15px] leading-relaxed">{pesan.isi}</p>
                  <p className={`mt-1 text-[11px] ${milikSaya ? "text-on-osis/70" : "text-muted"}`}>
                    {formatJam(pesan.createdAt)}
                  </p>
                </div>
                {milikSaya && avatar}
              </div>
            );
          })
        )}
      </div>

      {identitas ? (
        <form onSubmit={kirim} className="border-t border-line/70 p-4 sm:px-5">
          <div className="flex gap-2">
            <label className="sr-only" htmlFor="isi-obrolan">
              Tulis pesan obrolan
            </label>
            <input
              id="isi-obrolan"
              value={isi}
              onChange={(event) => setIsi(event.target.value)}
              maxLength={MAX_ISI}
              className={INPUT}
              placeholder={`Tulis pesan sebagai ${identitas.namaTampil}...`}
              autoComplete="off"
            />
            <button type="submit" disabled={proses || jeda} className={`${TOMBOL_UTAMA} shrink-0`}>
              {proses ? "..." : "Kirim"}
            </button>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Jaga bahasa, jangan spam, dan jangan bagikan data pribadi. Admin bisa menghapus pesan yang melanggar.
          </p>
          {error && (
            <div className="mt-3">
              <Alert pesan={error} />
            </div>
          )}
        </form>
      ) : (
        <div className="border-t border-line/70 p-4 sm:px-5">
          <p className="text-sm font-semibold text-ink">Masuk dulu untuk ikut nimbrung.</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Pakai akun Google untuk langsung gabung sebagai siswa, atau masuk sebagai anggota OSIS &amp; MPK
            dengan email dan password. Nama dan foto profilmu diambil otomatis dari akun yang kamu pakai.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={masukGoogle} disabled={memuatGoogle} className={TOMBOL_UTAMA}>
              {memuatGoogle ? "Memproses..." : "Masuk dengan Google"}
            </button>
            <Link href="/masuk" className={TOMBOL_KEDUA}>
              Masuk sebagai anggota
            </Link>
          </div>
          {error && (
            <div className="mt-3">
              <Alert pesan={error} />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
