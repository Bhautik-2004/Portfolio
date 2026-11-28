// Builds the plain-markdown ("agent") version of every page on the site.
// Used by Agent mode in the UI, the /<page>.md endpoints, /llms.txt and
// /llms-full.txt, so humans and AI agents always see the same content.
import { metaData, socialLinks, profile, photos } from "./config";
import { projects } from "app/projects/project-data";
import { getAllCategorizedPosts, getCategoryPosts } from "./posts";

export const CATEGORIES = ["blog", "books", "papers", "notes", "experiments"];

export const CATEGORY_INFO: Record<string, { title: string; description: string }> = {
  all: { title: "All Content", description: "Everything from books, papers, blog posts, notes, and experiments" },
  blog: { title: "Blog", description: "Articles, thoughts, and insights" },
  books: { title: "Books", description: "Book reviews, summaries, and key takeaways" },
  papers: { title: "Papers", description: "Notes and insights from academic papers" },
  notes: { title: "Notes", description: "Personal notes and reflections" },
  experiments: { title: "Experiments", description: "Hands-on projects and coding experiments" },
};

const url = (p: string) => `${metaData.baseUrl}${p === "/" ? "" : p}`;
export const mdUrl = (p: string) => `${metaData.baseUrl}${p === "/" ? "/index" : p}.md`;

function sortedPosts(posts = getAllCategorizedPosts()) {
  return [...posts].sort(
    (a, b) =>
      new Date(b.metadata.publishedAt).getTime() -
      new Date(a.metadata.publishedAt).getTime()
  );
}

function contacts() {
  return [
    `- Email: ${socialLinks.email.replace("mailto:", "")}`,
    `- GitHub: ${socialLinks.github}`,
    `- LinkedIn: ${socialLinks.linkedin}`,
    `- X / Twitter: ${socialLinks.twitter}`,
    `- Instagram: ${socialLinks.instagram}`,
    `- CV / Resume: ${profile.cvUrl}`,
  ].join("\n");
}

function postLine(p: { category: string; slug: string; metadata: any }) {
  const path = `/content/${p.category}/${p.slug}`;
  return `- [${p.metadata.title}](${url(path)}) (${p.metadata.publishedAt}, ${p.category}): ${p.metadata.summary} — markdown: ${mdUrl(path)}`;
}

function projectLines() {
  return projects
    .map((p) => `- [${p.title}](${p.url}) (${p.year}): ${p.description}`)
    .join("\n");
}

function footer(path: string) {
  return `\n---\nHuman version: ${url(path)}\nSite index for agents: ${metaData.baseUrl}/llms.txt\n`;
}

// Turns MDX into something closer to plain markdown for LLMs.
function cleanMdx(src: string) {
  return src
    .replace(/<Callout[^>]*emoji=["']([^"']*)["'][^>]*>([\s\S]*?)<\/Callout>/g, (_, e, body) =>
      body
        .trim()
        .split("\n")
        .map((l: string) => `> ${e ? e + " " : ""}${l.trim()}`.trimEnd())
        .join("\n")
    )
    .replace(/<YouTube[^>]*videoId=["']([^"']+)["'][^>]*\/>/g, "[YouTube video](https://www.youtube.com/watch?v=$1)")
    .replace(/<Image[^>]*src=["']([^"']+)["'][^>]*alt=["']([^"']*)["'][^>]*\/>/g, "![$2]($1)")
    .replace(/\]\(\//g, `](${metaData.baseUrl}/`)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function homeMarkdown() {
  const recent = sortedPosts().slice(0, 5).map(postLine).join("\n");
  return `# ${metaData.name}

> ${metaData.description}

${profile.bio.join("\n\n")}

## About
- Name: ${metaData.name}
- Role: ${profile.role}
- Website: ${metaData.baseUrl}
- Interests: ${profile.interests.join(", ")}

## Contact & profiles
${contacts()}

## Projects
${projectLines()}

## Recent writing
${recent || "_No posts yet._"}

## Pages
- [Home](${url("/")}) — markdown: ${mdUrl("/")}
- [Projects](${url("/projects")}) — markdown: ${mdUrl("/projects")}
- [Mind Garden (all writing)](${url("/content/all")}) — markdown: ${mdUrl("/content/all")}
- [Photos](${url("/photos")}) — markdown: ${mdUrl("/photos")}
${footer("/")}`;
}

export function projectsMarkdown() {
  return `# Projects by ${metaData.name}

${projectLines()}

More code: ${socialLinks.github}
${footer("/projects")}`;
}

export function photosMarkdown() {
  return `# Photos — ${metaData.name}

${photos.map((p) => `- ![${p.alt}](${metaData.baseUrl}${p.src}) ${p.alt}`).join("\n")}
${footer("/photos")}`;
}

export function snakeMarkdown() {
  return `# Snake

A small browser Snake game built into ${metaData.name}'s portfolio. It is interactive and has no text content; open ${url("/snake")} in a browser to play.
${footer("/snake")}`;
}

export function categoryMarkdown(category: string) {
  const info = CATEGORY_INFO[category];
  if (!info) return null;
  const posts = category === "all" ? sortedPosts() : sortedPosts(getCategoryPosts(category));
  return `# Mind Garden — ${info.title}

> ${info.description}. Writing by ${metaData.name}.

${posts.length ? posts.map(postLine).join("\n") : "_No content yet in this category._"}

Categories: ${["all", ...CATEGORIES].map((c) => `[${CATEGORY_INFO[c].title}](${mdUrl(`/content/${c}`)})`).join(" · ")}
${footer(`/content/${category}`)}`;
}

export function postMarkdown(category: string, slug: string) {
  if (!CATEGORIES.includes(category)) return null;
  const post = getCategoryPosts(category).find((p) => p.slug === slug);
  if (!post) return null;
  const m = post.metadata;
  return `# ${m.title}

- Author: ${metaData.name}
- Published: ${m.publishedAt}
- Category: ${category}
${m.tags ? `- Tags: ${m.tags}\n` : ""}${m.summary ? `- Summary: ${m.summary}\n` : ""}
${cleanMdx(post.content)}
${footer(`/content/${category}/${slug}`)}`;
}

/** Markdown for a site path like "/", "/projects", "/content/blog/foo". */
export function markdownForPath(pathname: string): string | null {
  const p = pathname.replace(/\/+$/, "") || "/";
  if (p === "/" || p === "/index") return homeMarkdown();
  if (p === "/projects") return projectsMarkdown();
  if (p === "/photos") return photosMarkdown();
  if (p === "/snake") return snakeMarkdown();
  if (p === "/blog") return categoryMarkdown("all");
  const parts = p.split("/").filter(Boolean);
  if (parts[0] === "content" && parts.length === 2) return categoryMarkdown(parts[1]);
  if (parts[0] === "content" && parts.length === 3) return postMarkdown(parts[1], parts[2]);
  return null;
}

/** Every path that has a markdown version (used for static generation & sitemap). */
export function allAgentPaths(): string[] {
  return [
    "/",
    "/projects",
    "/photos",
    "/snake",
    ...["all", ...CATEGORIES].map((c) => `/content/${c}`),
    ...getAllCategorizedPosts().map((p) => `/content/${p.category}/${p.slug}`),
  ];
}

export function llmsTxt() {
  return `# ${metaData.name}

> ${metaData.description}

This is the personal portfolio of ${metaData.name} (${profile.role}). Every page on this site has a plain-markdown version: append \`.md\` to any URL (the home page is ${mdUrl("/")}), or request it with the header \`Accept: text/markdown\`. The full site in one file: ${metaData.baseUrl}/llms-full.txt

## About
- [About ${metaData.name}](${mdUrl("/")}): bio, interests, contact details and links
- [CV / Resume](${profile.cvUrl}): latest CV (Google Drive)

## Projects
${projectLines()}

## Writing
${sortedPosts().map(postLine).join("\n") || "- _No posts yet._"}

## Profiles
- [GitHub](${socialLinks.github})
- [LinkedIn](${socialLinks.linkedin})
- [X / Twitter](${socialLinks.twitter})
- [Instagram](${socialLinks.instagram})

## Optional
- [Photos](${mdUrl("/photos")}): event photos (GDG Ahmedabad 2025, SSIP 2025)
- [Sitemap](${metaData.baseUrl}/sitemap.xml)
- [RSS feed](${metaData.baseUrl}/rss.xml)
`;
}

export function llmsFullTxt() {
  const posts = sortedPosts().map((p) => postMarkdown(p.category, p.slug));
  return [homeMarkdown(), projectsMarkdown(), ...posts].join("\n\n");
}
