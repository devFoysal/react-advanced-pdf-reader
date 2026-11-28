# react-advanced-pdf-reader

[![npm version](https://img.shields.io/npm/v/react-advanced-pdf-reader.svg)](https://www.npmjs.com/package/react-advanced-pdf-reader)
[![npm downloads](https://img.shields.io/npm/dm/react-advanced-pdf-reader.svg)](https://www.npmjs.com/package/react-advanced-pdf-reader)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://github.com/devFoysal/react-advanced-pdf-reader/blob/main/LICENSE)
[![Zero UI Dependencies](https://img.shields.io/badge/UI%20Dependencies-Zero-0172a6)](#features)

A fast, **responsive React PDF viewer and e-book reader** for **React 18+**, **Next.js (App Router & Pages Router)**, and **Vite**. Built on `react-pdf` with **zero UI framework dependencies**, it includes dual-page book spread mode, Day / Sepia / Night dark mode themes, smooth zoom & mobile pinch-to-zoom, Go-to-Page jump navigation, reading progress auto-save, and optional PDF watermark & copy/print protection.

Works identically in **JavaScript** and **TypeScript** projects alongside **Tailwind CSS**, **Chakra UI**, **Bootstrap**, **MUI**, **Ant Design**, or plain CSS.

## Screenshots

### Day Mode — Dual-Page Book Spread
![Day Mode Dual-Page Book Spread](https://raw.githubusercontent.com/devFoysal/react-advanced-pdf-reader/main/docs/screenshots/day-dual-page.png)

### In-Document PDF Search (`Ctrl/Cmd + F`)
![In-Document PDF Search Bar](https://raw.githubusercontent.com/devFoysal/react-advanced-pdf-reader/main/docs/screenshots/search-mode.png)

### Night Mode (Dark Theme)
![Night Mode Dark Theme](https://raw.githubusercontent.com/devFoysal/react-advanced-pdf-reader/main/docs/screenshots/night-mode.png)

### Sepia Mode with Custom Brand Accent & Watermark
![Sepia Mode with Custom Accent and Watermark](https://raw.githubusercontent.com/devFoysal/react-advanced-pdf-reader/main/docs/screenshots/sepia-watermark.png)

### Mobile Responsive View (Single-Page + Settings Drawer + Go-to-Page)
<p align="center">
  <img src="https://raw.githubusercontent.com/devFoysal/react-advanced-pdf-reader/main/docs/screenshots/mobile-responsive.png" alt="Mobile Responsive View" width="340" />
</p>

## Features

- **Zero UI library lock-in**: Self-contained scoped CSS (`.apr-*`) + crisp inline SVG icons — never conflicts with Tailwind, Bootstrap, Chakra, or MUI.
- **Easy visual customization**: Override colors, radius, shadows, and fonts via `accentColor`, `themeVars`, CSS custom properties (`--apr-*`), or granular `classNames`.
- **Dual-Page Book Spread & Single-Page Modes**: Automatically adapts using `ResizeObserver` and CSS Container Queries (`@container`) so it looks great in full-width pages, modals, and sidebars.
- **Day, Sepia & Night Themes**: Includes component-specific `color-scheme` support so dark/light themes stay legible regardless of the host website's theme.
- **In-Document PDF Search (`Ctrl/Cmd + F`)**: Lazy-indexed text search across all pages with match counter, page jump, highlighted context snippets, Prev/Next match cycling, and English/Bengali/Unicode support.
- **Responsive Go-to-Page**: Always-accessible footer page jump pill with arrow submit button, dual-page spread alignment, and Bengali/Arabic/ASCII digit support.
- **Fast Chunk Streaming & Preloading**: Streams large PDFs in 64 KB chunks, displays a skeleton book loading showcase with progress bar, and pre-renders adjacent pages silently for 0 ms page turns.
- **Touch & Keyboard Controls**: Mobile swipe left/right, 2-finger pinch-to-zoom, Mac trackpad `Ctrl+Wheel` zoom, and `ArrowLeft` / `ArrowRight` / `Space` / `Home` / `End` shortcuts.
- **Optional Content Protection & Watermark**: Toggle `protectContent` (disables right-click, `Ctrl/Cmd+S`, `Ctrl/Cmd+P`, text selection) and add a diagonal `watermark` string.
- **Auto-Save Reading Progress**: Pass `storageKey` to remember page, theme, zoom, and view mode in `localStorage`.
- **Imperative Ref API & Callbacks**: Control the reader programmatically via `ref` (`goToPage`, `nextPage`, `prevPage`, `setZoom`, `setTheme`, `toggleFullscreen`, `resetSettings`).

## Installation

```bash
npm install react-advanced-pdf-reader react-pdf
```

> **Peer dependencies**: `react >= 18`, `react-dom >= 18`, `react-pdf >= 7 < 10`.

## Quick Start

### React / Vite (JavaScript or TypeScript)

```jsx
import AdvancedPDFReader from "react-advanced-pdf-reader";
import "react-advanced-pdf-reader/styles.css";

export default function BookPage() {
  return (
    <AdvancedPDFReader
      fileUrl="/books/sample.pdf"
      bookTitle="The Message of Allah"
      defaultTheme="day"
      defaultViewMode="book"
      storageKey="book-sample-progress"
      onPageChange={({ page, numPages, progressPercent }) => {
        console.log(`Reading page ${page}/${numPages} (${progressPercent}%)`);
      }}
    />
  );
}
```

### Next.js (App Router or Pages Router)

`pdf.js` requires browser APIs (`DOMMatrix`, `canvas`), so load the reader client-side with `next/dynamic`:

```jsx
import dynamic from "next/dynamic";
import "react-advanced-pdf-reader/styles.css";

const AdvancedPDFReader = dynamic(
  () => import("react-advanced-pdf-reader"),
  { ssr: false }
);

export default function ReaderPage() {
  return (
    <AdvancedPDFReader
      fileUrl="https://example.com/book.pdf"
      bookTitle="My E-Book"
      accentColor="#60310e"
      protectContent
      watermark="reader@example.com"
    />
  );
}
```

## Customizing the Design

### Option 1: Props (`accentColor` & `themeVars`)

```jsx
<AdvancedPDFReader
  fileUrl="/book.pdf"
  accentColor="#60310e"
  themeVars={{
    bg: "#faf8f5",
    surface: "#ffffff",
    border: "#e5dfd5",
    radius: "20px",
  }}
/>
```

### Option 2: CSS Custom Properties

```css
.my-reader {
  --apr-accent: #60310e;
  --apr-accent-hover: #46220a;
  --apr-bg: #faf9f7;
  --apr-surface: #ffffff;
  --apr-surface-muted: #f5f1ea;
  --apr-border: #e5dfd5;
  --apr-text: #2f1b0e;
  --apr-text-muted: #7c6f62;
  --apr-radius: 20px;
  --apr-height: 780px;
}
```

## Imperative Ref API

```tsx
import { useRef } from "react";
import AdvancedPDFReader, { type AdvancedPDFReaderHandle } from "react-advanced-pdf-reader";
import "react-advanced-pdf-reader/styles.css";

export function ControlledReader() {
  const readerRef = useRef<AdvancedPDFReaderHandle>(null);

  return (
    <>
      <button onClick={() => readerRef.current?.goToPage(25)}>Jump to Page 25</button>
      <button onClick={() => readerRef.current?.setTheme("night")}>Night Mode</button>
      <AdvancedPDFReader ref={readerRef} fileUrl="/book.pdf" />
    </>
  );
}
```

## Props Reference

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `fileUrl` | `string \| File \| Blob \| { url, httpHeaders?, withCredentials? }` | **required** | PDF source passed to `react-pdf` |
| `bookTitle` | `string` | `""` | Header title & loading screen heading |
| `initialPage` | `number` | `1` | Starting page number (1-indexed) |
| `defaultTheme` | `"day" \| "sepia" \| "night"` | `"day"` | Initial color theme |
| `defaultViewMode` | `"single" \| "book"` | `"book"` | Desktop default mode (mobile uses `"single"`) |
| `defaultZoom` | `number` | `0.75` (desktop) / `1` (mobile) | Starting zoom level |
| `minZoom` / `maxZoom` | `number` | `0.75` / `2.5` | Zoom limits |
| `height` | `string \| number` | `"850px"` (`75vh` mobile) | Reader container height |
| `accentColor` | `string` | `"#0172a6"` | Primary accent color shorthand |
| `themeVars` | `ReaderThemeVars` | `undefined` | Override `--apr-*` design tokens |
| `enableSearch` | `boolean` | `true` | Show in-document search icon/bar & `Ctrl/Cmd + F` shortcut |
| `enableGoToPage` | `boolean` | `true` | Show Go-to-Page control in footer |
| `showReadingProgress` | `boolean` | `true` | Show thin reading progress bar above footer |
| `allowDownload` | `boolean` | `false` | Show Download button in header (when `fileUrl` is a string) |
| `protectContent` | `boolean` | `false` | Block right-click, `Ctrl/Cmd+S`, `Ctrl/Cmd+P`, and text selection |
| `watermark` | `string` | `undefined` | Subtle diagonal watermark text overlaid on pages |
| `storageKey` | `string` | `undefined` | `localStorage` key to remember page/theme/zoom/view mode |
| `workerSrc` | `string` | cdnjs pdf.js worker | Custom `pdf.worker.min.js` URL |
| `translate` | `(text: string) => string` | identity | Translate all UI labels to any language |
| `onPageChange` | `(payload) => void` | `undefined` | Callback with `{ page, numPages, progressPercent, theme, viewMode }` |
| `onLoadSuccess` | `({ numPages }) => void` | `undefined` | Callback when PDF loads |
| `onLoadError` | `(error) => void` | `undefined` | Callback when PDF fails to load |
| `onSecurityBlock` | `(reason) => void` | `undefined` | Callback when `protectContent` blocks an action |
| `className` / `classNames` | `string` / `ReaderClassNames` | `undefined` | Custom classes for root, header, viewport, footer, and page slots |

## Common Use Cases & FAQ

### How do I display a PDF in Next.js App Router without SSR errors?
Because `pdf.js` uses browser APIs (`canvas`, `DOMMatrix`), import `react-advanced-pdf-reader` with `next/dynamic` and `{ ssr: false }` as shown in the [Next.js Quick Start](#nextjs-app-router-or-pages-router). Both ESM and CJS builds include the `"use client"` directive.

### How do I prevent PDF download, right-click, and printing in React?
Pass `protectContent` (and keep `allowDownload={false}`) to disable context menus, `Ctrl/Cmd+S`, `Ctrl/Cmd+P`, and text selection inside the viewer. Add `watermark="user@example.com"` to overlay a subtle diagonal anti-piracy watermark on every rendered page.

### Can I use this React PDF viewer with Tailwind CSS, Chakra UI, MUI, or Bootstrap?
Yes. Every style in `react-advanced-pdf-reader/styles.css` is strictly scoped under `.apr-*` with low-specificity `:where()` resets, so host frameworks never break button or layout styling, and you can theme it in seconds via `accentColor`, `themeVars`, or `--apr-*` CSS custom properties.

### Does it work in plain JavaScript projects without TypeScript?
Yes. The published npm package ships compiled JavaScript (`dist/index.mjs` and `dist/index.cjs`) alongside TypeScript declaration files (`dist/index.d.ts`).

## Publishing to npm

### Automatic Publishing via GitHub Actions (Recommended)

This repository includes `.github/workflows/publish.yml` with npm provenance enabled:

1. Generate an **Automation** access token on [npmjs.com](https://www.npmjs.com/) (`Profile → Access Tokens → Generate New Token → Granular Access Token` with Read & Write permission for this package).
2. Add it to your GitHub repository: **Settings → Secrets and variables → Actions → New repository secret** with name `NPM_TOKEN`.
3. Bump the version and push the tag — GitHub Actions automatically runs typecheck, build, tests, and publishes to npm:
   ```bash
   npm version patch   # or minor / major
   git push origin main --follow-tags
   ```
   You can also trigger a publish by creating a GitHub Release or manually from the **Actions → Publish to npm** tab.

### Manual Publishing

```bash
npm login
npm publish --access public
```

## License

MIT
