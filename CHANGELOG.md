# Changelog

All notable changes to `react-advanced-pdf-reader` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-11-28

### Added
- **In-Document PDF Search** (`enableSearch` prop, `Ctrl/Cmd + F` shortcut, header search toggle, expandable `<SearchBar />`, match counter, page pill, highlighted context snippet, Prev/Next match navigation, and Bengali/English Unicode support).
- **Imperative Search Methods** on `ref`: `openSearch()`, `closeSearch()`, and `search(query)`.
- **Reusable Hook & Utilities**: `usePdfSearch`, `extractTextFromItems`, `searchPageTexts`, and `cycleMatchIndex`.

### Improved
- Deduplicated desktop & mobile toolbar controls into reusable `ThemeSwitcher`, `ZoomControls`, and `BrightnessControl` components.
- Full cross-browser support for Safari, iOS (`100dvh`, CSS fallback fullscreen, non-passive pinch-to-zoom), Firefox, and Edge.

## [1.0.0] - 2026-11-28

### Added
- Zero-UI-dependency React PDF viewer and e-book reader (`AdvancedPDFReader`) with scoped `.apr-*` CSS and `--apr-*` design tokens.
- Dual-page book spread and single-page modes powered by `ResizeObserver` and CSS Container Queries.
- Day, Sepia, and Night themes with component-level `color-scheme` isolation.
- Responsive Go-to-Page navigation pill with arrow icon button and Bengali/Arabic/ASCII digit normalization.
- Streaming 64 KB chunk loading, book skeleton showcase, and silent adjacent-page preloading.
- Touch swipe, 2-finger pinch-to-zoom, trackpad `Ctrl+Wheel` zoom, brightness control, keyboard shortcuts, and fullscreen support.
- Optional `protectContent` mode, diagonal `watermark`, `allowDownload` action, `storageKey` persistence, i18n `translate` hook, and imperative `ref` handle.
- Dual ESM/CJS bundle with `"use client"` directive and TypeScript definitions (`.d.ts` / `.d.mts`).
- GitHub Actions CI and automated npm publish workflow with provenance.
