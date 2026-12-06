import { getRepoDescriptions, repoPreviewImage, repoUrl } from "./github";

// One name per project, used identically on the site, the resume and GitHub.
// Order = order of importance. `portfolio: true` projects are listed on the homepage, in this order.
// The parked bento page overrides descriptions with the GitHub repo description; the homepage
// uses the description written here.
export interface PortfolioProject {
  repo: string; // GitHub repo name
  title: string;
  description: string;
  techTags: string[];
  liveUrl?: string;
  // "Live" for a running app, "Demo" for a recorded video or post.
  liveLabel?: "Live" | "Demo";
  // Source link when it isn't the repo root (e.g. a folder inside a repo).
  sourceUrl?: string;
  // Measured numbers. Unknown ones stay as visible [NUMBER: …] placeholders; never make one up.
  numbers?: string[];
  portfolio?: boolean;
  // Screenshot in /public/projects/. Falls back to GitHub's generated repo preview.
  image?: string;
  // Optional ".mp4" / ".webm" in /public, played silently on the featured card.
  video?: string;
  featured?: boolean;
  // One-line traction stat shown on the featured card.
  highlight?: string;
}

export const projects: PortfolioProject[] = [
  {
    repo: "cex",
    image: "/projects/cex.png",
    title: "Centralized Exchange",
    description:
      "In-memory matching engine with price-time priority, Redis Streams between services, live order books over WebSockets and 5-second snapshots for crash recovery.",
    techTags: ["TypeScript", "Bun", "Redis Streams", "PostgreSQL", "WebSockets", "Docker"],
    liveUrl: "https://exchange.amitesh.work/",
    numbers: ["[NUMBER: orders/sec]", "[NUMBER: p99 order-to-fill latency]"],
    portfolio: true,
  },
  {
    repo: "quickduel",
    image: "/projects/quickduel.png",
    title: "QuickDuel",
    description:
      "Real-time 1v1 math duel with server-authoritative state, Redis SETNX locks on challenges and BullMQ delayed jobs that end each game.",
    techTags: ["WebSockets", "Redis", "BullMQ", "PostgreSQL", "Next.js"],
    liveUrl: "https://games.amitesh.work/",
    numbers: ["[NUMBER: concurrent rooms on one box]", "[NUMBER: p99 broadcast latency]"],
    portfolio: true,
  },
  {
    repo: "ai-agent-cli",
    title: "Harness",
    description:
      "Terminal AI coding agent with planning, approval gates, a sandboxed workspace, OpenAI/Gemini providers, persistent memory and local voice input.",
    techTags: ["TypeScript", "Bun", "OpenAI API", "Gemini API", "Whisper"],
    portfolio: true,
  },
  {
    repo: "browser-agent",
    title: "Browser Agent",
    description: "AI agent that browses websites to finish a task from a natural-language prompt.",
    techTags: ["TypeScript", "Playwright", "OpenAI API", "Express", "PostgreSQL"],
    liveUrl: "https://drive.google.com/file/d/1EU5WRId3RgwPABsvL_ipufQrlJtgI_yT/view",
    liveLabel: "Demo",
    portfolio: true,
  },
  {
    repo: "learn-voice-ai",
    title: "Voice AI Agent",
    description:
      "Voice agent built with LiveKit: speech-to-text, text-to-speech, voice activity and turn detection, tool calling and model fallbacks.",
    techTags: ["TypeScript", "Bun", "LiveKit Agents", "Silero VAD"],
    liveUrl: "https://x.com/Amitesh48256/status/2097669932276412711",
    liveLabel: "Demo",
    sourceUrl: "https://github.com/DevDesignAmitesh/learn-voice-ai/tree/main/livekit-agent",
    portfolio: true,
  },
  {
    repo: "my-search-engine",
    title: "Search Engine",
    description:
      "Crawler with per-host rate limiting, an inverted index with English + Hindi tokenization, and ranked, highlighted results.",
    techTags: ["TypeScript", "Bun", "Express", "React"],
    portfolio: true,
  },
  {
    repo: "sketchsprint",
    image: "/projects/sketchsprint.png",
    title: "SketchSprint",
    description: "Multiplayer draw-and-guess game on raw WebSockets.",
    techTags: ["TypeScript", "WebSockets", "Canvas API", "Next.js", "Docker"],
    liveUrl: "https://skribbl.amitesh.work/",
    portfolio: true,
  },
  {
    repo: "my-dmrc-booking-flow",
    title: "DMRC Booking on ONDC",
    description:
      "How a buyer app books Delhi Metro QR tickets over the ONDC network (TRV11 spec), with signed async messages and mocked sellers.",
    techTags: ["TypeScript", "ONDC", "React", "Vite"],
  },
  {
    repo: "autocannon-load-testing",
    title: "Load Testing Lab",
    description:
      "A bookings API load-tested with autocannon, including 100 connections racing to book the same room to prove the lock holds.",
    techTags: ["TypeScript", "Bun", "Express", "autocannon"],
  },
  {
    repo: "screensy",
    image: "/projects/screensy.png",
    featured: true,
    highlight: "150+ demos shipped with it, and people are using it",
    title: "Screensy",
    description:
      "Browser-based screen recorder compositing screen, face cam and wallpaper client-side. Video is never uploaded.",
    techTags: ["TypeScript", "Next.js", "Canvas API", "Express", "PostgreSQL"],
    liveUrl: "https://screensy.amitesh.work/",
  },
  {
    repo: "my-obs",
    title: "AI Video Studio",
    description:
      "My personal desktop recorder and AI video editor: captions, transcription, motion and an assistant that edits with me.",
    techTags: ["Electron", "TypeScript", "FFmpeg", "Claude API"],
  },
  {
    repo: "tui-typer",
    title: "tui-typer",
    description:
      "Multiplayer typing race in your terminal, published on npm with 1,000+ downloads.",
    techTags: ["TypeScript", "React", "Ink", "WebSockets"],
    liveUrl: "https://www.npmjs.com/package/tui-typer",
  },
  {
    repo: "canvasdraft",
    image: "/projects/canvasdraft.png",
    title: "CanvasDraft",
    description: "Excalidraw-inspired whiteboard focused on a clean, responsive canvas editing experience.",
    techTags: ["TypeScript", "Next.js", "Canvas API"],
    liveUrl: "https://excalidraw.amitesh.work/",
  },
  {
    repo: "sphere-landing",
    image: "/projects/sphere-landing.png",
    title: "Sphere Events",
    description: "Motion-driven landing page for an event booking platform.",
    techTags: ["Next.js", "Tailwind CSS", "Motion"],
    liveUrl: "https://sphere-site.vercel.app/",
  },
];

export type ResolvedProject = PortfolioProject & { githubUrl: string; image: string };

export const sourceUrl = (project: PortfolioProject) => project.sourceUrl ?? repoUrl(project.repo);

export const getProjects = async (): Promise<ResolvedProject[]> => {
  const descriptions = await getRepoDescriptions();

  return projects.map((project) => ({
    ...project,
    description: descriptions.get(project.repo.toLowerCase()) ?? project.description,
    githubUrl: sourceUrl(project),
    image: project.image ?? repoPreviewImage(project.repo),
  }));
};
