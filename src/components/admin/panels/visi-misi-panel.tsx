"use client";

import { useEffect, useState } from "react";
import { collection, doc, getDocs, query, orderBy, serverTimestamp, setDoc } from "firebase/firestore";
import { getDb } from "@/lib/firebase";

type VisiMisiData = {
  jenis: "OSIS" | "MPK";
  visi: string;
  mission: string;
};

// Rapikan teks sebelum disimpan: spasi berlebih dibuang, baris kosong lebih dari satu digabung.
function rapikan(teks: string): string {
  return teks
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function VisiMisiPanel() {
  const [osisVisi, setOssisVisi] = useState<string>("");
  const [osisMission, setOssisMission] = useState<string>("");
  const [mpkVisi, setMpkVisi] = useState<string>("");
  const [mpkMission, setMpkMission] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Load existing data from Firestore
  useEffect(() => {
    const loadData = async () => {
      try {
        const visiRef = collection(getDb(), "visi-misi");
        const snap = await getDocs(query(visiRef, orderBy("jenis")));

        snap.docs.forEach((doc) => {
          const data = doc.data() as VisiMisiData;
          if (data.jenis === "OSIS") {
            setOssisVisi(data.visi);
            setOssisMission(data.mission);
          }
          if (data.jenis === "MPK") {
            setMpkVisi(data.visi);
            setMpkMission(data.mission);
          }
        });
      } catch (error) {
        console.error("Gagal load visi-misi:", error);
      } finally {
        setLoaded(true);
      }
    };

    loadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);

    try {
      const db = getDb();

      // Dokumen tetap satu per organisasi (osis/mpk) supaya tidak dobel tiap save.
      const osisVisiBersih = rapikan(osisVisi);
      const osisMisiBersih = rapikan(osisMission);
      const mpkVisiBersih = rapikan(mpkVisi);
      const mpkMisiBersih = rapikan(mpkMission);
      setOssisVisi(osisVisiBersih);
      setOssisMission(osisMisiBersih);
      setMpkVisi(mpkVisiBersih);
      setMpkMission(mpkMisiBersih);

      await setDoc(
        doc(db, "visi-misi", "osis"),
        { jenis: "OSIS", visi: osisVisiBersih, mission: osisMisiBersih, updatedAt: serverTimestamp() },
        { merge: true }
      );

      await setDoc(
        doc(db, "visi-misi", "mpk"),
        { jenis: "MPK", visi: mpkVisiBersih, mission: mpkMisiBersih, updatedAt: serverTimestamp() },
        { merge: true }
      );

      setSuccess(true);
    } catch (error) {
      console.error("Gagal simpan visi-misi:", error);
    } finally {
      setSaving(false);
    }
  };

  if (!loaded) {
    return <div className="min-h-[200px] flex items-center justify-center text-muted">Memuat data...</div>;
  }

  return (
    <div className="space-y-6">
      {success && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-2xl border border-osis/30 bg-osis/10 px-4 py-3 text-sm font-medium text-osis"
        >
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-osis" />
          Data visi dan misi berhasil disimpan.
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-xl font-display font-bold text-osis mb-4">Visi & Misi OSIS</h3>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-osis mb-2">
                Visi OSIS
              </label>
              <textarea
                rows={4}
                value={osisVisi}
                onChange={(e) => setOssisVisi(e.target.value)}
                className="w-full rounded-border border border-line/70 p-3 resize-none focus:ring-2 focus:ring-osis focus:border-osis"
                placeholder="Contoh: Menjadi pengurus OSIS yang neguh..."
                disabled={saving}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-osis mb-2">
                Misi OSIS
              </label>
              <p className="mb-2 text-xs leading-relaxed text-muted">
                Satu poin per baris. Penomoran dan susunan tampil rapi otomatis di halaman utama.
              </p>
              <textarea
                rows={4}
                value={osisMission}
                onChange={(e) => setOssisMission(e.target.value)}
                className="w-full rounded-border border border-line/70 p-3 resize-none focus:ring-2 focus:ring-osis focus:border-osis"
                placeholder="Contoh: 1. Mempererat silaturahim..."
                disabled={saving}
                required
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full border border-line bg-surface text-sm font-medium text-ink px-4 py-2 transition-colors duration-300 hover:bg-ink hover:text-paper active:scale-[0.98] shadow-sm"
            >
              {saving ? "Menyimpan..." : "Simpan Visi OSIS"}
            </button>
          </form>
        </div>

        <div>
          <h3 className="text-xl font-display font-bold text-osis mb-4">Visi & Misi MPK</h3>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-osis mb-2">
                Visi MPK
              </label>
              <textarea
                rows={4}
                value={mpkVisi}
                onChange={(e) => setMpkVisi(e.target.value)}
                className="w-full rounded-border border border-line/70 p-3 resize-none focus:ring-2 focus:ring-osis focus:border-osis"
                placeholder="Contoh: Mewujudkan pengurus MPK yang menjadi teladan..."
                disabled={saving}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-osis mb-2">
                Misi MPK
              </label>
              <p className="mb-2 text-xs leading-relaxed text-muted">
                Satu poin per baris. Penomoran dan susunan tampil rapi otomatis di halaman utama.
              </p>
              <textarea
                rows={4}
                value={mpkMission}
                onChange={(e) => setMpkMission(e.target.value)}
                className="w-full rounded-border border border-line/70 p-3 resize-none focus:ring-2 focus:ring-osis focus:border-osis"
                placeholder="Contoh: 1. Mendayagihikan akhlak mulia..."
                disabled={saving}
                required
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full border border-line bg-surface text-sm font-medium text-ink px-4 py-2 transition-colors duration-300 hover:bg-ink hover:text-paper active:scale-[0.98] shadow-sm"
            >
              {saving ? "Menyimpan..." : "Simpan Visi MPK"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}