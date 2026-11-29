import Cat from "@/components/Cat";
import CertCard from "@/components/CertCard";
import CopyEmail from "@/components/CopyEmail";
import Effects from "@/components/Effects";
import { DecryptName, TypingRole } from "@/components/HeroText";
import ModeToggle from "@/components/ModeToggle";
import NetCanvas from "@/components/NetCanvas";
import PhotoFlip from "@/components/PhotoFlip";
import Projects from "@/components/Projects";
import SkillGrid from "@/components/SkillGrid";
import { ScrollProgress, StatusLine } from "@/components/StatusBits";
import Terminal from "@/components/Terminal";
import ThesisHash from "@/components/ThesisHash";
import { certifications, experience, marquee, profile, stats, thesis } from "@/content/profile";
import { skillGroups } from "@/content/skills";
import { fallbackProjects, projectOverrides } from "@/content/projects";
import { getProjects } from "@/lib/github";

// Data GitHub diperbarui paling lambat tiap 1 jam (ISR).
export const revalidate = 3600;

const DownloadIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" />
  </svg>
);

export default async function Home() {
  const { projects } = await getProjects({
    fallback: fallbackProjects,
    overrides: projectOverrides,
    token: process.env.GITHUB_TOKEN,
    // Saat build pakai cadangan agar build tidak gagal; saat revalidasi lempar error
    // agar halaman terakhir yang berhasil tetap tampil.
    throwOnError: process.env.NEXT_PHASE !== "phase-production-build",
  });

  return (
    <>
      <a className="skip" href="#main">Lewati ke konten</a>
      <Effects />
      <Cat />

      <header className="site-header">
        <div className="wrap nav">
          <a href="#top" className="logo" aria-label="Ke atas">prama<span>.</span>dev</a>
          <nav className="links" aria-label="Navigasi utama">
            <span className="pill" aria-hidden="true" />
            <a href="#pengalaman">Pengalaman</a>
            <a href="#proyek">Proyek</a>
            <a href="#keahlian">Keahlian</a>
            <a href="#kontak">Kontak</a>
          </nav>
          <ModeToggle />
        </div>
        <ScrollProgress />
      </header>

      <main id="main">
        <div className="hero" id="top">
          <div className="blob b1" data-depth="40" aria-hidden="true" />
          <div className="blob b2" data-depth="-30" aria-hidden="true" />
          <div className="blob b3" data-depth="20" aria-hidden="true" />
          <NetCanvas />
          <div className="wrap hero-grid">
            <div className="hero-text">
              <span className="badge hero-in"><span className="live" />{profile.status}</span>
              <p className="hello hero-in">Halo, saya</p>
              <DecryptName text={profile.name} />
              <TypingRole roles={profile.roles} />
              <p className="lead hero-in">{profile.lead}</p>
              <div className="ctas hero-in">
                <a className="btn btn-main magnet" href="#proyek"><span className="lbl">Lihat proyek</span><span className="arrow" aria-hidden="true">→</span></a>
                <a className="btn btn-ghost magnet" href={profile.cv} target="_blank" rel="noopener"><DownloadIcon /><span className="lbl">Unduh CV</span></a>
                <a className="btn btn-ghost magnet" href="#kontak"><span className="lbl">Hubungi saya</span></a>
              </div>
            </div>
            <PhotoFlip />
          </div>
        </div>

        <div className="marquee" aria-label="Teknologi yang saya pakai">
          <div className="track" aria-hidden="true">
            {[...marquee, ...marquee].map((m, i) => <span key={i}>{m}</span>)}
          </div>
          <p className="sr-only">{marquee.join(", ")}</p>
        </div>

        <section id="pengalaman" className="section">
          <div className="wrap">
            <p className="eyebrow">Pengalaman</p>
            <h2 className="h2 split">Kerja nyata, dampak terukur.</h2>
            <div className="tl">
              <div className="tl-line" aria-hidden="true"><div className="tl-fill" /></div>
              {experience.map((j) => (
                <div className="job reveal" key={j.role}>
                  <span className="when">{j.when}</span>
                  <h3>{j.role} · <span className="org">{j.org}</span></h3>
                  <p>{j.text}</p>
                </div>
              ))}
            </div>
            <div className="stats">
              {stats.map((s) => (
                <div className="stat reveal" key={s.label}>
                  <b data-count={s.value} data-dec={s.decimals}>{s.decimals ? s.value.toFixed(s.decimals) : s.value.toLocaleString("id-ID")}</b>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="proyek" className="section tight">
          <div className="wrap">
            <div className="proj-head">
              <div>
                <p className="eyebrow">Proyek · dari GitHub</p>
                <h2 className="h2 split">Hal-hal yang sudah saya bangun.</h2>
              </div>
            </div>
            <Projects projects={projects} />
            <div className="more">
              <a className="btn btn-ghost magnet" href={profile.github} target="_blank" rel="noopener noreferrer"><span className="lbl">Lihat semua repo di GitHub ↗</span></a>
            </div>

            <div className="thesis reveal">
              <div>
                <p className="eyebrow">{thesis.label}</p>
                <h3>{thesis.title}</h3>
                <p>{thesis.text}</p>
                <p><strong>{thesis.result}.</strong></p>
              </div>
              <ThesisHash />
            </div>
          </div>
        </section>

        <section id="keahlian" className="section tight">
          <div className="wrap">
            <p className="eyebrow">Keahlian</p>
            <h2 className="h2 split">Backend di depan, security di belakangnya.</h2>
            <SkillGrid groups={skillGroups}>
              <CertCard certs={certifications} />
            </SkillGrid>
          </div>
        </section>

        <section id="terminal" className="section tight">
          <div className="wrap">
            <p className="eyebrow">Terminal · coba ketik</p>
            <h2 className="h2 split">Lebih suka command line?</h2>
            <Terminal
              name={profile.name} roles={profile.roles} lead={profile.lead}
              email={profile.email} github={profile.github} linkedin={profile.linkedin} cv={profile.cv}
              projects={projects.map((x) => ({ title: x.title, repo: x.repo, url: x.url, language: x.language }))}
              skills={skillGroups.map((g) => ({ group: g.group, items: g.items.map((i) => i.name) }))}
              certs={certifications.map((c) => c.label)}
            />
          </div>
        </section>

        <section id="kontak" className="section tight">
          <div className="wrap">
            <p className="eyebrow">Kontak</p>
            <h2 className="big split">Butuh backend developer? <span className="grad">Ayo ngobrol.</span></h2>
            <div className="mail">
              <CopyEmail email={profile.email} />
              <a className="btn btn-ghost magnet" href={profile.linkedin} target="_blank" rel="noopener noreferrer"><span className="lbl">LinkedIn ↗</span></a>
              <a className="btn btn-ghost magnet" href={profile.github} target="_blank" rel="noopener noreferrer"><span className="lbl">GitHub ↗</span></a>
              <a className="btn btn-ghost magnet" href={profile.cv} target="_blank" rel="noopener"><DownloadIcon /><span className="lbl">Unduh CV</span></a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <StatusLine sha={process.env.VERCEL_GIT_COMMIT_SHA} builtAt={process.env.NEXT_PUBLIC_BUILD_TIME} />
          <span>Dibangun dengan Next.js · data proyek langsung dari GitHub</span>
        </div>
      </footer>
    </>
  );
}
