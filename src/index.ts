export {
  AdvancedPDFReader,
  AdvancedPDFReader as default,
} from "./components/AdvancedPDFReader";
export {
  clampZoom,
  computeReadingProgress,
  formatBytes,
  getPreloadPages,
  normalizePageDigits,
  resolveTargetPage,
} from "./utils/pdf";
export {
  cycleMatchIndex,
  extractTextFromItems,
  searchPageTexts,
} from "./utils/search";
export type {
  AdvancedPDFReaderHandle,
  AdvancedPDFReaderProps,
  PageChangePayload,
  ReaderClassNames,
  ReaderTheme,
  ReaderThemeVars,
  ReaderViewMode,
  SearchMatch,
  SecurityBlockReason,
} from "./types";
