import { allAgentPaths, markdownForPath } from "app/lib/agent-markdown";

export const dynamicParams = false;

export function generateStaticParams() {
  return allAgentPaths().map((p) => ({
    path: p === "/" ? ["index"] : p.split("/").filter(Boolean),
  }));
}

export async function GET(
  _: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const md = markdownForPath("/" + path.join("/"));
  if (!md) return new Response("Not found\n", { status: 404 });
  return new Response(md, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}
