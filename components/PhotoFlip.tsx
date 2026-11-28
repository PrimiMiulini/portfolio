"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { profile } from "@/content/profile";

export default function PhotoFlip() {
  const [flipped, setFlipped] = useState(false);
  const [flipping, setFlipping] = useState(false);
  const tiltRef = useRef<HTMLSpanElement>(null);
  const { real, illustration, width, height } = profile.photo;

  const toggle = () => {
    setFlipped((f) => !f);
    setFlipping(true);
    window.setTimeout(() => setFlipping(false), 1000);
  };

  const onMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!tiltRef.current || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const b = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - b.left) / b.width - 0.5;
    const py = (e.clientY - b.top) / b.height - 0.5;
    tiltRef.current.style.transform = `rotateX(${-py * 10}deg) rotateY(${px * 12}deg)`;
  };
  const onLeave = () => { if (tiltRef.current) tiltRef.current.style.transform = ""; };

  return (
    <div className="hero-photo photo-in">
      <div className="photo-wrap">
        <div className="floaters" data-depth="-22" aria-hidden="true">
          <span className="chip c1">&lt;?php ?&gt;</span>
          <span className="chip c2">laravel new app</span>
          <span className="chip c3">nmap -sV</span>
        </div>
        <button
          type="button"
          className={`photo-card${flipping ? " flipping" : ""}`}
          aria-pressed={flipped}
          aria-label={flipped ? "Tampilkan foto asli" : "Tampilkan versi ilustrasi"}
          onClick={toggle}
          onMouseMove={onMove}
          onMouseLeave={onLeave}
          data-cursor
        >
          <span ref={tiltRef} className="photo-tilt">
            <span className="photo-face front">
              <Image src={real} alt="Foto Muhammad Prama Maulana" width={width} height={height} priority sizes="(max-width: 760px) 90vw, 400px" />
            </span>
            <span className="photo-face back">
              <Image src={illustration} alt="Ilustrasi Muhammad Prama Maulana" width={width} height={height} loading="eager" sizes="(max-width: 760px) 90vw, 400px" />
            </span>
          </span>
        </button>
      </div>
      <p className="photo-hint">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" />
        </svg>
        {flipped ? "Klik untuk kembali ke foto asli" : "Klik fotonya untuk versi ilustrasi"}
      </p>
    </div>
  );
}
