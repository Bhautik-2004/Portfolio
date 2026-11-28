"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { metaData } from "app/lib/config";
import { LuBot, LuUser } from "react-icons/lu";

type Mode = "human" | "agent";
const STORAGE_KEY = "view-mode";

const AgentModeContext = React.createContext<{
  mode: Mode;
  setMode: (m: Mode) => void;
}>({ mode: "human", setMode: () => {} });

export const useAgentMode = () => React.useContext(AgentModeContext);

function mdPathFor(pathname: string) {
  const p = pathname.replace(/\/+$/, "");
  return p === "" ? "/index.md" : `${p}.md`;
}

export function AgentModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = React.useState<Mode>("human");

  React.useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("mode");
    if (fromUrl === "agent" || fromUrl === "human") {
      setModeState(fromUrl);
      return;
    }
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "agent") setModeState("agent");
    } catch {}
  }, []);

  const setMode = React.useCallback((m: Mode) => {
    setModeState(m);
    try {
      localStorage.setItem(STORAGE_KEY, m);
    } catch {}
    const url = new URL(window.location.href);
    if (url.searchParams.has("mode")) {
      url.searchParams.delete("mode");
      window.history.replaceState(null, "", url.toString());
    }
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <AgentModeContext.Provider value={{ mode, setMode }}>
      {children}
    </AgentModeContext.Provider>
  );
}

export function AgentModeToggle() {
  const { mode, setMode } = useAgentMode();
  const base =
    "inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500";
  const on =
    "bg-white text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-white";
  const off =
    "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100";
  const options = [
    { value: "human" as const, label: "Human", Icon: LuUser },
    { value: "agent" as const, label: "Agent", Icon: LuBot },
  ];
  return (
    <div className="flex items-center gap-2.5">
      <div
        role="radiogroup"
        aria-label="View this site as"
        className="inline-flex items-center rounded-full bg-neutral-100 dark:bg-neutral-800/80 p-0.5 font-mono"
      >
        {options.map(({ value, label, Icon }) => (
          <button
            key={value}
            role="radio"
            aria-checked={mode === value}
            className={`${base} ${mode === value ? on : off}`}
            onClick={() => setMode(value)}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      <span className="hidden sm:inline text-xs text-neutral-500 dark:text-neutral-400">
        {mode === "agent" ? "Markdown view for AI agents" : "View as"}
      </span>
    </div>
  );
}

function AgentView({ pathname }: { pathname: string }) {
  const mdPath = mdPathFor(pathname);
  const [md, setMd] = React.useState<string | null>(null);
  const [error, setError] = React.useState(false);
  const [copied, setCopied] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    setMd(null);
    setError(false);
    fetch(mdPath, { headers: { Accept: "text/markdown" } })
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((t) => !cancelled && setMd(t))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [mdPath]);

  const prompt = `Read ${metaData.baseUrl}/llms.txt and tell me about ${metaData.name}.`;

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(null), 1500);
    } catch {}
  };

  const btn =
    "rounded-md border border-neutral-300 dark:border-neutral-700 px-2 py-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer";

  return (
    <section className="font-mono text-sm">
      <div className="mb-4 rounded-lg border border-neutral-300 dark:border-neutral-700 p-4 space-y-3">
        <p className="text-neutral-700 dark:text-neutral-300">
          You're viewing the agent version of this page: plain markdown, the
          same text AI agents get.
        </p>
        <div className="flex flex-wrap gap-2 text-xs">
          <a className={btn} href={mdPath} target="_blank" rel="noopener noreferrer">
            {mdPath}
          </a>
          <a className={btn} href="/llms.txt" target="_blank" rel="noopener noreferrer">
            /llms.txt
          </a>
          <a className={btn} href="/llms-full.txt" target="_blank" rel="noopener noreferrer">
            /llms-full.txt
          </a>
          <button className={btn} onClick={() => md && copy(md, "page")} disabled={!md}>
            {copied === "page" ? "Copied ✓" : "Copy markdown"}
          </button>
        </div>
        <div className="text-xs text-neutral-600 dark:text-neutral-400">
          <span>Prompt for your agent (ChatGPT, Claude, …): </span>
          <button
            onClick={() => copy(prompt, "prompt")}
            className="underline decoration-dotted underline-offset-2 text-left cursor-pointer"
            title="Copy prompt"
          >
            {copied === "prompt" ? "Copied ✓" : prompt}
          </button>
        </div>
      </div>

      <pre className="whitespace-pre-wrap break-words rounded-lg bg-neutral-100 dark:bg-neutral-900 p-4 leading-relaxed text-[13px] text-neutral-800 dark:text-neutral-200 overflow-x-auto">
        {error
          ? `No agent version for ${pathname}.\nSee /llms.txt for everything on this site.`
          : md ?? "Loading…"}
      </pre>
    </section>
  );
}

export function AgentModeContent({ children }: { children: React.ReactNode }) {
  const { mode } = useAgentMode();
  const pathname = usePathname();
  if (mode === "agent") return <AgentView pathname={pathname} />;
  return <>{children}</>;
}
