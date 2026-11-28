import { useCallback, useEffect, useRef, useState } from "react";
import type { SearchMatch } from "../types";
import { cycleMatchIndex, extractTextFromItems, searchPageTexts } from "../utils/search";

export interface PdfDocumentLike {
  numPages: number;
  getPage: (
    pageNumber: number
  ) => Promise<{
    getTextContent: () => Promise<{ items: ReadonlyArray<unknown> }>;
  }>;
}

interface UsePdfSearchOptions {
  pdfDocRef: React.MutableRefObject<PdfDocumentLike | null>;
  numPages: number;
  enabled: boolean;
  onJumpToPage: (page: number) => void;
}

export function usePdfSearch({
  pdfDocRef,
  numPages,
  enabled,
  onJumpToPage,
}: UsePdfSearchOptions) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<SearchMatch[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isIndexing, setIsIndexing] = useState(false);

  const cacheRef = useRef<Map<number, string>>(new Map());
  const cachedDocRef = useRef<PdfDocumentLike | null>(null);
  const indexingPromiseRef = useRef<Promise<Map<number, string>> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const resetSearch = useCallback(() => {
    cacheRef.current.clear();
    cachedDocRef.current = null;
    indexingPromiseRef.current = null;
    setQuery("");
    setMatches([]);
    setActiveIndex(-1);
    setIsIndexing(false);
  }, []);

  // Ensure all PDF pages are lazily indexed once per document
  const ensureIndexed = useCallback(async (): Promise<Map<number, string>> => {
    const doc = pdfDocRef.current;
    if (!doc || !numPages) return cacheRef.current;

    if (cachedDocRef.current === doc && cacheRef.current.size >= numPages) {
      return cacheRef.current;
    }

    if (cachedDocRef.current !== doc) {
      cacheRef.current.clear();
      cachedDocRef.current = doc;
      indexingPromiseRef.current = null;
    }

    if (indexingPromiseRef.current) {
      return indexingPromiseRef.current;
    }

    setIsIndexing(true);
    const job = (async () => {
      try {
        for (let p = 1; p <= numPages; p += 1) {
          if (cachedDocRef.current !== doc) break;
          if (cacheRef.current.has(p)) continue;
          const page = await doc.getPage(p);
          const content = await page.getTextContent();
          cacheRef.current.set(p, extractTextFromItems(content.items));
        }
      } catch {
        // Gracefully tolerate interrupted or encrypted page extraction
      } finally {
        setIsIndexing(false);
        indexingPromiseRef.current = null;
      }
      return cacheRef.current;
    })();

    indexingPromiseRef.current = job;
    return job;
  }, [pdfDocRef, numPages]);

  const executeSearch = useCallback(
    async (rawQuery: string, autoJump = true) => {
      if (!enabled) return;
      const trimmed = rawQuery.trim();
      if (!trimmed) {
        setMatches([]);
        setActiveIndex(-1);
        return;
      }
      const pageMap = await ensureIndexed();
      const found = searchPageTexts(pageMap, trimmed);
      setMatches(found);
      if (found.length > 0) {
        setActiveIndex(0);
        if (autoJump) onJumpToPage(found[0].page);
      } else {
        setActiveIndex(-1);
      }
    },
    [enabled, ensureIndexed, onJumpToPage]
  );

  // Debounced live search as user types
  useEffect(() => {
    if (!isOpen || !enabled) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setMatches([]);
      setActiveIndex(-1);
      return;
    }
    const timer = window.setTimeout(() => {
      void executeSearch(trimmed, true);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [query, isOpen, enabled, executeSearch]);

  const openSearch = useCallback(() => {
    if (!enabled) return;
    setIsOpen(true);
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  }, [enabled]);

  const closeSearch = useCallback(() => {
    setIsOpen(false);
  }, []);

  const stepMatch = useCallback(
    (delta: 1 | -1) => {
      if (!matches.length) return;
      const nextIdx = cycleMatchIndex(activeIndex, matches.length, delta);
      setActiveIndex(nextIdx);
      const target = matches[nextIdx];
      if (target) onJumpToPage(target.page);
    },
    [matches, activeIndex, onJumpToPage]
  );

  const search = useCallback(
    (term: string) => {
      if (!enabled) return;
      setIsOpen(true);
      setQuery(term);
      void executeSearch(term, true);
    },
    [enabled, executeSearch]
  );

  return {
    isOpen,
    query,
    setQuery,
    matches,
    activeIndex,
    activeMatch: activeIndex >= 0 ? matches[activeIndex] ?? null : null,
    isIndexing,
    inputRef,
    openSearch,
    closeSearch,
    resetSearch,
    nextMatch: useCallback(() => stepMatch(1), [stepMatch]),
    prevMatch: useCallback(() => stepMatch(-1), [stepMatch]),
    submitSearch: useCallback(() => {
      if (matches.length > 0) {
        stepMatch(1);
      } else {
        void executeSearch(query, true);
      }
    }, [matches.length, stepMatch, executeSearch, query]),
    search,
  };
}
