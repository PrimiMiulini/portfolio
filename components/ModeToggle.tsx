"use client";

import { useEffect, useState } from "react";

const BG = { light: "#fbfaff", dark: "#0e0c1a" };
const EDGE = { light: "rgba(124,77,255,.22)", dark: "rgba(155,123,255,.32)" };
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

function drawTile(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, angle: number, fill: string, edge: string | null, shade: number) {
  // Flip pada sumbu X di tengah kotak + perspektif sederhana (trapesium).
  const h = s * Math.abs(Math.cos(angle));
  if (h < 0.5) return;
  const cy = y + s / 2, flip = angle > Math.PI / 2 ? -1 : 1;
  const k = (flip * 0.22 * Math.sin(angle) * s) / 2;
  const top = cy - h / 2, bot = cy + h / 2;
  ctx.beginPath();
  ctx.moveTo(x - k, top); ctx.lineTo(x + s + k, top);
  ctx.lineTo(x + s - k, bot); ctx.lineTo(x + k, bot);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (shade > 0.003) { ctx.fillStyle = `rgba(0,0,0,${shade.toFixed(3)})`; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.stroke(); }
}

export default function ModeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    // Membaca class yang sudah dipasang skrip tema sebelum hidrasi.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDark(document.documentElement.classList.contains("mode-dark"));
  }, []);

  const apply = (toDark: boolean) => {
    document.documentElement.classList.toggle("mode-dark", toDark);
    try { localStorage.setItem("theme", toDark ? "dark" : "light"); } catch { /* penyimpanan diblokir */ }
    setDark(toDark);
  };

  const onClick = () => {
    const root = document.documentElement;
    if (root.classList.contains("switching")) return;
    const toDark = !root.classList.contains("mode-dark");
    const canvas = document.getElementById("theme-tiles") as HTMLCanvasElement | null;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) { apply(toDark); return; }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth, H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 1;

    const size = W < 600 ? 36 : 48;
    const cols = Math.ceil(W / size), rows = Math.ceil(H / size);
    const waveAt = (r: number, c: number) => r * 26 + Math.abs(c - cols / 2) * 6;
    const tiles: { x: number; y: number; delay: number }[] = [];
    let maxDelay = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const delay = waveAt(r, c) + Math.random() * 40;
      maxDelay = Math.max(maxDelay, delay);
      tiles.push({ x: c * size, y: r * size, delay });
    }
    const from = toDark ? "light" : "dark", to = toDark ? "dark" : "light";
    const dur = 560, end = maxDelay + dur + 40;

    // Kotak warna lama menutup latar dulu (konten tetap di atasnya), baru tema diganti.
    canvas.hidden = false;
    ctx.fillStyle = BG[from];
    ctx.fillRect(0, 0, W, H);

    // Tiap elemen yang terlihat ganti warna tepat saat kotak di belakangnya terbalik.
    const timed: HTMLElement[] = [];
    for (const el of document.body.querySelectorAll<HTMLElement>("*")) {
      const b = el.getBoundingClientRect();
      if (b.bottom < 0 || b.top > H || (b.width === 0 && b.height === 0)) continue;
      const r = Math.floor(Math.max(b.top, 0) / size);
      const c = Math.floor(Math.min(Math.max(b.left + b.width / 2, 0), W - 1) / size);
      el.style.setProperty("--td", `${Math.round(waveAt(r, c) + 20 + dur * 0.5)}ms`);
      timed.push(el);
    }
    root.classList.add("switching", "theming");
    void root.offsetWidth; // pastikan transisi terpasang sebelum warna berubah
    apply(toDark);

    let start: number | null = null;
    const frame = (now: number) => {
      if (start === null) start = now;
      const t = now - start;
      ctx.clearRect(0, 0, W, H);
      for (const tl of tiles) {
        const p = Math.min(Math.max((t - tl.delay) / dur, 0), 1);
        if (p === 1) continue; // sudah terbalik: latar baru di bawahnya sama warnanya
        if (p === 0) { ctx.fillStyle = BG[from]; ctx.fillRect(tl.x, tl.y, size + 0.5, size + 0.5); continue; }
        const a = Math.PI * easeInOut(p);
        const back = a > Math.PI / 2;
        drawTile(ctx, tl.x, tl.y, size, a, BG[back ? to : from], EDGE[back ? to : from], 0.4 * Math.sin(a));
      }
      if (t < end) { requestAnimationFrame(frame); return; }
      ctx.clearRect(0, 0, W, H);
      canvas.hidden = true;
      root.classList.remove("switching", "theming");
      for (const el of timed) el.style.removeProperty("--td");
    };
    requestAnimationFrame(frame);
  };

  return (
    <button className="mode-btn" type="button" onClick={onClick} aria-label={dark ? "Ganti ke mode terang" : "Ganti ke mode gelap"}>
      <svg className="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <svg className="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
      <span>{dark ? "Terang" : "Gelap"}</span>
    </button>
  );
}
