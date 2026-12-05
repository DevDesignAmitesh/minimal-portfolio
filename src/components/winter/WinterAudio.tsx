"use client";

import { Music, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createNightMusic, type NightMusic } from "./nightMusic";

// One audio context for the page: a camera-shutter sound on any element marked data-click, and the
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
    // Camera shutter: two short filtered noise bursts, the curtain opening ("click") then closing ("clack").
    const shutter = () => {
      const ctx = getCtx();
      const now = ctx.currentTime;
      const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

      for (const [offset, freq, level] of [[0, 3200, 0.35], [0.065, 1900, 0.28]]) {
        const source = ctx.createBufferSource();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        source.buffer = noise;
        filter.type = "bandpass";
        filter.frequency.value = freq;
        filter.Q.value = 1.2;
        gain.gain.setValueAtTime(level, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.04);
        source.connect(filter).connect(gain).connect(ctx.destination);
        source.start(now + offset);
      }
    };

    const onClick = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest("[data-click]")) shutter();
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
      className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-slate-300 backdrop-blur-md transition-opacity duration-300 hover:opacity-60"
    >
      {playing ? <Music className="h-3.5 w-3.5 animate-pulse" /> : <VolumeX className="h-3.5 w-3.5" />}
      <span className="hidden sm:inline">{playing ? "night music on" : "night music off"}</span>
    </button>
  );
}
