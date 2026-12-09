"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

export type SliderPhase = "idle" | "exit" | "enter";

export type MemberSlider = {
  index: number;
  arah: 1 | -1;
  phase: SliderPhase;
  total: number;
  reducedMotion: boolean;
  stageRef: RefObject<HTMLDivElement | null>;
  next: () => void;
  prev: () => void;
  goTo: (nilai: number) => void;
};

const DURASI_KELUAR = 260;
const DURASI_MASUK = 620;
const JEDA_GULIR = 700;
const AMBANG_GESER = 44;

export function useMemberSlider(total: number): MemberSlider {
  const [index, setIndex] = useState(0);
  const [arah, setArah] = useState<1 | -1>(1);
  const [phase, setPhase] = useState<SliderPhase>("idle");
  const [reducedMotion, setReducedMotion] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const indexRef = useRef(0);
  const phaseRef = useRef<SliderPhase>("idle");
  const aktifRef = useRef(false);
  const reducedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cooldownRef = useRef(0);
  const geserRef = useRef<{ x: number; y: number; id: number } | null>(null);
  const tahanKlikRef = useRef(false);

  const setIndeks = useCallback((nilai: number) => {
    indexRef.current = nilai;
    setIndex(nilai);
  }, []);

  const setFase = useCallback((nilai: SliderPhase) => {
    phaseRef.current = nilai;
    setPhase(nilai);
  }, []);

  const bersihkanTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const pindah = useCallback(
    (tujuan: number, nextArah: 1 | -1) => {
      if (tujuan === indexRef.current || phaseRef.current !== "idle") return;

      setArah(nextArah);

      if (reducedRef.current) {
        setIndeks(tujuan);
        return;
      }

      setFase("exit");
      bersihkanTimer();
      timerRef.current = setTimeout(() => {
        setIndeks(tujuan);
        setFase("enter");
        timerRef.current = setTimeout(() => {
          setFase("idle");
          timerRef.current = null;
        }, DURASI_MASUK);
      }, DURASI_KELUAR);
    },
    [bersihkanTimer, setFase, setIndeks],
  );

  const geser = useCallback(
    (nextArah: 1 | -1) => {
      if (total < 2) return;
      const tujuan = indexRef.current + nextArah;
      if (tujuan < 0 || tujuan >= total) return;
      pindah(tujuan, nextArah);
    },
    [pindah, total],
  );

  const next = useCallback(() => geser(1), [geser]);
  const prev = useCallback(() => geser(-1), [geser]);

  const goTo = useCallback(
    (nilai: number) => {
      if (total < 2) return;
      const tujuan = Math.min(total - 1, Math.max(0, Math.trunc(nilai)));
      if (tujuan === indexRef.current) return;
      pindah(tujuan, tujuan > indexRef.current ? 1 : -1);
    },
    [pindah, total],
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reducedRef.current = mq.matches;
      setReducedMotion(mq.matches);
    };

    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      aktifRef.current = true;
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        aktifRef.current = entry.isIntersecting && entry.intersectionRatio >= 0.35;
      },
      { threshold: [0, 0.35, 0.6] },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const onWheel = (event: WheelEvent) => {
      if (!aktifRef.current) return;
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || Math.abs(event.deltaX) < 18) return;
      if (phaseRef.current !== "idle") return;

      const nextArah: 1 | -1 = event.deltaX > 0 ? 1 : -1;
      const diBatas =
        (nextArah === 1 && indexRef.current >= total - 1) ||
        (nextArah === -1 && indexRef.current <= 0);

      if (diBatas) return;
      event.preventDefault();

      const sekarang = performance.now();
      if (sekarang - cooldownRef.current < JEDA_GULIR) return;
      cooldownRef.current = sekarang;
      geser(nextArah);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!aktifRef.current) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;

      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-no-swipe]")) return;

      geserRef.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    };

    const onPointerUp = (event: PointerEvent) => {
      const awal = geserRef.current;
      geserRef.current = null;
      if (!awal || awal.id !== event.pointerId || !aktifRef.current) return;

      const dx = event.clientX - awal.x;
      const dy = event.clientY - awal.y;
      if (Math.abs(dx) < AMBANG_GESER || Math.abs(dx) < Math.abs(dy) * 1.2) return;

      tahanKlikRef.current = true;
      window.setTimeout(() => {
        tahanKlikRef.current = false;
      }, 0);
      geser(dx < 0 ? 1 : -1);
    };

    const onKlik = (event: MouseEvent) => {
      if (!tahanKlikRef.current) return;
      tahanKlikRef.current = false;
      event.preventDefault();
      event.stopPropagation();
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("click", onKlik, true);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("click", onKlik, true);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [geser, total]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!aktifRef.current) return;
      if (document.querySelector("dialog[open]")) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        geser(1);
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        geser(-1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [geser]);

  useEffect(() => {
    if (indexRef.current > total - 1) setIndeks(Math.max(0, total - 1));
  }, [setIndeks, total]);

  useEffect(() => bersihkanTimer, [bersihkanTimer]);

  return {
    index,
    arah,
    phase,
    total,
    reducedMotion,
    stageRef,
    next,
    prev,
    goTo,
  };
}
