"use client";

import { useEffect, useRef } from "react";

interface Flake {
  x: number;
  y: number;
  r: number;
  speed: number;
  sway: number;
  phase: number;
  alpha: number;
}

// Wind pushes every flake the same way, so the whole fall leans slightly to the right.
const WIND = 0.35;
const DENSITY = 1 / 9000; // flakes per px² of viewport, capped below

const makeFlake = (w: number, h: number, anywhere: boolean): Flake => {
  const depth = Math.random(); // 0 = far, 1 = near: near flakes are bigger, faster, brighter
  return {
    x: Math.random() * (w + h * WIND) - h * WIND,
    y: anywhere ? Math.random() * h : -10,
    r: 0.6 + depth * 2,
    speed: 0.3 + depth * 1.1,
    sway: 0.2 + Math.random() * 0.5,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.35 + depth * 0.55,
  };
};

export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let flakes: Flake[] = [];
    let w = 0;
    let h = 0;
    let frame = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(160, Math.round(w * h * DENSITY));
      flakes = Array.from({ length: count }, (_, i) => flakes[i] ?? makeFlake(w, h, true));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fff";
      for (const f of flakes) {
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const tick = (t: number) => {
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speed;
        f.x += f.speed * WIND + Math.sin(t / 1400 + f.phase) * f.sway * 0.3;
        if (f.y > h + 10 || f.x > w + 10) flakes[i] = makeFlake(w, h, false);
      }
      draw();
      frame = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);
    // With reduced motion, show a still dusting of snow instead of an animation.
    if (reduceMotion) draw();
    else frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />;
}
