import type { Metadata } from "next";
import { Instrument_Serif } from "next/font/google";
import type { ReactNode } from "react";
import SmoothScroll from "@/src/components/winter/SmoothScroll";
import Snowfall from "@/src/components/winter/Snowfall";
import WinterAudio from "@/src/components/winter/WinterAudio";
import { getHomepageBlogs, getMediumBlogs } from "@/src/data/blogs";
import { data } from "@/src/data/data";
import { getProjects } from "@/src/data/projects";
import { getTweet, type Tweet } from "react-tweet/api";
import { getContentHighlights } from "@/src/data/tweets";

// Only these, in this order. Titles override the repo name where the page calls it something else.
const winterProjects: { repo: string; title?: string }[] = [
  { repo: "cex" },
  { repo: "my-search-engine" },
  { repo: "quickduel" },
  { repo: "ai-agent-cli", title: "Harness" },
];

// Recent posts shown on this page in addition to the most-liked ones from data.tweets.
const recentPostIds = [
  "2128813341934284940",
  "2126982871542050835",
  "2126596300481462277",
  "2123730164232380418",
];

export const revalidate = 21600;

export const metadata: Metadata = {
  title: "Winter",
  description: "Amitesh Singh: backend engineer building real-time systems. A quiet winter edition of my portfolio.",
  alternates: { canonical: "/winter" },
};

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

// Tweet text ends with t.co media links; drop them so the snippet reads cleanly.
const tweetSnippet = (text: string) => text.replace(/https:\/\/t\.co\/\S+/g, "").replace(/\s+/g, " ").trim();

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-14">
    <h2 className={`${serif.className} mb-4 text-2xl italic text-sky-100/90`}>{title}</h2>
    <ul className="divide-y divide-white/[0.06]">{children}</ul>
  </section>
);

const Row = ({ href, title, meta, note }: { href?: string; title: string; meta?: string; note?: string }) => {
  const body = (
    <>
      <div className="flex items-baseline justify-between gap-4">
        <span className="line-clamp-2 min-w-0 text-[15px] text-slate-100">{title}</span>
        {meta ? <span className="shrink-0 text-xs tabular-nums text-slate-500">{meta}</span> : null}
      </div>
      {note ? <p className="mt-1 line-clamp-1 text-sm text-slate-400">{note}</p> : null}
    </>
  );

  return (
    <li>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          data-click
          className="block py-3 transition-opacity duration-300 hover:opacity-50"
        >
          {body}
        </a>
      ) : (
        <div className="py-3">{body}</div>
      )}
    </li>
  );
};

const links = [
  { label: "GitHub", href: data.socialLinks.github },
  { label: "X", href: data.socialLinks.twitter },
  { label: "LinkedIn", href: data.socialLinks.linkedin },
  { label: "Resume", href: data.resume.url },
  { label: "Email", href: `mailto:${data.email}` },
];

export default async function WinterPage() {
  const [allProjects, blogs, highlights, recentPosts] = await Promise.all([
    getProjects(),
    getMediumBlogs(),
    getContentHighlights(4),
    Promise.all(recentPostIds.map((id) => getTweet(id, { next: { revalidate } }).catch(() => undefined))),
  ]);

  const projects = winterProjects.flatMap(({ repo, title }) => {
    const project = allProjects.find((p) => p.repo === repo);
    return project ? [{ ...project, title: title ?? project.title }] : [];
  });

  // Recent posts first, then the most-liked ones that aren't already listed.
  const recent = recentPosts.filter((tweet): tweet is Tweet => Boolean(tweet));
  const posts = [...recent, ...highlights.topTweets.filter((t) => !recent.some((r) => r.id_str === t.id_str))].sort(
    (a, b) => b.favorite_count - a.favorite_count,
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_top,#0a1226_0%,#04070f_45%,#010205_100%)] text-slate-300">
      <SmoothScroll />
      {/* The moon sits behind the snow. Small and faint on phones, where it would sit under the text. */}
      <div
        aria-hidden
        className="pointer-events-none fixed top-8 right-5 h-20 w-20 rounded-full opacity-40 sm:top-16 sm:right-[8%] sm:h-36 sm:w-36 sm:opacity-90"
        style={{
          background:
            "radial-gradient(circle at 62% 30%, rgba(100,116,139,0.35) 0 9%, transparent 10%), radial-gradient(circle at 34% 58%, rgba(100,116,139,0.3) 0 13%, transparent 14%), radial-gradient(circle at 66% 70%, rgba(100,116,139,0.25) 0 6%, transparent 7%), radial-gradient(circle at 38% 34%, #f8fafc 0%, #e2e8f0 45%, #94a3b8 100%)",
          boxShadow: "0 0 40px 6px rgba(226,232,240,0.18), 0 0 160px 50px rgba(148,163,184,0.08)",
        }}
      />
      <Snowfall />
      <WinterAudio />

      <main className="relative z-10 mx-auto max-w-xl px-6 pt-20 pb-16 sm:pt-28">
        <header>
          <h1 className={`${serif.className} text-5xl leading-none text-white`}>{data.name}</h1>
          <p className="mt-3 text-[15px] text-slate-400">
            Backend engineer · real-time systems · {data.location}
          </p>
          <p className="mt-2 inline-flex items-center gap-2 text-xs text-emerald-300/90">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            {data.availability}
          </p>
          <nav className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                data-click
                className="text-slate-300 underline decoration-white/15 underline-offset-4 transition-opacity duration-300 hover:opacity-50"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </header>

        <section className="mt-14">
          <h2 className={`${serif.className} mb-4 text-2xl italic text-sky-100/90`}>About</h2>
          <p className="leading-relaxed text-slate-300">
            I ship real-time systems end to end, and I make content about what I build. Most recently I was the
            founding engineer at Macro Rides.
          </p>
        </section>

        <Section title="Experience">
          {data.experience.map((job) => (
            <Row key={job.company} title={`${job.company} — ${job.role}`} meta={job.period} />
          ))}
        </Section>

        <Section title="Projects">
          {projects.map((project) => (
            <Row
              key={project.repo}
              href={project.liveUrl ?? project.githubUrl}
              title={project.title}
              meta={project.techTags[0]}
              note={project.description}
            />
          ))}
        </Section>

        {blogs.length > 0 ? (
          <Section title="Writing">
            {getHomepageBlogs(blogs, 4).map((blog) => (
              <Row key={blog.url} href={blog.url} title={blog.title} meta={blog.publishedAt} />
            ))}
          </Section>
        ) : null}

        {posts.length > 0 ? (
          <Section title="Content">
            {posts.map((tweet) => (
              <Row
                key={tweet.id_str}
                href={`https://x.com/${tweet.user.screen_name}/status/${tweet.id_str}`}
                title={tweetSnippet(tweet.text) || "Video post"}
                meta={`♥ ${compact.format(tweet.favorite_count)}`}
              />
            ))}
          </Section>
        ) : null}

        <footer className={`${serif.className} mt-20 text-center text-lg italic text-slate-500`}>
          Written on a cold night in Delhi.
        </footer>
      </main>
    </div>
  );
}
