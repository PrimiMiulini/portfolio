"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/lib/github";

export default function Projects({ projects }: { projects: Project[] }) {
  const languages = useMemo(() => Array.from(new Set(projects.map((p) => p.language))), [projects]);
  const [active, setActive] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const shown = active ? projects.filter((p) => p.language === active) : projects;

  const pick = (lang: string | null) => { setActive(lang); setRound((r) => r + 1); };

  return (
    <>
      {languages.length > 1 && (
        <div className="filters" role="group" aria-label="Saring proyek berdasarkan bahasa">
          <button type="button" className="filter" aria-pressed={active === null} onClick={() => pick(null)}>Semua</button>
          {languages.map((l) => (
            <button key={l} type="button" className="filter" aria-pressed={active === l} onClick={() => pick(l)}>{l}</button>
          ))}
        </div>
      )}
      <div className="grid">
        {shown.map((p, i) => (
          <article
            key={`${p.repo}-${round}`}
            className={`card reveal${round > 0 ? " enter" : ""}`}
            style={round > 0 ? { animationDelay: `${i * 60}ms` } : undefined}
            data-tilt
          >
            <div className="top">
              <span className="lang">{p.language}</span>
              <span className="repo">{p.repo}</span>
            </div>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <div className="acts">
              <a className="mini" href={p.url} target="_blank" rel="noopener noreferrer">Kode ↗</a>
              {p.demo && <a className="mini" href={p.demo} target="_blank" rel="noopener noreferrer">Demo ↗</a>}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
