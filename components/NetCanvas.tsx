"use client";

import { useEffect, useRef } from "react";

type Node = { x: number; y: number; vx: number; vy: number; r: number };
type Packet = { a: number; b: number; t: number; speed: number };

const LINK = 130;

/**
 * Jaringan node di hero: titik-titik melayang yang terhubung seperti diagram server.
 * Node di dekat kursor tertarik dan menyala; sesekali "paket data" mengalir di garisnya.
 */
export default function NetCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !hero || !ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0, H = 0, nodes: Node[] = [], packets: Packet[] = [];
    let color = "#7c4dff", accent = "#e5488f";
    const mouse = { x: -9999, y: -9999, on: false };

    const readColors = () => {
      const s = getComputedStyle(document.documentElement);
      color = s.getPropertyValue("--violet").trim() || color;
      accent = s.getPropertyValue("--pink").trim() || accent;
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = hero.clientWidth; H = hero.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(Math.round((W * H) / (W < 700 ? 16000 : 13000)), 80);
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.4 + 1.2,
      }));
      packets = [];
    };

    const draw = (step: boolean) => {
      ctx.clearRect(0, 0, W, H);
      for (const n of nodes) {
        if (step) {
          if (mouse.on) {
            const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
            if (d < 180 && d > 1) { n.vx += (dx / d) * 0.012; n.vy += (dy / d) * 0.012; }
          }
          n.vx *= 0.985; n.vy *= 0.985;
          const sp = Math.hypot(n.vx, n.vy);
          if (sp < 0.08) { n.vx += (Math.random() - 0.5) * 0.03; n.vy += (Math.random() - 0.5) * 0.03; }
          n.x += n.vx; n.y += n.vy;
          if (n.x < 0 || n.x > W) n.vx *= -1;
          if (n.y < 0 || n.y > H) n.vy *= -1;
          n.x = Math.min(Math.max(n.x, 0), W); n.y = Math.min(Math.max(n.y, 0), H);
        }
      }
      ctx.lineWidth = 1;
      ctx.strokeStyle = color;
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > LINK) continue;
        const near = mouse.on ? Math.max(0, 1 - Math.hypot((a.x + b.x) / 2 - mouse.x, (a.y + b.y) / 2 - mouse.y) / 200) : 0;
        ctx.globalAlpha = (1 - d / LINK) * (0.22 + near * 0.5);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.fillStyle = color;
      for (const n of nodes) {
        const near = mouse.on ? Math.max(0, 1 - Math.hypot(n.x - mouse.x, n.y - mouse.y) / 180) : 0;
        ctx.globalAlpha = 0.45 + near * 0.55;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r + near * 1.6, 0, Math.PI * 2); ctx.fill();
      }
      // Paket data yang mengalir di sepanjang garis.
      if (step) {
        if (packets.length < 6 && Math.random() < 0.04 && nodes.length > 1) {
          const a = Math.floor(Math.random() * nodes.length);
          let best = -1, bestD = LINK;
          for (let j = 0; j < nodes.length; j++) {
            if (j === a) continue;
            const d = Math.hypot(nodes[a].x - nodes[j].x, nodes[a].y - nodes[j].y);
            if (d < bestD && Math.random() < 0.7) { best = j; bestD = d; }
          }
          if (best >= 0) packets.push({ a, b: best, t: 0, speed: 0.012 + Math.random() * 0.01 });
        }
        packets = packets.filter((p) => (p.t += p.speed) < 1);
      }
      ctx.fillStyle = accent;
      for (const p of packets) {
        const a = nodes[p.a], b = nodes[p.b];
        if (!a || !b) continue;
        const x = a.x + (b.x - a.x) * p.t, y = a.y + (b.y - a.y) * p.t;
        ctx.globalAlpha = Math.sin(p.t * Math.PI);
        ctx.shadowColor = accent; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;
    };

    readColors();
    resize();

    const mo = new MutationObserver(() => { readColors(); if (reduce) draw(false); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    if (reduce) {
      draw(false);
      const onResize = () => { resize(); draw(false); };
      window.addEventListener("resize", onResize);
      return () => { mo.disconnect(); window.removeEventListener("resize", onResize); };
    }

    let raf = 0, visible = true;
    const loop = () => { draw(true); raf = requestAnimationFrame(loop); };
    const startStop = () => {
      cancelAnimationFrame(raf);
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; startStop(); });
    io.observe(hero);
    const move = (e: PointerEvent) => {
      const b = hero.getBoundingClientRect();
      mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top;
      mouse.on = mouse.y >= 0 && mouse.y <= b.height;
    };
    const leave = () => { mouse.on = false; };
    let rt = 0;
    const onResize = () => { clearTimeout(rt); rt = window.setTimeout(resize, 150); };
    window.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", leave);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", startStop);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(rt);
      io.disconnect(); mo.disconnect();
      window.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", startStop);
    };
  }, []);

  return <canvas ref={ref} className="net" aria-hidden="true" />;
}
