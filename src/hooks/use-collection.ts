"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { getDb } from "@/lib/firebase";

export type ListState<T> = { status: "loading" | "ready" | "error"; data: T[] };

export function useCollection<T extends { id: string }>(name: string, newestFirstBy?: string): ListState<T> {
  const [state, setState] = useState<ListState<T>>({ status: "loading", data: [] });

  useEffect(() => {
    const ref = collection(getDb(), name);
    const source = newestFirstBy ? query(ref, orderBy(newestFirstBy, "desc")) : ref;

    return onSnapshot(
      source,
      (snap) =>
        setState({
          status: "ready",
          data: snap.docs.map((d) => ({ ...d.data(), id: d.id }) as T),
        }),
      (error) => {
        console.error(`Gagal memuat ${name}:`, error);
        setState({ status: "error", data: [] });
      },
    );
  }, [name, newestFirstBy]);

  return state;
}
