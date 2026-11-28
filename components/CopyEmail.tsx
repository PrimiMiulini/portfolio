"use client";

import { useRef, useState } from "react";

export default function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState("Salin email");
  const addr = useRef<HTMLSpanElement>(null);

  const selectText = () => {
    const el = addr.current;
    if (!el) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    setLabel("Tekan Ctrl+C");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setLabel("Tersalin ✓");
      window.setTimeout(() => setLabel("Salin email"), 1800);
    } catch {
      selectText();
    }
  };

  return (
    <>
      <a className="addr" href={`mailto:${email}`}><span ref={addr}>{email}</span></a>
      <button className="btn btn-main magnet" type="button" onClick={copy}>
        <span className="lbl" aria-live="polite">{label}</span>
      </button>
    </>
  );
}
