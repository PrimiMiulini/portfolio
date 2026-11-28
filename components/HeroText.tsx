"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const GLYPHS = "ABCDEF0123456789#$%&@<>/\\{}";
const reduced = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Nama muncul seperti teks yang didekripsi: huruf acak lalu terkunci satu per satu. */
export function DecryptName({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const raf = useRef<number | null>(null);

  const run = useCallback(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    if (raf.current) cancelAnimationFrame(raf.current);
    let frame = 0;
    const total = 38;
    const tick = () => {
      frame++;
      el.textContent = text
        .split("")
        .map((c, i) => (c === " " || frame > (i / text.length) * total + 6 ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
        .join("");
      if (frame < total + 8) raf.current = requestAnimationFrame(tick);
      else el.textContent = text;
    };
    tick();
  }, [text]);

  useEffect(() => {
    run();
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [run]);

  return (
    <h1 className="name hero-in" aria-label={text} onMouseEnter={run}>
      <span ref={ref} className="grad" aria-hidden="true">{text}</span>
    </h1>
  );
}

/** Teks peran yang diketik, dihapus, lalu berganti. */
export function TypingRole({ roles }: { roles: string[] }) {
  const [shown, setShown] = useState(roles[0]);

  useEffect(() => {
    if (reduced()) return;
    let r = 0, i = roles[0].length, deleting = true;
    let timer: number;
    const step = () => {
      const word = roles[r];
      i += deleting ? -1 : 1;
      setShown(word.slice(0, i));
      let wait = deleting ? 35 : 70;
      if (!deleting && i === word.length) { deleting = true; wait = 1800; }
      else if (deleting && i === 0) { deleting = false; r = (r + 1) % roles.length; wait = 300; }
      timer = window.setTimeout(step, wait);
    };
    timer = window.setTimeout(step, 2400);
    return () => window.clearTimeout(timer);
  }, [roles]);

  return (
    <p className="role hero-in">
      <span className="sr-only">{roles.join(", ")}</span>
      <span aria-hidden="true">{shown}</span>
      <span className="caret" aria-hidden="true" />
    </p>
  );
}
