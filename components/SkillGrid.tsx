"use client";

import { useRef, useState } from "react";
import type { Skill, SkillGroup } from "@/content/skills";
import { SkillIcon, skillStyle } from "@/lib/skill-icons";

export default function SkillGrid({ groups, children }: { groups: SkillGroup[]; children?: React.ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<{ skill: Skill; group: string } | null>(null);

  const open = (skill: Skill, group: string) => {
    setActive({ skill, group });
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

  return (
    <>
      <div className="skills">
        {groups.map((g) => (
          <div className="sk reveal" key={g.group}>
            <h3>{g.group}</h3>
            <ul className="tags">
              {g.items.map((s) => (
                <li key={s.name}>
                  <button type="button" className="tag" style={skillStyle(s.name)} onClick={() => open(s, g.group)} aria-haspopup="dialog">
                    <SkillIcon name={s.name} />
                    {s.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {children}
      </div>
      <p className="skill-hint">Klik keahlian untuk penjelasannya, atau klik sertifikat untuk melihat dokumennya.</p>

      <dialog
        ref={dialogRef}
        className="skill-dialog"
        data-lenis-prevent
        aria-labelledby="skill-dialog-title"
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        onCancel={(e) => { e.preventDefault(); close(); }}
      >
        {active && (
          <div className="sd-body" style={skillStyle(active.skill.name)}>
            <div className="sd-head">
              <span className="sd-logo"><SkillIcon name={active.skill.name} /></span>
              <div>
                <p className="sd-group">{active.group}</p>
                <h3 id="skill-dialog-title">{active.skill.name}</h3>
              </div>
              <button type="button" className="sd-close" onClick={close} aria-label="Tutup">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            <p className="sd-desc">{active.skill.desc}</p>
            {active.skill.usage.length > 0 && (
              <>
                <p className="sd-label">Dipakai di</p>
                <ul className="sd-usage">
                  {active.skill.usage.map((u) => (
                    <li key={u.where}>
                      <b>{u.href ? <a href={u.href} target="_blank" rel="noopener noreferrer">{u.where} ↗</a> : u.where}</b>
                      <span>{u.what}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
