import { signOut } from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { getAuthClient, getDb } from "./firebase";

const PESAN_AUTH: Record<string, string> = {
  "auth/invalid-email": "Format email tidak valid.",
  "auth/user-not-found": "Akun dengan email ini tidak ditemukan.",
  "auth/wrong-password": "Password salah.",
  "auth/invalid-credential": "Email atau password salah.",
  "auth/email-already-in-use": "Email ini sudah terdaftar. Coba masuk atau pakai email lain.",
  "auth/weak-password": "Password terlalu lemah, minimal 6 karakter.",
  "auth/too-many-requests": "Terlalu banyak percobaan gagal. Coba lagi nanti.",
  "auth/network-request-failed": "Koneksi ke server gagal. Cek internet kamu.",
  timeout: "Koneksi ke server lambat. Cek internet atau coba lagi.",
};

export function pesanAuth(kode?: string) {
  if (!kode) return "Terjadi kesalahan. Coba lagi.";
  return PESAN_AUTH[kode] ?? "Terjadi kesalahan. Coba lagi.";
}

/** Batas waktu untuk request Firebase supaya tombol tidak macet selamanya. */
export function denganTimeout<T>(promise: Promise<T>, detik = 20): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject({ code: "timeout" }), detik * 1000),
    ),
  ]);
}

export async function keluarAkun() {
  await signOut(getAuthClient());
}

async function adaDokumen(koleksi: string, uid: string) {
  try {
    const snap = await getDoc(doc(getDb(), koleksi, uid));
    return snap.exists();
  } catch (error) {
    // Aturan Firestore hanya mengizinkan admin membaca koleksi admins.
    if ((error as { code?: string }).code === "permission-denied") return false;
    throw error;
  }
}

/** Menentukan tujuan setelah masuk: dashboard admin, profil anggota, atau bukan keduanya. */
export async function periksaPeran(uid: string) {
  const [admin, anggota] = await Promise.all([
    adaDokumen("admins", uid),
    adaDokumen("members", uid),
  ]);
  return { admin, anggota };
}

/**
 * Admin otomatis punya centang biru di profil publiknya.
 * Hanya menulis kalau memang ada dokumen members dan tandanya belum aktif.
 */
export async function pastikanCentangAdmin(uid: string) {
  try {
    const ref = doc(getDb(), "members", uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;

    const data = snap.data();
    const patch: { verified?: boolean; role?: string } = {};
    if (data.verified !== true) patch.verified = true;
    if (!data.role) patch.role = "Admin";
    if (Object.keys(patch).length > 0) await updateDoc(ref, patch);
  } catch (error) {
    // Aturan ketat menolak anggota mengubah verified sendiri; centang tetap
    // diberikan lewat panel admin saat akses admin diaktifkan.
    if ((error as { code?: string }).code !== "permission-denied") throw error;
  }
}
