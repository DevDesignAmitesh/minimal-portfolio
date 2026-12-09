"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";

// Horizontal scroll-snap strip with left/right buttons. Swipe and trackpad scroll work natively;
// the buttons move by roughly one viewport of cards and disable at either end.
const TweetCarousel = ({ children }: { children: ReactNode }) => {
  const track = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const scroll = (direction: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: "smooth" });
  };

  const button =
    "flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-opacity hover:opacity-80 disabled:cursor-default disabled:opacity-30";

  return (
    <div>
      <div
        ref={track}
        onScroll={update}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth lg:gap-6"
      >
        {children}
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" aria-label="Previous posts" className={button} disabled={atStart} onClick={() => scroll(-1)}>
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button type="button" aria-label="Next posts" className={button} disabled={atEnd} onClick={() => scroll(1)}>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default TweetCarousel;
