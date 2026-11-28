import React from "react";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  CloseIcon,
  SearchIcon,
} from "./Icons";
import type { SearchMatch } from "../types";

export interface SearchBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSubmit: () => void;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  matches: SearchMatch[];
  activeIndex: number;
  activeMatch: SearchMatch | null;
  isIndexing: boolean;
  disabled?: boolean;
  inputRef: React.RefObject<HTMLInputElement>;
  translate: (text: string) => string;
}

export function SearchBar({
  query,
  onQueryChange,
  onSubmit,
  onPrev,
  onNext,
  onClose,
  matches,
  activeIndex,
  activeMatch,
  isIndexing,
  disabled = false,
  inputRef,
  translate,
}: SearchBarProps) {
  const hasQuery = query.trim().length > 0;
  const total = matches.length;

  const renderHighlightedSnippet = (match: SearchMatch) => {
    const before = match.snippet.slice(0, match.highlightStart);
    const hit = match.snippet.slice(
      match.highlightStart,
      match.highlightStart + match.highlightLength
    );
    const after = match.snippet.slice(
      match.highlightStart + match.highlightLength
    );
    return (
      <>
        {before}
        <mark className="apr-search-mark">{hit}</mark>
        {after}
      </>
    );
  };

  return (
    <search className="apr-search-bar" aria-label={translate("Search in document")}>
      <form
        className="apr-search-row"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <div className="apr-search-input-wrap">
          <span className="apr-search-leading" aria-hidden="true">
            <SearchIcon size={15} />
          </span>
          <input
            ref={inputRef}
            type="search"
            className="apr-search-input"
            value={query}
            disabled={disabled}
            placeholder={translate("Search inside book...")}
            aria-label={translate("Search inside book")}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="search"
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                onClose();
              } else if (e.key === "Enter" && e.shiftKey) {
                e.preventDefault();
                onPrev();
              }
            }}
          />
          {hasQuery && (
            <button
              type="button"
              className="apr-search-clear"
              aria-label={translate("Clear search")}
              onClick={() => {
                onQueryChange("");
                inputRef.current?.focus();
              }}
            >
              <CloseIcon size={13} />
            </button>
          )}
        </div>

        <div className="apr-search-actions">
          <span className="apr-search-status" role="status" aria-live="polite">
            {isIndexing
              ? translate("Searching…")
              : !hasQuery
                ? ""
                : total > 0
                  ? `${activeIndex + 1} / ${total}`
                  : translate("No matches")}
          </span>

          {activeMatch && !isIndexing && (
            <span className="apr-search-page-pill">
              {translate("Page")} {activeMatch.page}
            </span>
          )}

          <div className="apr-segment">
            <button
              type="button"
              className="apr-icon-btn"
              aria-label={translate("Previous match")}
              title={translate("Previous match")}
              disabled={total === 0}
              onClick={onPrev}
            >
              <ChevronUpIcon size={15} />
            </button>
            <button
              type="button"
              className="apr-icon-btn"
              aria-label={translate("Next match")}
              title={translate("Next match")}
              disabled={total === 0}
              onClick={onNext}
            >
              <ChevronDownIcon size={15} />
            </button>
          </div>

          <button
            type="button"
            className="apr-icon-btn apr-ghost-btn apr-search-close"
            aria-label={translate("Close search")}
            title={translate("Close search")}
            onClick={onClose}
          >
            <CloseIcon size={15} />
          </button>
        </div>
      </form>

      {activeMatch && !isIndexing && (
        <div className="apr-search-snippet">
          {renderHighlightedSnippet(activeMatch)}
        </div>
      )}
    </search>
  );
}
