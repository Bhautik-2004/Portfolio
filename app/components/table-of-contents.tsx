"use client";

import { useEffect, useState } from "react";
import type { TocHeading } from "app/lib/toc";

// How far below the top of the viewport a heading counts as "current".
const ACTIVE_OFFSET = 120;

function useActiveHeading(headings: TocHeading[]) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (headings.length === 0) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      let current: string | null = null;
      for (const { id } of headings) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top - ACTIVE_OFFSET <= 0) current = id;
        else break;
      }
      // At the very bottom of the page, highlight the last heading.
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom) current = headings[headings.length - 1].id;
      setActiveId(current ?? headings[0].id);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [headings]);

  return activeId;
}

function TocList({
  headings,
  activeId,
  onNavigate,
}: {
  headings: TocHeading[];
  activeId: string | null;
  onNavigate?: () => void;
}) {
  return (
    <ul className="border-l border-neutral-200 dark:border-neutral-800 space-y-1">
      {headings.map((h, i) => {
        const active = h.id === activeId;
        return (
          <li key={`${h.id}-${i}`}>
            <a
              href={`#${h.id}`}
              onClick={onNavigate}
              aria-current={active ? "location" : undefined}
              className={[
                "-ml-px block border-l-2 py-1 text-sm leading-snug transition-colors",
                h.level === 3 ? "pl-6" : "pl-3",
                active
                  ? "border-neutral-900 text-neutral-900 dark:border-neutral-100 dark:text-neutral-100"
                  : "border-transparent text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200",
              ].join(" ")}
            >
              {h.text}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

const label =
  "font-mono text-xs uppercase tracking-widest text-neutral-500 dark:text-neutral-400";

/** Sticky sidebar to the left of the content column, on wide screens only. */
export function TableOfContents({ headings }: { headings: TocHeading[] }) {
  const activeId = useActiveHeading(headings);
  if (headings.length < 2) return null;

  return (
    <aside
      aria-label="On this page"
      className="hidden min-[1400px]:block absolute right-full top-0 h-full w-52 mr-12"
    >
      <nav className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto toc-scroll pr-2">
        <p className={`${label} mb-3`}>On this page</p>
        <TocList headings={headings} activeId={activeId} />
      </nav>
    </aside>
  );
}

/** Collapsible version shown above the post on narrower screens. */
export function TableOfContentsInline({ headings }: { headings: TocHeading[] }) {
  const activeId = useActiveHeading(headings);
  const [open, setOpen] = useState(false);
  if (headings.length < 2) return null;

  return (
    <details
      open={open}
      onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}
      className="min-[1400px]:hidden mb-8 rounded-lg border border-neutral-200 dark:border-neutral-800 px-4 py-3"
    >
      <summary className={`${label} cursor-pointer select-none`}>
        On this page
      </summary>
      <div className="mt-3">
        <TocList
          headings={headings}
          activeId={activeId}
          onNavigate={() => setOpen(false)}
        />
      </div>
    </details>
  );
}
