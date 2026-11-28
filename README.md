# react-advanced-pdf-reader

A **zero-UI-dependency**, responsive, customizable React PDF book reader built on top of `react-pdf`. Works seamlessly in **JavaScript** and **TypeScript** projects across **Next.js (App & Pages Router)**, **Vite**, **Create React App**, **Tailwind CSS**, **Chakra UI**, **Bootstrap**, **MUI**, or plain CSS.

## Screenshots

### Day Mode — Dual-Page Book Spread
![Day Mode Dual-Page Book Spread](https://raw.githubusercontent.com/devFoysal/react-advanced-pdf-reader/main/docs/screenshots/day-dual-page.png)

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

## Publishing to npm

1. Update `"name"` in `package.json` if needed (e.g. `"@your-npm-username/react-advanced-pdf-reader"`).
2. Log in to npm:
   ```bash
   npm login
   ```
3. Verify the package build & tests:
   ```bash
   npm run prepublishOnly
   ```
4. Publish publicly:
   ```bash
   npm publish --access public
   ```

## License

MIT
