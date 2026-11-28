"use client";

import { useEffect, useRef, useState } from "react";

/** Bilah progres scroll di bawah header. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      ref.current?.style.setProperty("--p", String(max > 0 ? Math.min(window.scrollY / max, 1) : 0));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);
  return <div ref={ref} className="progress" aria-hidden="true" />;
}

const rtf = typeof Intl !== "undefined" ? new Intl.RelativeTimeFormat("id", { numeric: "auto" }) : null;
function ago(iso: string) {
  const s = (Date.parse(iso) - Date.now()) / 1000;
  if (!rtf || Number.isNaN(s)) return "";
  const units: [Intl.RelativeTimeFormatUnit, number][] = [["day", 86400], ["hour", 3600], ["minute", 60]];
  for (const [u, n] of units) if (Math.abs(s) >= n) return rtf.format(Math.round(s / n), u);
  return "baru saja";
}

/** Baris status di footer: build dan kapan terakhir di-deploy (waktu build asli). */
export function StatusLine({ sha, builtAt }: { sha?: string; builtAt?: string }) {
  const [when, setWhen] = useState("");
  useEffect(() => {
    if (!builtAt) return;
    const set = () => setWhen(ago(builtAt));
    set();
    const id = window.setInterval(set, 60000);
    return () => window.clearInterval(id);
  }, [builtAt]);
  return (
    <span className="status">
      <span className="live" aria-hidden="true" /> online
      <span className="sep">·</span> build <code>{sha ? sha.slice(0, 7) : "lokal"}</code>
      {when && <><span className="sep">·</span> deploy {when}</>}
    </span>
  );
}
