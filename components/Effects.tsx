"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/**
 * Efek global yang menempel pada markup server:
 * scroll halus, kursor, kapsul nav, parallax blob, tombol magnet,
 * kartu miring 3D, judul terbelah, reveal, garis timeline, dan angka berhitung.
 */
export default function Effects() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const cleanups: (() => void)[] = [];
    const on = <K extends keyof DocumentEventMap>(target: Document | HTMLElement, type: K, fn: (e: DocumentEventMap[K]) => void) => {
      target.addEventListener(type, fn as EventListener);
      cleanups.push(() => target.removeEventListener(type, fn as EventListener));
    };

    // Kapsul nav
    const links = document.querySelector<HTMLElement>(".links");
    const pill = links?.querySelector<HTMLElement>(".pill");
    if (links && pill) {
      links.querySelectorAll<HTMLAnchorElement>("a").forEach((a) => {
        const enter = () => { pill.style.width = `${a.offsetWidth}px`; pill.style.transform = `translateX(${a.offsetLeft}px)`; pill.style.opacity = "1"; };
        a.addEventListener("mouseenter", enter);
        cleanups.push(() => a.removeEventListener("mouseenter", enter));
      });
      on(links, "mouseleave", () => { pill.style.opacity = "0"; });
    }

    if (reduce) {
      return () => cleanups.forEach((f) => f());
    }

    gsap.registerPlugin(ScrollTrigger);

    // Scroll halus
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    on(document, "click", (e) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href")!;
      const el = id.length > 1 ? document.querySelector<HTMLElement>(id) : null;
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -70 }); history.replaceState(null, "", id); }
    });
    cleanups.push(() => { gsap.ticker.remove(tick); lenis.destroy(); });

    if (fine) {
      // Kursor kustom
      const dot = document.querySelector<HTMLElement>(".cur-dot");
      const ring = document.querySelector<HTMLElement>(".cur-ring");
      if (dot && ring) {
        let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, raf = 0;
        on(document, "mousemove", (e) => {
          mx = e.clientX; my = e.clientY;
          dot.style.left = `${mx}px`; dot.style.top = `${my}px`;
          document.documentElement.classList.add("cursor-on");
        });
        on(document, "mouseleave", () => document.documentElement.classList.remove("cursor-on"));
        const loop = () => { rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16; ring.style.left = `${rx}px`; ring.style.top = `${ry}px`; raf = requestAnimationFrame(loop); };
        raf = requestAnimationFrame(loop);
        cleanups.push(() => cancelAnimationFrame(raf));
        on(document, "mouseover", (e) => {
          const hit = (e.target as HTMLElement).closest("a, button, .tag, [data-tilt]");
          ring.classList.toggle("big", !!hit);
        });
      }

      // Parallax blob & chip di hero
      const hero = document.querySelector<HTMLElement>(".hero");
      if (hero) {
        const layers = hero.querySelectorAll<HTMLElement>("[data-depth]");
        on(hero, "mousemove", (e) => {
          const b = hero.getBoundingClientRect();
          const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
          layers.forEach((l) => { const d = Number(l.dataset.depth); l.style.transform = `translate(${x * d}px, ${y * d}px)`; });
        });
      }

      // Tombol magnet & kartu miring 3D (delegasi, ikut kartu yang dirender ulang oleh filter)
      let lastMagnet: HTMLElement | null = null;
      let lastCard: HTMLElement | null = null;
      on(document, "mousemove", (e) => {
        const t = e.target as HTMLElement;
        const btn = t.closest<HTMLElement>(".magnet");
        if (lastMagnet && lastMagnet !== btn) { lastMagnet.style.transform = ""; const l = lastMagnet.querySelector<HTMLElement>(".lbl"); if (l) l.style.transform = ""; }
        lastMagnet = btn;
        if (btn) {
          const b = btn.getBoundingClientRect();
          const x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
          btn.style.transform = `translate(${x * 0.3}px, ${y * 0.4}px)`;
          const lbl = btn.querySelector<HTMLElement>(".lbl");
          if (lbl) lbl.style.transform = `translate(${x * 0.12}px, ${y * 0.12}px)`;
        }
        const card = t.closest<HTMLElement>("[data-tilt]");
        if (lastCard && lastCard !== card) lastCard.style.transform = "";
        lastCard = card;
        if (card) {
          const b = card.getBoundingClientRect();
          const px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
          card.style.setProperty("--mx", `${px * 100}%`);
          card.style.setProperty("--my", `${py * 100}%`);
          card.style.transform = `translateY(-8px) rotateX(${(0.5 - py) * 12}deg) rotateY(${(px - 0.5) * 14}deg)`;
        }
      });
    }

    const ctx = gsap.context(() => {
      // Judul terbelah kata per kata
      document.querySelectorAll<HTMLElement>(".split").forEach((h) => {
        const walk = (node: Node) => {
          Array.from(node.childNodes).forEach((n) => {
            if (n.nodeType === Node.TEXT_NODE) {
              const frag = document.createDocumentFragment();
              (n.textContent ?? "").split(/(\s+)/).forEach((part) => {
                if (!part) return;
                if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
                const w = document.createElement("span"); w.className = "w";
                const i = document.createElement("i"); i.textContent = part;
                w.appendChild(i); frag.appendChild(w);
              });
              n.parentNode?.replaceChild(frag, n);
            } else if (n.nodeType === Node.ELEMENT_NODE && (n as HTMLElement).classList.contains("grad")) {
              // Teks bergradasi dianimasikan sebagai satu blok supaya background-clip tetap utuh.
              const w = document.createElement("span"); w.className = "w";
              const i = document.createElement("i");
              n.parentNode?.replaceChild(w, n);
              i.appendChild(n); w.appendChild(i);
            } else if (n.nodeType === Node.ELEMENT_NODE) walk(n);
          });
        };
        if (!h.dataset.split) { h.dataset.split = "1"; walk(h); }
        gsap.from(h.querySelectorAll(".w > i"), {
          yPercent: 110, rotate: 4, duration: 0.9, ease: "power4.out", stagger: 0.05,
          scrollTrigger: { trigger: h, start: "top 88%" },
        });
      });

      // Label section muncul seperti teks yang didekripsi saat masuk layar.
      const GLYPHS = "ABCDEF0123456789#$%&@<>/{}";
      document.querySelectorAll<HTMLElement>(".eyebrow").forEach((el) => {
        const text = el.textContent ?? "";
        el.setAttribute("aria-label", text);
        let raf = 0;
        const run = () => {
          cancelAnimationFrame(raf);
          let frame = 0;
          const total = 26;
          const tick = () => {
            frame++;
            el.textContent = text.split("").map((c, i) =>
              /\s|·/.test(c) || frame > (i / text.length) * total + 4 ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
            ).join("");
            if (frame < total + 6) raf = requestAnimationFrame(tick);
            else el.textContent = text;
          };
          tick();
        };
        ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: run });
        cleanups.push(() => { cancelAnimationFrame(raf); el.textContent = text; });
      });

      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el, i) => {
        gsap.from(el, { y: 60, opacity: 0, duration: 1, ease: "power3.out", delay: (i % 4) * 0.08, scrollTrigger: { trigger: el, start: "top 90%" } });
      });

      gsap.to(".tl-fill", { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".tl", start: "top 75%", end: "bottom 60%", scrub: true } });

      document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        const end = Number(el.dataset.count), dec = Number(el.dataset.dec ?? 0), o = { v: 0 };
        const fmt = (v: number) => (dec ? v.toFixed(dec) : Math.round(v).toLocaleString("id-ID"));
        el.textContent = fmt(0);
        ScrollTrigger.create({
          trigger: el, start: "top 90%", once: true,
          onEnter: () => gsap.to(o, { v: end, duration: 1.6, ease: "power2.out", onUpdate: () => { el.textContent = fmt(o.v); } }),
        });
      });
    });
    cleanups.push(() => ctx.revert());

    return () => cleanups.forEach((f) => f());
  }, []);

  return (
    <>
      <div className="cur-dot" aria-hidden="true" />
      <div className="cur-ring" aria-hidden="true" />
    </>
  );
}
