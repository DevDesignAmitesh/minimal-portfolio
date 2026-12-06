"use client";

import { useEffect, useRef } from "react";

interface Drop {
  x: number;
  y: number;
  length: number; // in pixel cells
  speed: number;
  alpha: number;
}

// Everything is drawn on a coarse grid of square "pixels", so the rain reads as retro pixel art.
const CELL = 3;
// Each cell up the tail shifts left by this much, so streaks lean with the wind as little staircases.
const WIND = 0.25;
const DENSITY = 1 / 11000; // drops per px² of viewport, capped below
const COLOR = "212, 212, 216"; // zinc-300

const snap = (value: number) => Math.round(value / CELL) * CELL;

const makeDrop = (w: number, h: number, anywhere: boolean): Drop => {
  const depth = Math.random(); // 0 = far, 1 = near: near drops are longer, faster, brighter
  return {
    x: Math.random() * (w + h * WIND) - h * WIND,
    y: anywhere ? Math.random() * h : -Math.random() * 60,
    length: 2 + Math.round(depth * 4),
    speed: 3 + depth * 6,
    alpha: 0.18 + depth * 0.5,
  };
};

export default function PixelRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let drops: Drop[] = [];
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
      ctx.imageSmoothingEnabled = false;
      const count = Math.min(140, Math.round(w * h * DENSITY));
      drops = Array.from({ length: count }, (_, i) => drops[i] ?? makeDrop(w, h, true));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const d of drops) {
        // Head is brightest; the tail fades out cell by cell.
        for (let k = 0; k < d.length; k++) {
          ctx.fillStyle = `rgba(${COLOR}, ${d.alpha * (1 - k / d.length)})`;
          ctx.fillRect(snap(d.x - k * CELL * WIND), snap(d.y - k * CELL), CELL, CELL);
        }
      }
    };

    const tick = () => {
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        d.y += d.speed;
        d.x += d.speed * WIND;
        if (d.y - d.length * CELL > h || d.x > w + 10) drops[i] = makeDrop(w, h, false);
      }
      draw();
      frame = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);
    // With reduced motion, show a still frame of rain instead of an animation.
    if (reduceMotion) draw();
    else frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />;
}
