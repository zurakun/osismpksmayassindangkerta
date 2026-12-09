"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { pastikanCentangAdmin } from "@/lib/auth";
import { getAuthClient, getDb } from "@/lib/firebase";

type Status = "memeriksa" | "admin" | "ditolak" | "gagal";

export function useAdminGuard() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("memeriksa");
  const [email, setEmail] = useState("");
  const [uid, setUid] = useState("");

  useEffect(() => {
    const auth = getAuthClient();

    return onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setStatus("ditolak");
        router.replace("/masuk");
        return;
      }

      try {
        const admin = await getDoc(doc(getDb(), "admins", user.uid));
        if (!admin.exists()) {
          // Jangan keluarkan anggota dari sesinya; tampilkan saja akses ditolak.
          setStatus("ditolak");
          return;
        }
        setEmail(user.email ?? "");
        setUid(user.uid);
        setStatus("admin");

        // Admin otomatis tampil dengan centang biru di profil publiknya.
        void pastikanCentangAdmin(user.uid).catch((error) => {
          console.error("Gagal menyinkronkan centang admin:", error);
        });
      } catch (error) {
        if ((error as { code?: string }).code === "permission-denied") {
          // Aturan Firestore menolak cek admin untuk akun biasa: berarti bukan admin.
          setStatus("ditolak");
          return;
        }
        console.error("Gagal memeriksa akses admin:", error);
        setStatus("gagal");
      }
    });
  }, [router]);

  return { status, email, uid };
}
