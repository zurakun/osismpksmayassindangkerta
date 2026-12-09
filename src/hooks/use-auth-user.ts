"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { getAuthClient } from "@/lib/firebase";

export function useAuthUser() {
  const [user, setUser] = useState<User | null>(null);
  const [memuat, setMemuat] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(getAuthClient(), (nextUser) => {
      setUser(nextUser);
      setMemuat(false);
    });
  }, []);

  return { user, memuat };
}

export function useSudahMasuk(arah = "/admin") {
  const router = useRouter();
  const { user, memuat } = useAuthUser();

  useEffect(() => {
    if (!memuat && user) router.replace(arah);
  }, [memuat, user, router, arah]);

  return { user, memuat };
}
