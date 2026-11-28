import type { CSSProperties } from "react";

export type ReaderTheme = "day" | "sepia" | "night";
export type ReaderViewMode = "single" | "book";
export type SecurityBlockReason = "contextmenu" | "save" | "print";

export interface SearchMatch {
  /** 1-indexed page number where the match was found. */
  page: number;
  /** 0-indexed match occurrence on that page. */
  matchIndex: number;
  /** Contextual text snippet surrounding the match. */
  snippet: string;
  /** Character offset inside `snippet` where the matched text starts. */
  highlightStart: number;
  /** Length of the matched text inside `snippet`. */
  highlightLength: number;
}

export interface PageChangePayload {
  /** Active (left/primary) page number (1-indexed). */
  page: number;
  /** Total number of pages in the loaded PDF. */
  numPages: number;
  /** Reading progress percentage (0 to 100). */
  progressPercent: number;
  /** Active visual theme. */
  theme: ReaderTheme;
  /** Active page view mode. */
  viewMode: ReaderViewMode;
}

export interface ReaderClassNames {
  root?: string;
  header?: string;
  viewport?: string;
  footer?: string;
  page?: string;
}

export interface ReaderThemeVars {
  accent?: string;
  accentHover?: string;
  bg?: string;
  surface?: string;
  surfaceMuted?: string;
  border?: string;
  text?: string;
  textMuted?: string;
  radius?: string;
  shadow?: string;
  fontFamily?: string;
  monoFamily?: string;
}

export interface AdvancedPDFReaderHandle {
  /** Jump to a specific 1-indexed page number. */
  goToPage: (page: number) => void;
  /** Navigate to the next page or spread. */
  nextPage: () => void;
  /** Navigate to the previous page or spread. */
  prevPage: () => void;
  /** Update the zoom level (clamped between minZoom and maxZoom). */
  setZoom: (zoom: number) => void;
  /** Switch between "day", "sepia", and "night" themes. */
  setTheme: (theme: ReaderTheme) => void;
  /** Switch between "single" and "book" (dual-page) view modes. */
  setViewMode: (mode: ReaderViewMode) => void;
  /** Enter or exit fullscreen mode. */
  toggleFullscreen: () => void;
  /** Reset zoom, brightness, theme, and view mode to defaults. */
  resetSettings: () => void;
  /** Open and focus the in-document search bar. */
  openSearch: () => void;
  /** Close the in-document search bar. */
  closeSearch: () => void;
  /** Programmatically search for text inside the PDF. */
  search: (query: string) => void;
}

export interface AdvancedPDFReaderProps {
  /** URL, Blob URL, ArrayBuffer, or pdf.js source accepted by react-pdf `<Document file={...}>`. */
  fileUrl: string | File | Blob | { url: string; httpHeaders?: Record<string, string>; withCredentials?: boolean };
  /** Title displayed in the reader header and loading screen. */
  bookTitle?: string;
  /** Initial page to open (1-indexed). Defaults to 1. */
  initialPage?: number;
  /** Initial reading theme. Defaults to "day". */
  defaultTheme?: ReaderTheme;
  /** Initial view mode on desktop (>= 768px). Mobile always renders single-page. Defaults to "book". */
  defaultViewMode?: ReaderViewMode;
  /** Initial zoom factor (e.g. 0.75 or 1). Auto-selected by viewport if omitted. */
  defaultZoom?: number;
  /** Minimum allowed zoom factor. Defaults to 0.75. */
  minZoom?: number;
  /** Maximum allowed zoom factor. Defaults to 2.5. */
  maxZoom?: number;
  /** Container height (CSS value). Defaults to "850px" on desktop and "75vh" on mobile via CSS. */
  height?: string | number;
  /** Custom primary accent color (shorthand for `themeVars.accent`). */
  accentColor?: string;
  /** Customize design tokens (`--apr-*` CSS custom properties) per instance. */
  themeVars?: ReaderThemeVars;
  /** Enable in-document PDF text search bar and Ctrl/Cmd+F shortcut. Defaults to true. */
  enableSearch?: boolean;
  /** Enable Go-to-Page input in footer. Defaults to true. */
  enableGoToPage?: boolean;
  /** Enable reading progress bar along the footer edge. Defaults to true. */
  showReadingProgress?: boolean;
  /** Show a Download button when `fileUrl` is a string URL. Defaults to false. */
  allowDownload?: boolean;
  /** Enable right-click, Ctrl/Cmd+S, Ctrl/Cmd+P, and text-selection protection. Defaults to false. */
  protectContent?: boolean;
  /** Optional diagonal anti-piracy watermark text overlaid on rendered pages (e.g. user email). */
  watermark?: string;
  /** Optional localStorage key to remember last page, theme, zoom, and view mode automatically. */
  storageKey?: string;
  /** Optional custom pdf.js worker URL. Defaults to cdnjs matching installed pdfjs version. */
  workerSrc?: string;
  /** Custom react-pdf `<Document options={...}>` merged with optimized streaming defaults. */
  pdfOptions?: Record<string, unknown>;
  /** Optional i18n translation function for all UI labels. */
  translate?: (text: string) => string;
  /** Fired whenever page, theme, or view mode changes after document load. */
  onPageChange?: (payload: PageChangePayload) => void;
  /** Fired once the PDF document metadata finishes loading. */
  onLoadSuccess?: (info: { numPages: number }) => void;
  /** Fired if the PDF fails to load. */
  onLoadError?: (error: Error) => void;
  /** Fired when `protectContent` blocks a copy/save/print/contextmenu attempt. */
  onSecurityBlock?: (reason: SecurityBlockReason) => void;
  /** Additional className applied to the root container. */
  className?: string;
  /** Granular class names for internal reader slots. */
  classNames?: ReaderClassNames;
  /** Inline style applied to the root container. */
  style?: CSSProperties;
}
