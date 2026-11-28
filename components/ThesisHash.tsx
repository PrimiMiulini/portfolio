"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Nilai tampilan (dekoratif) untuk animasi; bukan hash dokumen sungguhan.
const FINAL_256 = "9f2c41b7e08a5d3c6e71f4a29b0d8c53e6a1f7240b9c3d8e5f1a2b4c6d7e8f90";
const FINAL_3 = "4be81d0a7c93f2e6158ad4c7b2e09f6a3d5c81e7b4a29f0c6d3e8b1a7f5c2d94";
const HEX = "0123456789abcdef";
const rnd = (n: number) => Array.from({ length: n }, () => HEX[Math.floor(Math.random() * 16)]).join("");
const cut = (h: string) => h.slice(0, 40) + "…";

export default function ThesisHash() {
  const [chunk, setChunk] = useState(36);
  const [h256, setH256] = useState(cut(FINAL_256));
  const [h3, setH3] = useState(cut(FINAL_3));
  const [ok, setOk] = useState(true);
  const timer = useRef<number | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const run = useCallback(() => {
    if (timer.current) window.clearInterval(timer.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setOk(false);
    let c = 0;
    timer.current = window.setInterval(() => {
      c++;
      setChunk(c);
      setH256(rnd(40) + "…");
      setH3(rnd(40) + "…");
      if (c >= 36) {
        window.clearInterval(timer.current!);
        setH256(cut(FINAL_256));
        setH3(cut(FINAL_3));
        setOk(true);
      }
    }, 55);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { run(); io.disconnect(); }
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); if (timer.current) window.clearInterval(timer.current); };
  }, [run]);

  return (
    <div className="hashbox" ref={box}>
      <div><span className="k">mode&nbsp;&nbsp;&nbsp;:</span> chunk-based hashing</div>
      <div><span className="k">skenario:</span> <span style={{ fontVariantNumeric: "tabular-nums" }}>{chunk}</span> / 36</div>
      <div><span className="k">sha-256:</span> <span className="v" aria-hidden="true">{h256}</span></div>
      <div><span className="k">sha3&nbsp;&nbsp;&nbsp;:</span> <span className="v" aria-hidden="true">{h3}</span></div>
      <div className={`ok${ok ? " on" : ""}`} role="status">✓ integritas terverifikasi · 36/36 skenario</div>
      <button className="run" type="button" onClick={run}>Jalankan ulang</button>
    </div>
  );
}
