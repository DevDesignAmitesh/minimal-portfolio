"use client";

import { Music, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createNightMusic, type NightMusic } from "./nightMusic";

// One audio context for the page: a soft click on any element marked data-click, and the
// night-music toggle. Browsers only allow audio after a user gesture, so nothing plays until then.
export default function WinterAudio() {
  const ctxRef = useRef<AudioContext | null>(null);
  const musicRef = useRef<NightMusic | null>(null);
  const [playing, setPlaying] = useState(false);

  const getCtx = () => {
    ctxRef.current ??= new AudioContext();
    if (ctxRef.current.state === "suspended") void ctxRef.current.resume();
    return ctxRef.current;
  };

  useEffect(() => {
    const click = () => {
      const ctx = getCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(1100, now);
      osc.frequency.exponentialRampToValueAtTime(500, now + 0.06);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    };

    const onClick = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest("[data-click]")) click();
    };

    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      void ctxRef.current?.close();
      ctxRef.current = null;
      musicRef.current = null;
    };
  }, []);

  const toggle = () => {
    const ctx = getCtx();
    musicRef.current ??= createNightMusic(ctx);
    if (playing) musicRef.current.stop();
    else musicRef.current.start();
    setPlaying(!playing);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? "Turn night music off" : "Play night music"}
      className="fixed right-5 bottom-5 z-20 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-slate-300 backdrop-blur-md transition-opacity duration-300 hover:opacity-60"
    >
      {playing ? <Music className="h-3.5 w-3.5 animate-pulse" /> : <VolumeX className="h-3.5 w-3.5" />}
      {playing ? "night music on" : "night music off"}
    </button>
  );
}
