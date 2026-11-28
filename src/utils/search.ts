import type { SearchMatch } from "../types";

/**
 * Extract normalized searchable text from a pdf.js getTextContent() items array.
 */
export function extractTextFromItems(items: ReadonlyArray<unknown> = []): string {
  return items
    .map((item) => {
      if (item && typeof item === "object" && "str" in item) {
        const value = (item as { str?: unknown }).str;
        return typeof value === "string" ? value : "";
      }
      return "";
    })
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Search indexed page texts case-insensitively across Unicode scripts (English, Bangla, Arabic, etc.).
 */
export function searchPageTexts(
  pageTexts: ReadonlyMap<number, string>,
  rawQuery: string,
  options: { maxMatchesPerPage?: number; snippetRadius?: number } = {}
): SearchMatch[] {
  const query = rawQuery.trim().replace(/\s+/g, " ");
  if (!query) return [];

  const maxPerPage = options.maxMatchesPerPage ?? 20;
  const radius = options.snippetRadius ?? 42;
  const needle = query.toLocaleLowerCase();
  const needleLen = needle.length;
  const results: SearchMatch[] = [];

  const sortedPages = Array.from(pageTexts.keys()).sort((a, b) => a - b);

  for (const page of sortedPages) {
    const text = pageTexts.get(page);
    if (!text) continue;

    const haystack = text.toLocaleLowerCase();
    let searchFrom = 0;
    let foundOnPage = 0;

    while (searchFrom <= haystack.length - needleLen && foundOnPage < maxPerPage) {
      const idx = haystack.indexOf(needle, searchFrom);
      if (idx === -1) break;

      const sliceStart = Math.max(0, idx - radius);
      const sliceEnd = Math.min(text.length, idx + needleLen + radius);
      const prefix = sliceStart > 0 ? "…" : "";
      const suffix = sliceEnd < text.length ? "…" : "";
      const snippet = `${prefix}${text.slice(sliceStart, sliceEnd)}${suffix}`;

      results.push({
        page,
        matchIndex: foundOnPage,
        snippet,
        highlightStart: prefix.length + (idx - sliceStart),
        highlightLength: needleLen,
      });

      foundOnPage += 1;
      searchFrom = idx + Math.max(1, needleLen);
    }
  }

  return results;
}

/**
 * Wrap-around index navigation for Next/Previous search matches.
 */
export function cycleMatchIndex(
  currentIndex: number,
  total: number,
  delta: 1 | -1
): number {
  if (total <= 0) return -1;
  if (currentIndex < 0 || currentIndex >= total) {
    return delta > 0 ? 0 : total - 1;
  }
  return (currentIndex + delta + total) % total;
}
