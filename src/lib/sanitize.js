import xss from "xss";

const { FilterXSS, friendlyAttrValue, escapeAttrValue } = xss;

const ALLOWED_TAGS_LIST = [
  "h1", "h2", "h3", "h4", "h5", "h6",
  "p", "br", "hr", "blockquote", "cite", "small", "pre", "code",
  "ul", "ol", "li", "strong", "b", "em", "i", "u", "s", "sub", "sup",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td",
  "a", "img", "figure", "figcaption", "div", "span",
];

const WHITE_LIST = Object.fromEntries(
  ALLOWED_TAGS_LIST.map((tag) => {
    if (tag === "a") return [tag, ["href", "name", "target", "rel", "class"]];
    if (tag === "img") return [tag, ["src", "alt", "title", "width", "height", "loading", "class"]];
    if (tag === "th") return [tag, ["colspan", "rowspan", "scope", "class"]];
    if (tag === "td") return [tag, ["colspan", "rowspan", "class"]];
    return [tag, ["class"]];
  })
);

function isSafeUrl(raw, allowContactSchemes = false) {
  const val = friendlyAttrValue(String(raw || "")).trim();
  if (!val) return "";
  if (val.startsWith("//")) return "";
  if (val === "#" || val.startsWith("#") || val.startsWith("/") || val.startsWith("./") || val.startsWith("../")) {
    return val;
  }
  const lower = val.replace(/[\u0000-\u0020]+/g, "").toLowerCase();
  if (lower.startsWith("http://") || lower.startsWith("https://")) return val;
  if (allowContactSchemes && (lower.startsWith("mailto:") || lower.startsWith("tel:"))) return val;
  return "";
}

const richHtmlFilter = new FilterXSS({
  whiteList: WHITE_LIST,
  css: false,
  stripIgnoreTag: true,
  stripIgnoreTagBody: ["script", "style", "noscript", "iframe", "object"],
  allowCommentTag: false,
  onTagAttr(tag, name, value, isWhiteAttr) {
    if (!isWhiteAttr) return "";
    if (name === "href" || name === "src") {
      const safe = isSafeUrl(value, name === "href");
      return safe ? `${name}="${escapeAttrValue(safe)}"` : "";
    }
    if (tag === "a" && name === "target") {
      const cleanTarget = String(value || "").trim();
      if (cleanTarget === "_blank") {
        return 'target="_blank" rel="noopener noreferrer"';
      }
      return cleanTarget ? `target="${escapeAttrValue(cleanTarget)}"` : "";
    }
    if (tag === "a" && name === "rel") {
      // Normalized when target="_blank"; preserve safe link tokens otherwise
      return "";
    }
    return undefined;
  },
  safeAttrValue(tag, name, value) {
    return escapeAttrValue(value);
  },
});

const plainTextFilter = new FilterXSS({
  whiteList: {},
  stripIgnoreTag: true,
  stripIgnoreTagBody: ["script", "style", "noscript", "iframe", "object"],
  allowCommentTag: false,
});

/**
 * Sanitize CMS rich-text HTML to prevent XSS while preserving tables, lists, headings, and links.
 */
export function sanitizeRichHtml(dirtyHtml) {
  if (!dirtyHtml || typeof dirtyHtml !== "string") return "";
  return richHtmlFilter.process(dirtyHtml);
}

/**
 * Strip HTML tags into clean plain text (for excerpts, meta descriptions, and JSON-LD).
 */
export function stripHtmlToText(html, maxLength = 0) {
  if (!html || typeof html !== "string") return "";
  const text = plainTextFilter
    .process(html)
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
  if (maxLength > 0 && text.length > maxLength) {
    return `${text.slice(0, maxLength - 3).trim()}...`;
  }
  return text;
}

/**
 * Escape HTML special characters for safe email templates.
 */
export function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Normalize a string into a URL-safe kebab-case slug.
 */
export function normalizeSlug(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Fix common UTF-8/latin1 mojibake artifacts from legacy SQL dumps.
 */
export function fixMojibake(str) {
  if (!str || typeof str !== "string") return "";
  return str
    .replace(/Ã—/g, "×")
    .replace(/â€”/g, "—")
    .replace(/â€“/g, "–")
    .replace(/â€™/g, "'")
    .replace(/â€œ/g, '"')
    .replace(/â€/g, '"')
    .replace(/Â/g, "");
}
