"use client";

import { useState, type FormEvent } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { getDb } from "@/lib/firebase";
import { TOMBOL_UTAMA } from "./admin/ui";

const MAX = 500;
const KUNCI_RATE = "omyassin-last-pesan";
const JEDA_MENIT = 3;

type Alert = { tipe: "sukses" | "error" | "rate"; pesan: string } | null;

function cekRate() {
  if (typeof window === "undefined") return { boleh: true, sisa: 0 };
  const terakhir = localStorage.getItem(KUNCI_RATE);
  if (!terakhir) return { boleh: true, sisa: 0 };
  const selisih = (Date.now() - Number(terakhir)) / 1000 / 60;
  if (selisih < JEDA_MENIT) return { boleh: false, sisa: Math.ceil(JEDA_MENIT - selisih) };
  return { boleh: true, sisa: 0 };
}

export function PesanForm() {
  const [isi, setIsi] = useState("");
  const [alert, setAlert] = useState<Alert>(null);
  const [proses, setProses] = useState(false);

  async function kirim(event: FormEvent) {
    event.preventDefault();
    setAlert(null);

    const pesan = isi.trim();
    if (!pesan) {
      setAlert({ tipe: "error", pesan: "Pesan tidak boleh kosong." });
      return;
    }

    const rate = cekRate();
    if (!rate.boleh) {
      setAlert({
        tipe: "rate",
        pesan: `Kamu baru saja mengirim pesan. Coba lagi dalam ${rate.sisa} menit.`,
      });
      return;
    }

    setProses(true);
    try {
      await addDoc(collection(getDb(), "pesan"), {
        isi: pesan,
        dibaca: false,
        createdAt: serverTimestamp(),
      });
      localStorage.setItem(KUNCI_RATE, String(Date.now()));
      setIsi("");
      setAlert({ tipe: "sukses", pesan: "Pesan terkirim. Terima kasih atas masukannya." });
    } catch (error) {
      console.error("Gagal mengirim pesan:", error);
      setAlert({ tipe: "error", pesan: "Gagal mengirim pesan. Coba lagi beberapa saat." });
    } finally {
      setProses(false);
    }
  }

  const hampir = isi.length >= MAX - 30;

  return (
    <form onSubmit={kirim} className="rounded-[28px] border border-line/80 bg-surface p-5 shadow-soft sm:p-7">
      <label htmlFor="isi-pesan" className="block text-sm font-semibold">
        Isi pesan
      </label>
      <p id="bantuan-pesan" className="mt-1 text-sm leading-relaxed text-muted">
        Bisa saran, kritik, atau ide kegiatan. Jangan tulis data pribadi orang lain.
      </p>

      <textarea
        id="isi-pesan"
        aria-describedby="bantuan-pesan"
        rows={7}
        maxLength={MAX}
        value={isi}
        onChange={(event) => setIsi(event.target.value)}
        placeholder="Tulis pesanmu di sini..."
        className="mt-3 w-full resize-y rounded-[22px] border border-line bg-paper px-4 py-3.5 text-[15px] leading-relaxed text-ink outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-muted/70 focus:border-osis focus:ring-2 focus:ring-osis/20"
      />

      <div className="mt-2 flex items-center justify-between gap-3">
        <p className={`text-xs font-medium ${hampir ? "text-mpk" : "text-muted"}`}>
          {isi.length} / {MAX}
        </p>
        <p className="text-xs text-muted">Terkirim tanpa nama</p>
      </div>

      {alert && (
        <p
          role={alert.tipe === "error" ? "alert" : "status"}
          className={`mt-4 rounded-2xl border px-4 py-3 text-sm leading-relaxed ${
            alert.tipe === "sukses"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : alert.tipe === "rate"
                ? "border-mpk/30 bg-mpk/10 text-mpk"
                : "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"
          }`}
        >
          {alert.pesan}
        </p>
      )}

      <button type="submit" disabled={proses} className={`${TOMBOL_UTAMA} mt-5 w-full sm:w-auto`}>
        {proses ? "Mengirim..." : "Kirim pesan"}
      </button>
    </form>
  );
}
