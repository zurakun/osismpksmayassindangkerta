"use client";

import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { getDb } from "@/lib/firebase";
import { useAuthUser } from "./use-auth-user";

export type StatusAkses = "memuat" | "anggota" | "tamu" | "bukan-anggota";

// "anggota" = sudah login dan punya dokumen members/{uid} atau admins/{uid}.
export function useAksesAnggota(): StatusAkses {
  const { user, memuat } = useAuthUser();
  const [status, setStatus] = useState<StatusAkses>("memuat");

  useEffect(() => {
    if (memuat) return;
    if (!user) {
      setStatus("tamu");
      return;
    }
    let batal = false;
    (async () => {
      try {
        const member = await getDoc(doc(getDb(), "members", user.uid));
        if (!batal && member.exists()) {
          setStatus("anggota");
          return;
        }
        const admin = await getDoc(doc(getDb(), "admins", user.uid));
        if (!batal) setStatus(admin.exists() ? "anggota" : "bukan-anggota");
      } catch {
        if (!batal) setStatus("bukan-anggota");
      }
    })();
    return () => {
      batal = true;
    };
  }, [user, memuat]);

  return status;
}
