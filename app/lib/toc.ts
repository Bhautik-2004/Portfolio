export function slugify(str: string) {
  return str
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/&/g, "-and-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-");
}

export type TocHeading = { id: string; text: string; level: 2 | 3 };

// Strip inline markdown so the text (and its slug) matches what the
// rendered heading contains.
function plainText(md: string) {
  return md
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // links
    .replace(/`([^`]+)`/g, "$1") // inline code
    .replace(/(\*\*|__)(.+?)\1/g, "$2") // bold
    .replace(/(\*|_)(.+?)\1/g, "$2") // italics
    .replace(/~~(.+?)~~/g, "$1") // strikethrough
    .trim();
}

// Pull ## and ### headings out of raw MDX, ignoring fenced code blocks.
export function getHeadings(source: string): TocHeading[] {
  const headings: TocHeading[] = [];
  let inFence = false;

  for (const line of source.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;

    const text = plainText(match[2]);
    headings.push({
      id: slugify(text),
      text,
      level: match[1].length as 2 | 3,
    });
  }

  return headings;
}
