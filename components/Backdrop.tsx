"use client";

import { useEffect, useRef } from "react";

/**
 * Latar belakang tetap di balik seluruh halaman: grid titik, dua glow aurora
 * yang warnanya ikut section aktif, garis scan seperti radar, sorotan titik
 * yang mengikuti kursor, dan lapisan grain tipis di atas semuanya.
 * Kanvas #theme-tiles (dipakai ModeToggle) ada di paling bawah, di bawah titik,
 * supaya flip kotak saat ganti mode terjadi di belakang konten.
 */
export default function Backdrop() {
  const ref = useRef<HTMLDivElement>(null);

  // Warna aurora berganti mengikuti section yang sedang dibaca.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const zones = document.querySelectorAll<HTMLElement>("#top, main section[id]");
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) el.dataset.zone = e.target.id;
    }, { rootMargin: "-45% 0px -45% 0px" });
    zones.forEach((z) => io.observe(z));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !matchMedia("(pointer: fine)").matches) return;
    let raf = 0, x = 0, y = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        el.style.setProperty("--cx", `${x}px`);
        el.style.setProperty("--cy", `${y}px`);
        el.classList.add("lit");
      });
    };
    const leave = () => el.classList.remove("lit");
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <canvas id="theme-tiles" className="tiles" aria-hidden="true" hidden />
      <div ref={ref} className="backdrop" data-zone="top" aria-hidden="true">
        <div className="aurora a1" />
        <div className="aurora a2" />
        <div className="dots" />
        <div className="dots spot" />
        <div className="scanbar" />
      </div>
      <div className="grain" aria-hidden="true" />
    </>
  );
}
