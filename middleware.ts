import { NextResponse, type NextRequest } from "next/server";

// Serves the markdown ("agent") version of a page when:
//   - the URL ends in .md            e.g. /projects.md, /index.md
//   - the client asks for markdown   Accept: text/markdown (before text/html)
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.endsWith(".md")) {
    const page = pathname.slice(0, -3).replace(/\/+$/, "") || "/index";
    return NextResponse.rewrite(new URL(`/md${page}`, req.url));
  }

  const accept = req.headers.get("accept") || "";
  const mdIdx = accept.indexOf("text/markdown");
  const htmlIdx = accept.indexOf("text/html");
  if (mdIdx !== -1 && (htmlIdx === -1 || mdIdx < htmlIdx)) {
    const page = pathname.replace(/\/+$/, "") || "/index";
    return NextResponse.rewrite(new URL(`/md${page}`, req.url));
  }

  const res = NextResponse.next();
  res.headers.set("Vary", "Accept");
  return res;
}

export const config = {
  matcher: [
    "/((?!_next/|md/|og|feed/|api/|llms|favicon|photos/|.*\.(?:png|jpe?g|svg|ico|webp|webmanifest|xml|txt|json)$).*)",
  ],
};
