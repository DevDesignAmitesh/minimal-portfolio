import { Instrument_Serif } from "next/font/google";
import type { ReactNode } from "react";
import SmoothScroll from "@/src/components/winter/SmoothScroll";
import PixelRain from "@/src/components/winter/PixelRain";
import WinterAudio from "@/src/components/winter/WinterAudio";
import { getHomepageBlogs, getMediumBlogs } from "@/src/data/blogs";
import { data } from "@/src/data/data";
import { type PortfolioProject, projects as allProjects, sourceUrl } from "@/src/data/projects";
import { getTweet, type Tweet } from "react-tweet/api";
import { getContentHighlights } from "@/src/data/tweets";

// Recent posts shown on this page in addition to the most-liked ones from data.tweets.
const recentPostIds = [
  "2128813341934284940",
  "2126982871542050835",
  "2126596300481462277",
  "2123730164232380418",
];

export const revalidate = 21600;

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

// Tweet text ends with t.co media links; drop them so the snippet reads cleanly.
const tweetSnippet = (text: string) => text.replace(/https:\/\/t\.co\/\S+/g, "").replace(/\s+/g, " ").trim();

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-14">
    <h2 className={`${serif.className} mb-4 text-2xl italic text-zinc-100`}>{title}</h2>
    <ul className="divide-y divide-white/[0.06]">{children}</ul>
  </section>
);

const Row = ({ href, title, meta, note }: { href?: string; title: string; meta?: string; note?: string }) => {
  const body = (
    <>
      <div className="flex items-baseline justify-between gap-4">
        <span className="line-clamp-2 min-w-0 text-[15px] text-zinc-100">{title}</span>
        {meta ? <span className="shrink-0 text-xs tabular-nums text-zinc-500">{meta}</span> : null}
      </div>
      {note ? <p className="mt-1 line-clamp-1 text-sm text-zinc-400">{note}</p> : null}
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

const ExternalLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    data-click
    className="text-zinc-300 underline decoration-white/15 underline-offset-4 transition-opacity duration-300 hover:opacity-50"
  >
    {children}
  </a>
);

// Name, one-line description, stack, links (only real ones) and the numbers line.
const ProjectRow = ({ project }: { project: PortfolioProject }) => (
  <li className="py-4">
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-[15px] text-zinc-100">{project.title}</span>
      <span className="flex shrink-0 gap-3 text-xs">
        {project.liveUrl ? <ExternalLink href={project.liveUrl}>{project.liveLabel ?? "Live"}</ExternalLink> : null}
        <ExternalLink href={sourceUrl(project)}>Source</ExternalLink>
      </span>
    </div>
    <p className="mt-1 text-sm leading-relaxed text-zinc-400">{project.description}</p>
    <p className="mt-2 text-xs text-zinc-500">{project.techTags.join(" · ")}</p>
    {project.numbers?.length ? (
      <p className="mt-1 text-xs text-zinc-500">
        <span className="text-zinc-400">Numbers:</span> {project.numbers.join(" · ")}
      </p>
    ) : null}
  </li>
);

const links = [
  { label: "GitHub", href: data.socialLinks.github },
  { label: "X", href: data.socialLinks.twitter },
  { label: "LinkedIn", href: data.socialLinks.linkedin },
  { label: "Resume", href: data.resume.url },
  { label: "Email", href: `mailto:${data.email}` },
];

export default async function WinterPage() {
  const [blogs, highlights, recentPosts] = await Promise.all([
    getMediumBlogs(),
    getContentHighlights(4),
    Promise.all(recentPostIds.map((id) => getTweet(id, { next: { revalidate } }).catch(() => undefined))),
  ]);

  const projects = allProjects.filter((project) => project.portfolio);

  // Recent posts first, then the most-liked ones that aren't already listed.
  const recent = recentPosts.filter((tweet): tweet is Tweet => Boolean(tweet));
  const posts = [...recent, ...highlights.topTweets.filter((t) => !recent.some((r) => r.id_str === t.id_str))].sort(
    (a, b) => b.favorite_count - a.favorite_count,
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-zinc-900 text-zinc-300">
      <SmoothScroll />
      <PixelRain />

      <main className="relative z-10 mx-auto max-w-xl px-6 pt-20 pb-16 sm:pt-28">
        <header>
          <div className="flex items-center justify-between gap-4">
            <h1 className={`${serif.className} text-5xl leading-none text-white`}>{data.name}</h1>
            <WinterAudio />
          </div>
          <p className="mt-3 text-[15px] text-zinc-400">{data.headline}</p>
          <p className="mt-2 inline-flex items-center gap-2 text-xs text-emerald-300/90">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            {data.availability} · {data.location}
          </p>
          <nav className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                data-click
                className="text-zinc-300 underline decoration-white/15 underline-offset-4 transition-opacity duration-300 hover:opacity-50"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </header>

        <section className="mt-14">
          <h2 className={`${serif.className} mb-4 text-2xl italic text-zinc-100`}>About</h2>
          <p className="leading-relaxed text-zinc-300">{data.shortBio}</p>
        </section>

        <Section title="Experience">
          {data.experience.map((job) => (
            <Row key={job.company} title={`${job.company} — ${job.role}`} meta={job.period} />
          ))}
        </Section>

        <Section title="Projects">
          <li className="pb-4">
            <a
              href={data.socialLinks.twitter}
              target="_blank"
              rel="noopener noreferrer"
              data-click
              className="block rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-opacity duration-300 hover:opacity-50"
            >
              <p className="text-xs tracking-wider text-emerald-300/90 uppercase">Currently building</p>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">{data.currentlyBuilding}</p>
              <p className="mt-2 text-xs text-zinc-500 underline decoration-white/15 underline-offset-4">Follow on X</p>
            </a>
          </li>
          {projects.map((project) => (
            <ProjectRow key={project.repo} project={project} />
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

        <footer className={`${serif.className} mt-20 text-center text-lg italic text-zinc-500`}>
          Written on a rainy night in Delhi.
        </footer>
      </main>
    </div>
  );
}
