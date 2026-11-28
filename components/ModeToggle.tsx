"use client";

import { useEffect, useRef, useState } from "react";

const easeOutBack = (p: number) => {
  const c1 = 1.5, c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};
const easeIn = (p: number) => p * p * p;

function drawTile(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, angle: number, fill: string, edge: string, shade: string) {
  // Rotasi sumbu X di tengah kotak + perspektif sederhana (trapesium).
  const h = s * Math.abs(Math.cos(angle));
  if (h < 0.5) return;
  const cy = y + s / 2, k = (0.22 * Math.sin(angle) * s) / 2;
  const top = cy - h / 2, bot = cy + h / 2;
  ctx.beginPath();
  ctx.moveTo(x - k, top); ctx.lineTo(x + s + k, top);
  ctx.lineTo(x + s - k, bot); ctx.lineTo(x + k, bot);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.fillStyle = shade; ctx.fill();
  ctx.strokeStyle = edge; ctx.stroke();
}

export default function ModeToggle() {
  const [dark, setDark] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const busy = useRef(false);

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
    if (busy.current) return;
    const toDark = !document.documentElement.classList.contains("mode-dark");
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) { apply(toDark); return; }

    busy.current = true;
    const root = document.documentElement;
    root.classList.add("switching");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth, H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 1;

    const size = W < 600 ? 36 : 48;
    const cols = Math.ceil(W / size), rows = Math.ceil(H / size);
    const tiles: { x: number; y: number; delay: number }[] = [];
    let maxDelay = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const delay = r * 26 + Math.abs(c - cols / 2) * 6 + Math.random() * 40;
      maxDelay = Math.max(maxDelay, delay);
      tiles.push({ x: c * size, y: r * size, delay });
    }
    const fill = toDark ? "#0e0c1a" : "#fbfaff";
    const edge = toDark ? "rgba(155,123,255,.30)" : "rgba(124,77,255,.20)";
    const dur = 420, end1 = maxDelay + dur, end2 = maxDelay * 0.8 + dur;
    canvas.hidden = false;

    let start: number | null = null, phase = 1;
    const frame = (now: number) => {
      if (start === null) start = now;
      const t = now - start;
      ctx.clearRect(0, 0, W, H);
      for (const tl of tiles) {
        if (phase === 1) {
          const p = Math.min(Math.max((t - tl.delay) / dur, 0), 1);
          if (p === 0) continue;
          const a = (-Math.PI / 2) * (1 - easeOutBack(p));
          drawTile(ctx, tl.x, tl.y, size, a, fill, edge, `rgba(0,0,0,${(0.45 * Math.abs(Math.sin(a))).toFixed(3)})`);
        } else {
          const p = Math.min(Math.max((t - tl.delay * 0.8) / dur, 0), 1);
          if (p === 1) continue;
          const a = (Math.PI / 2) * easeIn(p);
          drawTile(ctx, tl.x, tl.y, size, a, fill, edge, `rgba(255,255,255,${(0.35 * Math.sin(a)).toFixed(3)})`);
        }
      }
      if (phase === 1 && t >= end1) {
        apply(toDark);
        phase = 2; start = now;
      } else if (phase === 2 && t >= end2) {
        ctx.clearRect(0, 0, W, H);
        canvas.hidden = true;
        root.classList.remove("switching");
        busy.current = false;
        return;
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  return (
    <>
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
      <canvas ref={canvasRef} className="tiles" aria-hidden="true" hidden />
    </>
  );
}
