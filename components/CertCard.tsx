"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Certification } from "@/content/profile";

const MedalIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="9" r="6" /><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8" />
  </svg>
);

export default function CertCard({ certs }: { certs: Certification[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Certification | null>(null);
  const [page, setPage] = useState(0);

  const open = (c: Certification) => {
    setActive(c);
    setPage(0);
    const d = dialogRef.current;
    if (d && !d.open) d.showModal();
  };
  const close = () => {
    const d = dialogRef.current;
    if (!d?.open) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { d.close(); return; }
    d.classList.add("closing");
    window.setTimeout(() => { d.classList.remove("closing"); d.close(); }, 220);
  };

  const img = active?.pages[page];

  return (
    <div className="sk reveal">
      <h3>Sertifikasi</h3>
      <ul className="certs">
        {certs.map((c) => (
          <li key={c.label}>
            <button type="button" className="cert" onClick={() => open(c)} aria-haspopup="dialog">
              <MedalIcon />
              {c.label}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className="skill-dialog cert-dialog"
        data-lenis-prevent
        aria-labelledby="cert-dialog-title"
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        onCancel={(e) => { e.preventDefault(); close(); }}
      >
        {active && img && (
          <div className="sd-body">
            <div className="sd-head">
              <span className="sd-logo cert-logo"><MedalIcon /></span>
              <div>
                <p className="sd-group">{active.date}</p>
                <h3 id="cert-dialog-title">{active.title}</h3>
              </div>
              <button type="button" className="sd-close" onClick={close} aria-label="Tutup">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            <p className="sd-desc">{active.issuer}{active.note ? `. ${active.note}` : ""}</p>

            <figure className="cert-view" key={`${active.label}-${page}`}>
              <Image
                src={img.src}
                alt={`${active.title}, halaman ${page + 1}`}
                width={img.width}
                height={img.height}
                sizes="(max-width: 960px) 92vw, 860px"
              />
            </figure>

            <div className="cert-actions">
              {active.pages.length > 1 && (
                <div className="cert-pages" role="group" aria-label="Halaman sertifikat">
                  {active.pages.map((_, i) => (
                    <button key={i} type="button" className="filter" aria-pressed={page === i} onClick={() => setPage(i)}>
                      Halaman {i + 1}
                    </button>
                  ))}
                </div>
              )}
              <a className="mini" href={active.pdf} target="_blank" rel="noopener">Buka PDF ↗</a>
              {active.verify && <a className="mini" href={active.verify} target="_blank" rel="noopener noreferrer">Verifikasi ↗</a>}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
