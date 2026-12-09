import type { CSSProperties } from "react";
import type { Tweet } from "react-tweet/api";
import BentoTweet from "./BentoTweet";
import TweetCarousel from "./TweetCarousel";

// Tweets are rendered on the server (react-tweet), so there's no X embed script or iframe.
// Just the posts and their likes, most liked first, in a carousel.
const ContentSection = ({ tweets, index, className = "" }: { tweets: Tweet[]; index: number; className?: string }) => (
  <section
    className={`tweet-strip bento-reveal ${className}`}
    style={{ "--i": index } as CSSProperties}
    aria-labelledby="content-heading"
  >
    <div className="mb-4 px-1">
      <h2 id="content-heading" className="text-lg leading-snug text-foreground">
        I also make content
      </h2>
      <p className="text-sm text-muted-foreground">Skits, launches and build-in-public demos from X.</p>
    </div>

    <TweetCarousel>
      {tweets.map((tweet) => (
        <div
          key={tweet.id_str}
          className="h-[400px] w-[85%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-4.5rem)/4)]"
        >
          <BentoTweet tweet={tweet} />
        </div>
      ))}
    </TweetCarousel>
  </section>
);

export default ContentSection;
