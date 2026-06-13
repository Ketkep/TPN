import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

// Render user-authored Markdown to safe HTML. We never trust raw HTML: the
// output is run through sanitize-html with a conservative allowlist. This is
// the only place Markdown becomes HTML for public rendering.
const ALLOWED_TAGS = [
  "h2",
  "h3",
  "h4",
  "p",
  "a",
  "ul",
  "ol",
  "li",
  "blockquote",
  "strong",
  "em",
  "code",
  "pre",
  "hr",
  "br",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "img",
];

marked.setOptions({ gfm: true, breaks: false });

export function renderMarkdown(md: string): string {
  const dirty = marked.parse(md ?? "", { async: false }) as string;
  return sanitizeHtml(dirty, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      // Force safe rel on links that open externally.
      a: (tagName, attribs) => {
        const rel = attribs.target === "_blank" ? "noopener noreferrer" : attribs.rel;
        return { tagName, attribs: { ...attribs, ...(rel ? { rel } : {}) } };
      },
    },
  });
}

// Estimate reading time in minutes from Markdown source (~200 wpm).
export function estimateReadingMinutes(md: string): number {
  const words = (md ?? "").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
