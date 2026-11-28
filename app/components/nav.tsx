"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeSwitch } from "./theme-switch";
import { AgentModeToggle } from "./agent-mode";
import { metaData } from "../lib/config";

const navItems = [
  { href: "/", label: "Home", match: (p: string) => p === "/" },
  {
    href: "/content/all",
    label: "Mind Garden",
    icon: "🌱",
    match: (p: string) => p.startsWith("/content") || p.startsWith("/blog"),
  },
  { href: "/projects", label: "Projects", match: (p: string) => p.startsWith("/projects") },
  { href: "/photos", label: "Photos", match: (p: string) => p.startsWith("/photos") },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="mb-12 lg:mb-16">
      {/* Utility row: how you view the site, not where you go */}
      <div className="flex items-center justify-between gap-4 pb-3 border-b border-neutral-200 dark:border-neutral-800">
        <AgentModeToggle />
        <ThemeSwitch />
      </div>

      {/* Identity + primary navigation */}
      <div className="flex flex-col gap-4 pt-6 md:flex-row md:items-end md:justify-between md:gap-8">
        <Link
          href="/"
          className="text-2xl md:text-3xl font-semibold tracking-tight leading-none"
        >
          {metaData.title}
        </Link>

        <nav aria-label="Main" className="-mx-4 px-4 md:mx-0 md:px-0 overflow-x-auto no-scrollbar">
          <ul className="flex items-center gap-5 md:gap-6 whitespace-nowrap">
            {navItems.map((item) => {
              const active = item.match(pathname);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex items-center gap-1.5 py-1 text-[15px] transition-colors underline-offset-[6px] decoration-2 decoration-blue-500 ${
                      active
                        ? "text-neutral-900 dark:text-neutral-100 underline"
                        : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                    }`}
                  >
                    {item.icon && <span aria-hidden="true">{item.icon}</span>}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
