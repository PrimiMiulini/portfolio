"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { catFrame, PALETTE, SPRITE_H, SPRITE_W, type Face, type Pose } from "@/lib/cat-sprite";
import { forClick, forCommand, forDialogClosed, forSection, greeting, idleThought, newMemory } from "./cat-voice";

type Pop = { id: number; x: number; kind: "heart" | "note" | "anger" };
type Override = { pose: Pose; face: Face; until: number } | null;

const WALK = 60, RUN = 300, ACC = 420, FLEE_ACC = 1400; // px/s, px/s²
const ANGRY_CLICKS = 5, CLICK_WINDOW = 2500, SLEEP_AFTER = 18000;
// Reaksi saat dielus/diganggu. Komentar soal tombol & section ada di cat-voice.ts.
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const PETTED = [
  "Purrr... enak~", "Meong! Elus lagi dong", "Mrrrp~ hehe", "Nyaa~ geli tau!",
  "Purr purr... di situ, di situ~", "Meoong <3", "Kamu wangi ikan ya?", "Hehe, aku suka kamu~",
  "Bos Prama juga suka ngelus aku kayak gini~", "Purr... kamu boleh main ke sini tiap hari",
];
const PETTED_NIGHT = [
  "Mrr... ngantuk~", "Purr... elus pelan-pelan ya", "Hoaam... temenin bobo yuk",
  "Meong... udah malem lho~", "Zzz... eh, aku masih bangun kok!",
];
const ANGRY = ["HSSSS! Udah ah!", "Ih! Jangan diuyel terus! >:(", "Grrr... aku ngambek!", "Meong! Bulu aku berantakan tau!"];
const WOKEN = ["Hoaaam... siapa sih?", "Mrrr... lima menit lagi...", "Eh? Ada ikan?", "Nyaa... aku lagi mimpi tuna..."];
const HEART = [".KK.KK.", "KPPKPPK", "KPPPPPK", ".KPPPK.", "..KPK..", "...K..."];
function PixelHeart() {
  return (
    <svg viewBox="0 0 7 6" shapeRendering="crispEdges" aria-hidden="true">
      {HEART.flatMap((row, y) => [...row].map((c, x) => c === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={c === "K" ? PALETTE.K : PALETTE.R} />))}
    </svg>
  );
}

/** Kucing 8-bit yang mondar-mandir, menunjuk tombol yang dipencet, dan bereaksi saat dielus. */
export default function Cat() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const s = useRef({
    x: 40, v: 0, target: 300, max: WALK, acc: ACC, dir: 1,
    wait: 1.5, step: 0, stepDist: 0, tail: 0, tailT: 0,
    blinkUntil: 0, nextBlink: 3000, lastTouch: 0, sleeping: false, sleepUntil: 0,
    afterArrive: null as null | "point" | "calm", pointAt: 0,
    over: null as Override,
  });
  const clicks = useRef<number[]>([]);
  const popId = useRef(0);
  const bubbleTimer = useRef(0);
  const mem = useRef(newMemory());
  const talk = useRef({ until: 0, last: 0 }); // kapan gelembung hilang & terakhir bicara
  const pending = useRef<{ kind: "skill" | "cert"; name: string } | null>(null);
  const [bubble, setBubble] = useState<string | null>(null);
  const [pops, setPops] = useState<Pop[]>([]);
  const [fx, setFx] = useState<"" | "hop" | "shake">("");
  const [asleep, setAsleep] = useState(false);

  const say = useCallback((text: string, ms?: number) => {
    const dur = ms ?? Math.min(1800 + text.length * 45, 5200); // kalimat panjang tampil lebih lama
    const now = performance.now();
    talk.current = { until: now + dur, last: now };
    window.clearTimeout(bubbleTimer.current);
    setBubble(text);
    bubbleTimer.current = window.setTimeout(() => setBubble(null), dur);
  }, []);

  const burst = useCallback((kind: Pop["kind"], n: number) => {
    const items: Pop[] = Array.from({ length: n }, (_, i) => ({ id: ++popId.current, x: (i - (n - 1) / 2) * 16 + (Math.random() * 10 - 5), kind }));
    setPops((p) => [...p, ...items]);
    window.setTimeout(() => setPops((p) => p.filter((x) => !items.includes(x))), 1400);
  }, []);

  const play = useCallback((f: "hop" | "shake") => {
    setFx("");
    requestAnimationFrame(() => setFx(f));
  }, []);

  const wake = useCallback(() => {
    const st = s.current;
    st.lastTouch = performance.now();
    if (st.sleeping) { st.sleeping = false; setAsleep(false); return true; }
    return false;
  }, []);

  // Loop utama: fisika gerak, pilihan frame sprite, dan menggambar saat frame berubah.
  useEffect(() => {
    const el = root.current, cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const st = s.current;
    const scale = () => (window.innerWidth < 600 ? 2 : 3);
    let sc = 0, lastKey = "";

    const setup = () => {
      sc = scale();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = SPRITE_W * sc * dpr; cv.height = SPRITE_H * sc * dpr;
      cv.style.width = `${SPRITE_W * sc}px`; cv.style.height = `${SPRITE_H * sc}px`;
      ctx.setTransform(sc * dpr, 0, 0, sc * dpr, 0, 0);
      lastKey = "";
    };
    const width = () => SPRITE_W * sc;
    const maxX = () => Math.max(window.innerWidth - width() - 8, 8);
    const draw = (pose: Pose, face: Face) => {
      // Mode gelap = waktunya tidur: pakai piyama & topi tidur.
      const pajamas = document.documentElement.classList.contains("mode-dark");
      const key = `${pose}|${face}|${st.step % 4}|${st.tail}|${pajamas}`;
      if (key === lastKey) return;
      lastKey = key;
      const g = catFrame({ pose, face, step: st.step, tail: st.tail, pajamas });
      ctx.clearRect(0, 0, SPRITE_W, SPRITE_H);
      for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y].length; x++) {
        const c = g[y][x];
        if (c === ".") continue;
        ctx.fillStyle = PALETTE[c];
        ctx.fillRect(x, y, 1, 1);
      }
    };

    setup();
    st.x = Math.round(maxX() * 0.12);
    st.target = st.x;
    st.lastTouch = performance.now();
    el.style.transform = `translate3d(${st.x}px,0,0)`;
    if (reduce) {
      draw("stand", "normal");
      const mo = new MutationObserver(() => draw("stand", "normal"));
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      return () => mo.disconnect();
    }

    let raf = 0, last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      // Bangun sendiri setelah tidur sebentar.
      if (st.sleeping && now > st.sleepUntil) {
        st.sleeping = false; setAsleep(false); st.lastTouch = now; st.wait = 0.8;
      }

      // Gerak dengan percepatan & perlambatan, jadi tidak kaku.
      const ov = st.over && now < st.over.until ? st.over : null;
      if (!ov) st.over = null;
      const frozen = ov !== null || st.sleeping;
      let desired = 0;
      if (!frozen && st.wait <= 0) {
        const d = st.target - st.x;
        if (Math.abs(d) > 1) desired = Math.sign(d) * Math.min(st.max, Math.sqrt(2 * st.acc * Math.abs(d) * 0.9));
      }
      const dv = desired - st.v, lim = st.acc * dt;
      st.v += Math.max(-lim, Math.min(lim, dv));
      st.x = Math.min(Math.max(st.x + st.v * dt, 8), maxX());
      if (Math.abs(st.v) > 2) st.dir = Math.sign(st.v);

      const moving = Math.abs(st.v) > 6;
      if (moving) {
        st.stepDist += Math.abs(st.v) * dt;
        const stride = Math.abs(st.v) > 150 ? 9 : 6;
        if (st.stepDist > stride) { st.stepDist = 0; st.step++; }
      } else if (!frozen) {
        if (st.wait > 0) st.wait -= dt;
        const arrived = Math.abs(st.target - st.x) <= 1.5;
        if (arrived && st.afterArrive === "point") {
          st.afterArrive = null;
          st.v = 0;
          st.dir = st.pointAt >= st.x + width() / 2 ? 1 : -1; // hadap ke tombolnya
          st.over = { pose: "point", face: "happy", until: now + 1800 };
        } else if (arrived && st.wait <= 0) {
          st.afterArrive = null;
          st.max = WALK; st.acc = ACC;
          if (now - st.lastTouch > SLEEP_AFTER && Math.random() < 0.5) {
            st.sleeping = true; setAsleep(true);
            st.sleepUntil = now + 10000 + Math.random() * 12000;
          } else {
            st.wait = 1.5 + Math.random() * 3.5;
            const span = Math.min(maxX(), 520);
            st.target = Math.min(Math.max(st.x + (Math.random() - 0.5) * 2 * span, 8), maxX());
          }
        }
      }

      // Ekor bergoyang & kedip saat diam
      st.tailT += dt;
      if (st.tailT > (moving ? 0.18 : 0.5)) { st.tailT = 0; st.tail ^= 1; }
      if (now > st.nextBlink) { st.blinkUntil = now + 140; st.nextBlink = now + 2200 + Math.random() * 3500; }

      let pose: Pose, face: Face;
      if (st.sleeping) { pose = "sleep"; face = "sleep"; }
      else if (ov) { pose = ov.pose; face = ov.face; }
      else if (moving) { pose = "walk"; face = st.afterArrive === "calm" ? "angry" : now < st.blinkUntil ? "blink" : "normal"; }
      else { pose = "stand"; face = now < st.blinkUntil ? "blink" : "normal"; }
      draw(pose, face);

      el.style.transform = `translate3d(${Math.round(st.x)}px,0,0)`;
      el.classList.toggle("left", st.dir < 0);
      raf = requestAnimationFrame(frame);
    };
    const start = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    start();
    document.addEventListener("visibilitychange", start);
    const onResize = () => { setup(); st.x = Math.min(st.x, maxX()); st.target = Math.min(st.target, maxX()); };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", start); window.removeEventListener("resize", onResize); };
  }, []);

  // Lari ke tombol/link yang dipencet lalu menunjuknya.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest(".cat")) return;
      const hit = t.closest<HTMLElement>("a, button, .tag, .cert, [role='button']");
      if (!hit) return;
      const remark = forClick(hit, mem.current);
      if (!remark) return; // mis. tombol di dalam jendela yang sedang terbuka
      wake();
      const st = s.current, cv = canvas.current;
      const w = cv?.offsetWidth ?? 99;
      const b = hit.getBoundingClientRect();
      const maxX = Math.max(window.innerWidth - w - 8, 8);
      // Berdiri di samping tombol (sisi yang lebih dekat) supaya kaki depannya menunjuk ke arahnya.
      const cx = b.left + b.width / 2;
      st.pointAt = cx;
      st.target = Math.min(Math.max(cx >= st.x + w / 2 ? cx - w * 0.85 : cx - w * 0.15, 8), maxX);
      st.max = RUN; st.acc = FLEE_ACC; st.wait = 0; st.over = null;
      st.afterArrive = "point";
      if (remark && "defer" in remark) pending.current = { kind: remark.defer, name: remark.name };
      else if (remark) say(remark.text);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [say, wake]);

  // Komentar soal keahlian/sertifikat baru keluar setelah jendelanya ditutup (jendela menutupi kucing).
  useEffect(() => {
    const onClose = (e: Event) => {
      if (!(e.target instanceof HTMLDialogElement) || !pending.current) return;
      const { kind, name } = pending.current;
      pending.current = null;
      window.setTimeout(() => say(forDialogClosed(kind, name)), 200);
    };
    document.addEventListener("close", onClose, true);
    return () => document.removeEventListener("close", onClose, true);
  }, [say]);

  // Perintah yang diketik di terminal.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key !== "Enter" || !(t instanceof HTMLInputElement) || !t.closest(".term")) return;
      const line = forCommand(t.value);
      if (line) { s.current.lastTouch = performance.now(); say(line); }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [say]);

  // Sapaan sesuai jam, komentar saat masuk section baru, dan gumaman kalau lama didiamkan.
  useEffect(() => {
    const quiet = () => performance.now() > talk.current.until && !s.current.sleeping;
    const hello = window.setTimeout(() => {
      try { if (sessionStorage.getItem("cat-hello")) return; sessionStorage.setItem("cat-hello", "1"); } catch { /* abaikan */ }
      say(greeting(new Date().getHours()));
    }, 1800);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting || !quiet()) continue;
        const line = forSection(e.target.id, mem.current);
        if (line) say(line);
      }
    }, { rootMargin: "-40% 0px -40% 0px" });
    document.querySelectorAll("main section[id]").forEach((sec) => io.observe(sec));
    const idle = window.setInterval(() => {
      const now = performance.now();
      if (quiet() && now - s.current.lastTouch > 25000 && now - talk.current.last > 30000 && Math.random() < 0.5) say(idleThought());
    }, 8000);
    return () => { window.clearTimeout(hello); io.disconnect(); window.clearInterval(idle); };
  }, [say]);

  useEffect(() => () => window.clearTimeout(bubbleTimer.current), []);

  const pet = () => {
    const now = performance.now();
    const st = s.current;
    if (wake()) {
      st.over = { pose: "stand", face: "blink", until: now + 900 };
      say(pick(WOKEN), 2200);
      return;
    }
    if (st.over?.pose === "angry" && now < st.over.until) { burst("anger", 1); play("shake"); return; }
    clicks.current = [...clicks.current.filter((t) => now - t < CLICK_WINDOW), now];
    st.v = 0; st.wait = 1.2; st.afterArrive = null;

    if (clicks.current.length >= ANGRY_CLICKS) {
      clicks.current = [];
      st.over = { pose: "angry", face: "angry", until: now + 1600 };
      say(pick(ANGRY), 2600);
      burst("anger", 3);
      play("shake");
      // Setelah marah, kabur ke sisi yang jauh.
      const w = canvas.current?.offsetWidth ?? 99;
      const maxX = Math.max(window.innerWidth - w - 8, 8);
      st.target = st.x > maxX / 2 ? 8 : maxX;
      st.max = RUN * 1.3; st.acc = FLEE_ACC; st.wait = 0;
      st.afterArrive = "calm";
      return;
    }
    if (Math.random() < 0.5) {
      st.over = { pose: "jump", face: "happy", until: now + 1000 };
      burst("heart", 4);
      play("hop");
    } else {
      st.over = { pose: "stand", face: "happy", until: now + 1600 };
      say(pick(document.documentElement.classList.contains("mode-dark") ? PETTED_NIGHT : PETTED), 2000);
      burst("note", 2);
      play("hop");
    }
  };

  return (
    <div ref={root} className="cat" aria-live="polite">
      {bubble && <div className="cat-bubble" key={bubble}>{bubble}</div>}
      {asleep && <div className="cat-zzz" aria-hidden="true"><span>z</span><span>z</span><span>Z</span></div>}
      {pops.map((p) => (
        <span key={p.id} className={`cat-pop pop-${p.kind}`} style={{ "--px": `${p.x}px` } as React.CSSProperties} aria-hidden="true">
          {p.kind === "heart" ? <PixelHeart /> : p.kind === "note" ? "♪" : p.kind === "anger" ? "#!" : null}
        </span>
      ))}
      <button
        type="button" className={`cat-btn ${fx}`} onClick={pet} onAnimationEnd={() => setFx("")}
        aria-label="Kucing maskot, klik untuk mengelus"
      >
        <canvas ref={canvas} className="cat-cv" aria-hidden="true" />
      </button>
    </div>
  );
}
