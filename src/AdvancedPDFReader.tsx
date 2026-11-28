import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { Document, Page, pdfjs } from "react-pdf";
import {
  ArrowRightIcon,
  BookIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  DualPageIcon,
  ExitFullscreenIcon,
  FullscreenIcon,
  ResetIcon,
  SettingsIcon,
  SinglePageIcon,
  SunIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "./icons";
import type {
  AdvancedPDFReaderHandle,
  AdvancedPDFReaderProps,
  ReaderTheme,
  ReaderViewMode,
  SecurityBlockReason,
} from "./types";
import {
  clampZoom,
  computeReadingProgress,
  formatBytes,
  getPreloadPages,
  normalizePageDigits,
  resolveTargetPage,
} from "./utils";

const DEFAULT_WORKER_URL = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(" ");

interface StoredState {
  page?: number;
  theme?: ReaderTheme;
  viewMode?: ReaderViewMode;
  zoom?: number;
}

function readStoredState(key?: string): StoredState | null {
  if (!key || typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as StoredState;
  } catch {
    return null;
  }
}

function writeStoredState(key: string | undefined, state: StoredState): void {
  if (!key || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

interface LoadingShowcaseProps {
  bookTitle: string;
  progress: number;
  loadedBytes: number;
  totalBytes: number;
  calculatedWidth: number;
  isDualPageMode: boolean;
  stageText: string;
  translate: (text: string) => string;
}

function PdfLoadingShowcase({
  bookTitle,
  progress,
  loadedBytes,
  totalBytes,
  calculatedWidth,
  isDualPageMode,
  stageText,
  translate,
}: LoadingShowcaseProps) {
  const cardWidth = Math.max(260, Math.min(calculatedWidth || 380, 420));
  const hasDeterminate = progress > 0 && progress < 100;

  const renderSkeletonPage = (isRight = false) => (
    <div
      className={cx(
        "apr-skeleton-page",
        isDualPageMode && (isRight ? "apr-skeleton-right" : "apr-skeleton-left")
      )}
      style={{ width: `${cardWidth}px` }}
      aria-hidden="true"
    >
      <div className="apr-skeleton-lines">
        <div className="apr-skeleton-row">
          <span className="apr-shimmer" style={{ width: "36%", height: "10px" }} />
          <span className="apr-shimmer" style={{ width: "14%", height: "10px" }} />
        </div>
        <span className="apr-shimmer" style={{ width: "74%", height: "18px", marginTop: "6px" }} />
        <span className="apr-shimmer" style={{ width: "48%", height: "12px" }} />
        <div className="apr-skeleton-group">
          <span className="apr-shimmer" style={{ width: "100%", height: "10px" }} />
          <span className="apr-shimmer" style={{ width: "93%", height: "10px" }} />
          <span className="apr-shimmer" style={{ width: "97%", height: "10px" }} />
          <span className="apr-shimmer" style={{ width: "84%", height: "10px" }} />
          <span className="apr-shimmer" style={{ width: "62%", height: "10px" }} />
        </div>
        <div className="apr-skeleton-group">
          <span className="apr-shimmer" style={{ width: "95%", height: "10px" }} />
          <span className="apr-shimmer" style={{ width: "89%", height: "10px" }} />
          <span className="apr-shimmer" style={{ width: "92%", height: "10px" }} />
          <span className="apr-shimmer" style={{ width: "75%", height: "10px" }} />
        </div>
      </div>
      <div className="apr-skeleton-footer">
        <span className="apr-shimmer" style={{ width: "34px", height: "8px" }} />
      </div>
    </div>
  );

  return (
    <div className="apr-loading-showcase" role="status" aria-live="polite">
      <div className="apr-skeleton-spread">
        {renderSkeletonPage(false)}
        {isDualPageMode && (
          <div className="apr-skeleton-second">{renderSkeletonPage(true)}</div>
        )}
      </div>

      <div className="apr-loading-card">
        <div className="apr-loading-icon">
          <BookIcon size={26} />
        </div>
        <div className="apr-loading-title">
          {bookTitle || translate("Opening E-Book")}
        </div>
        <div className="apr-loading-stage">{stageText}</div>
        <div className="apr-progress-track">
          <div
            className={cx(
              "apr-progress-fill",
              !hasDeterminate && "apr-progress-indeterminate"
            )}
            style={hasDeterminate ? { width: `${progress}%` } : undefined}
          />
        </div>
        {loadedBytes > 0 && (
          <div className="apr-loading-bytes">
            <span>
              {formatBytes(loadedBytes)}
              {totalBytes > 0
                ? ` / ${formatBytes(totalBytes)}`
                : ` ${translate("loaded")}`}
            </span>
            {hasDeterminate && (
              <strong className="apr-loading-pct">{progress}%</strong>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const defaultTranslate = (text: string) => text;

export const AdvancedPDFReader = forwardRef<
  AdvancedPDFReaderHandle,
  AdvancedPDFReaderProps
>(function AdvancedPDFReader(
  {
    fileUrl,
    bookTitle = "",
    initialPage = 1,
    defaultTheme = "day",
    defaultViewMode = "book",
    defaultZoom,
    minZoom = 0.75,
    maxZoom = 2.5,
    height,
    accentColor,
    themeVars,
    enableGoToPage = true,
    showReadingProgress = true,
    allowDownload = false,
    protectContent = false,
    watermark,
    storageKey,
    workerSrc,
    pdfOptions: customPdfOptions,
    translate = defaultTranslate,
    onPageChange,
    onLoadSuccess,
    onLoadError,
    onSecurityBlock,
    className,
    classNames,
    style,
  },
  ref
) {
  const inputId = useId();

  // Configure pdf.js worker once in browser
  useEffect(() => {
    if (typeof window !== "undefined") {
      pdfjs.GlobalWorkerOptions.workerSrc = workerSrc || DEFAULT_WORKER_URL;
    }
  }, [workerSrc]);

  const stored = useMemo(() => readStoredState(storageKey), [storageKey]);
  const isDesktopInitial =
    typeof window !== "undefined" ? window.innerWidth >= 768 : true;

  const resolvedDefaultZoom =
    defaultZoom !== undefined
      ? clampZoom(defaultZoom, minZoom, maxZoom)
      : isDesktopInitial
        ? 0.75
        : 1;

  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(() =>
    Math.max(1, stored?.page || initialPage || 1)
  );
  const [pageInput, setPageInput] = useState(() =>
    String(Math.max(1, stored?.page || initialPage || 1))
  );
  const [zoom, setZoomState] = useState(() =>
    clampZoom(stored?.zoom ?? resolvedDefaultZoom, minZoom, maxZoom)
  );
  const [brightness, setBrightness] = useState(100);
  const [theme, setTheme] = useState<ReaderTheme>(
    stored?.theme || defaultTheme
  );
  const [viewMode, setViewMode] = useState<ReaderViewMode>(
    stored?.viewMode || (isDesktopInitial ? defaultViewMode : "single")
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [containerWidth, setContainerWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1024
  );
  const [calculatedWidth, setCalculatedWidth] = useState(400);
  const [isPageFlipping, setIsPageFlipping] = useState(false);
  const [loadProgress, setLoadProgress] = useState({
    loaded: 0,
    total: 0,
    percent: 0,
  });
  const [isDocumentLoaded, setIsDocumentLoaded] = useState(false);
  const [isCurrentPageRendered, setIsCurrentPageRendered] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [showMobileSettings, setShowMobileSettings] = useState(false);
  const [notice, setNotice] = useState<string>("");

  const containerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const pageInputRef = useRef<HTMLInputElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const pinchStartRef = useRef<number | null>(null);
  const lastZoomRef = useRef(zoom);
  const noticeTimerRef = useRef<number | null>(null);

  const isDualPageMode = viewMode === "book" && containerWidth >= 768;

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    if (typeof window !== "undefined") {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = window.setTimeout(() => setNotice(""), 2400);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  // Reset state when fileUrl or retryCount changes
  useEffect(() => {
    setIsDocumentLoaded(false);
    setIsCurrentPageRendered(false);
    setLoadError(false);
    setNumPages(0);
    setLoadProgress({ loaded: 0, total: 0, percent: 0 });
  }, [fileUrl, retryCount]);

  // Keep Go-to-Page input synchronized
  useEffect(() => {
    setPageInput(String(pageNumber));
  }, [pageNumber]);

  // Persist user reading state if storageKey is provided
  useEffect(() => {
    if (!storageKey || !isDocumentLoaded) return;
    writeStoredState(storageKey, {
      page: pageNumber,
      theme,
      viewMode,
      zoom,
    });
  }, [storageKey, isDocumentLoaded, pageNumber, theme, viewMode, zoom]);

  // Notify consumers when page/theme/viewMode changes
  useEffect(() => {
    if (!isDocumentLoaded || !numPages) return;
    onPageChange?.({
      page: pageNumber,
      numPages,
      progressPercent: computeReadingProgress(pageNumber, numPages, isDualPageMode),
      theme,
      viewMode,
    });
  }, [
    isDocumentLoaded,
    numPages,
    pageNumber,
    isDualPageMode,
    theme,
    viewMode,
    onPageChange,
  ]);

  const pdfOptions = useMemo(
    () => ({
      disableAutoFetch: true,
      disableStream: false,
      rangeChunkSize: 65536,
      cMapUrl: `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/cmaps/`,
      cMapPacked: true,
      standardFontDataUrl: `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/standard_fonts/`,
      ...customPdfOptions,
    }),
    [customPdfOptions]
  );

  const optimalPixelRatio =
    typeof window !== "undefined"
      ? Math.min(window.devicePixelRatio || 1, 1.5)
      : 1;

  const startTransition = useCallback((cb: () => void) => {
    setIsPageFlipping(true);
    window.setTimeout(() => {
      cb();
      setIsPageFlipping(false);
    }, 110);
  }, []);

  const setZoom = useCallback(
    (next: number | ((prev: number) => number)) => {
      setZoomState((prev) => {
        const value = typeof next === "function" ? next(prev) : next;
        return clampZoom(value, minZoom, maxZoom);
      });
    },
    [minZoom, maxZoom]
  );

  const handleResetSettings = useCallback(() => {
    const isDesktop = containerWidth >= 768;
    setZoom(defaultZoom !== undefined ? defaultZoom : isDesktop ? 0.75 : 1);
    setBrightness(100);
    setTheme(defaultTheme);
    setViewMode(isDesktop ? defaultViewMode : "single");
  }, [containerWidth, defaultZoom, defaultTheme, defaultViewMode, setZoom]);

  // Responsive viewport fitting via ResizeObserver (adapts to sidebars, modals, and resizes)
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const calculate = () => {
      const width = el.clientWidth;
      if (!width) return;
      setContainerWidth(width);
      const isCompact = width < 768;
      const padding = isCompact ? 16 : 48;
      const available = Math.max(240, width - padding);

      if (viewMode === "book" && !isCompact) {
        setCalculatedWidth(Math.floor((available - 20) / 2));
      } else {
        setCalculatedWidth(Math.min(available, 680));
      }
    };

    calculate();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(calculate);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", calculate);
    return () => window.removeEventListener("resize", calculate);
  }, [viewMode]);

  // Navigation actions
  const jumpToPage = useCallback(
    (rawValue: string | number) => {
      const target = resolveTargetPage(rawValue, numPages, isDualPageMode);
      if (target === null) {
        setPageInput(String(pageNumber));
        return;
      }
      setPageInput(String(target));
      pageInputRef.current?.blur();

      if (target !== pageNumber) {
        startTransition(() => setPageNumber(target));
      }
      viewportRef.current?.scrollTo?.({ top: 0, behavior: "smooth" });
    },
    [isDualPageMode, numPages, pageNumber, startTransition]
  );

  const turnForward = useCallback(() => {
    const step = isDualPageMode ? 2 : 1;
    if (!numPages || pageNumber + step > numPages) return;
    startTransition(() => setPageNumber((prev) => prev + step));
  }, [isDualPageMode, numPages, pageNumber, startTransition]);

  const turnBackward = useCallback(() => {
    const step = isDualPageMode ? 2 : 1;
    if (pageNumber <= 1) return;
    startTransition(() => setPageNumber((prev) => Math.max(1, prev - step)));
  }, [isDualPageMode, pageNumber, startTransition]);

  const toggleFullscreen = useCallback(() => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Expose imperative handle via ref
  useImperativeHandle(
    ref,
    () => ({
      goToPage: (page: number) => jumpToPage(page),
      nextPage: turnForward,
      prevPage: turnBackward,
      setZoom: (z: number) => setZoom(z),
      setTheme,
      setViewMode,
      toggleFullscreen,
      resetSettings: handleResetSettings,
    }),
    [
      jumpToPage,
      turnForward,
      turnBackward,
      setZoom,
      toggleFullscreen,
      handleResetSettings,
    ]
  );

  // Optional content protection (contextmenu + Ctrl/Cmd+S/P)
  useEffect(() => {
    if (!protectContent) return;

    const triggerBlock = (reason: SecurityBlockReason, msg: string) => {
      onSecurityBlock?.(reason);
      showNotice(translate(msg));
    };

    const onContextMenu = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) return;
      e.preventDefault();
      triggerBlock("contextmenu", "Right-click is disabled to protect content.");
    };

    const onKeyDownSecure = (e: KeyboardEvent) => {
      if (!containerRef.current?.contains(document.activeElement) && !isFullscreen) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "s" || e.key.toLowerCase() === "p")) {
        e.preventDefault();
        const reason: SecurityBlockReason = e.key.toLowerCase() === "s" ? "save" : "print";
        triggerBlock(reason, "Saving or printing this content is not allowed.");
      }
    };

    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("keydown", onKeyDownSecure);
    return () => {
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("keydown", onKeyDownSecure);
    };
  }, [protectContent, isFullscreen, onSecurityBlock, showNotice, translate]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toUpperCase() || "";
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable ||
        target?.closest?.("input, textarea, select, [contenteditable='true']")
      ) {
        return;
      }
      if (e.key === " " || e.code === "Space") {
        e.preventDefault();
        if (e.shiftKey) turnBackward();
        else turnForward();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        turnForward();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        turnBackward();
      } else if (e.key === "Home" && numPages > 0) {
        e.preventDefault();
        jumpToPage(1);
      } else if (e.key === "End" && numPages > 0) {
        e.preventDefault();
        jumpToPage(numPages);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [turnBackward, turnForward, jumpToPage, numPages]);

  // Trackpad Ctrl+Wheel zoom
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
        setZoom((prev) => prev + e.deltaY * -0.005);
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [setZoom]);

  // Touch gestures (swipe & pinch-to-zoom)
  const getPinchDistance = (touches: React.TouchList) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      pinchStartRef.current = getPinchDistance(e.touches);
      lastZoomRef.current = zoom;
    } else if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const dist = getPinchDistance(e.touches);
      setZoom(lastZoomRef.current * (dist / pinchStartRef.current));
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (pinchStartRef.current) {
      if (e.touches.length < 2) pinchStartRef.current = null;
      return;
    }
    if (!touchStartRef.current || e.changedTouches.length === 0) return;
    const dx = touchStartRef.current.x - e.changedTouches[0].clientX;
    const dy = Math.abs(touchStartRef.current.y - e.changedTouches[0].clientY);
    if (Math.abs(dx) > 50 && dy < 100) {
      if (dx > 0) turnForward();
      else turnBackward();
    }
    touchStartRef.current = null;
  };

  const onDocumentLoadProgress = useCallback(
    ({ loaded, total }: { loaded: number; total: number }) => {
      const percent =
        total > 0 ? Math.min(99, Math.round((loaded / total) * 100)) : 0;
      setLoadProgress({ loaded: loaded || 0, total: total || 0, percent });
    },
    []
  );

  const onDocumentLoadSuccess = useCallback(
    ({ numPages: total }: { numPages: number }) => {
      setNumPages(total);
      setPageNumber((prev) => {
        const resolved = resolveTargetPage(prev, total, isDualPageMode);
        return resolved ?? 1;
      });
      setIsDocumentLoaded(true);
      setLoadError(false);
      onLoadSuccess?.({ numPages: total });
    },
    [isDualPageMode, onLoadSuccess]
  );

  const onDocumentLoadError = useCallback(
    (err: Error) => {
      setLoadError(true);
      setIsDocumentLoaded(false);
      onLoadError?.(err);
    },
    [onLoadError]
  );

  const preloadPageNumbers = useMemo(() => {
    if (!isDocumentLoaded || !isCurrentPageRendered) return [];
    return getPreloadPages(pageNumber, numPages, isDualPageMode);
  }, [isDocumentLoaded, isCurrentPageRendered, pageNumber, numPages, isDualPageMode]);

  const isInitialLoading = !loadError && (!isDocumentLoaded || !isCurrentPageRendered);
  const readingProgress = computeReadingProgress(pageNumber, numPages, isDualPageMode);

  // Merge custom CSS variables onto the root container
  const customStyle = useMemo(() => {
    const vars: Record<string, string | number | undefined> = {};
    if (height !== undefined) {
      vars["--apr-height"] = typeof height === "number" ? `${height}px` : height;
    }
    const accent = accentColor || themeVars?.accent;
    if (accent) vars["--apr-accent"] = accent;
    if (themeVars?.accentHover) vars["--apr-accent-hover"] = themeVars.accentHover;
    if (themeVars?.bg) vars["--apr-bg"] = themeVars.bg;
    if (themeVars?.surface) vars["--apr-surface"] = themeVars.surface;
    if (themeVars?.surfaceMuted) vars["--apr-surface-muted"] = themeVars.surfaceMuted;
    if (themeVars?.border) vars["--apr-border"] = themeVars.border;
    if (themeVars?.text) vars["--apr-text"] = themeVars.text;
    if (themeVars?.textMuted) vars["--apr-text-muted"] = themeVars.textMuted;
    if (themeVars?.radius) vars["--apr-radius"] = themeVars.radius;
    if (themeVars?.shadow) vars["--apr-shadow"] = themeVars.shadow;
    if (themeVars?.fontFamily) vars["--apr-font"] = themeVars.fontFamily;
    if (themeVars?.monoFamily) vars["--apr-mono"] = themeVars.monoFamily;
    return { ...vars, ...style } as React.CSSProperties;
  }, [height, accentColor, themeVars, style]);

  const sepiaFilter = theme === "sepia" ? 38 : 0;
  const downloadHref =
    allowDownload && typeof fileUrl === "string" ? fileUrl : undefined;

  return (
    <div
      ref={containerRef}
      data-theme={theme}
      data-protected={protectContent ? "true" : "false"}
      data-fullscreen={isFullscreen ? "true" : "false"}
      className={cx("apr-root", className, classNames?.root)}
      style={customStyle}
    >
      {/* Inline Notification Toast */}
      {notice && (
        <div className="apr-toast" role="alert">
          {notice}
        </div>
      )}

      {/* HEADER TOOLBAR */}
      <header className={cx("apr-header", classNames?.header)}>
        <div className="apr-brand">
          <span className="apr-title" title={bookTitle || translate("Read E-Book")}>
            {bookTitle || translate("Read E-Book")}
          </span>
        </div>

        {/* Desktop Controls */}
        <div className="apr-toolbar-desktop">
          {/* Theme Segment */}
          <div className="apr-segment" role="group" aria-label={translate("Theme")}>
            <button
              type="button"
              className={cx("apr-seg-btn", theme === "day" && "is-active")}
              onClick={() => setTheme("day")}
            >
              {translate("Day")}
            </button>
            <button
              type="button"
              className={cx("apr-seg-btn", theme === "sepia" && "is-active apr-sepia-active")}
              onClick={() => setTheme("sepia")}
            >
              {translate("Sepia")}
            </button>
            <button
              type="button"
              className={cx("apr-seg-btn", theme === "night" && "is-active")}
              onClick={() => setTheme("night")}
            >
              {translate("Night")}
            </button>
          </div>

          {/* View Mode Segment */}
          <div className="apr-segment" role="group" aria-label={translate("View Mode")}>
            <button
              type="button"
              className={cx("apr-icon-btn", viewMode === "single" && "is-active")}
              aria-label={translate("Single Page")}
              title={translate("Single Page")}
              onClick={() => setViewMode("single")}
            >
              <SinglePageIcon size={15} />
            </button>
            <button
              type="button"
              className={cx("apr-icon-btn", viewMode === "book" && "is-active")}
              aria-label={translate("Dual Page")}
              title={translate("Dual Page")}
              onClick={() => setViewMode("book")}
            >
              <DualPageIcon size={15} />
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="apr-segment">
            <button
              type="button"
              className="apr-icon-btn"
              aria-label={translate("Zoom out")}
              title={translate("Zoom out")}
              disabled={zoom <= minZoom}
              onClick={() => setZoom((prev) => prev - 0.1)}
            >
              <ZoomOutIcon size={15} />
            </button>
            <span className="apr-zoom-label">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              className="apr-icon-btn"
              aria-label={translate("Zoom in")}
              title={translate("Zoom in")}
              disabled={zoom >= maxZoom}
              onClick={() => setZoom((prev) => prev + 0.1)}
            >
              <ZoomInIcon size={15} />
            </button>
          </div>

          {/* Brightness Slider */}
          <label className="apr-brightness" title={translate("Brightness")}>
            <SunIcon size={15} />
            <input
              type="range"
              min={50}
              max={115}
              value={brightness}
              aria-label={translate("Brightness")}
              onChange={(e) => setBrightness(Number(e.target.value))}
            />
          </label>

          {/* Reset */}
          <button
            type="button"
            className="apr-icon-btn apr-ghost-btn"
            aria-label={translate("Reset Settings")}
            title={translate("Reset Settings")}
            onClick={handleResetSettings}
          >
            <ResetIcon size={15} />
          </button>
        </div>

        {/* Right Actions (Download, Mobile Settings, Fullscreen) */}
        <div className="apr-header-right">
          {downloadHref && (
            <a
              href={downloadHref}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="apr-icon-btn apr-ghost-btn"
              aria-label={translate("Download PDF")}
              title={translate("Download PDF")}
            >
              <DownloadIcon size={16} />
            </a>
          )}
          <button
            type="button"
            className={cx(
              "apr-icon-btn apr-ghost-btn apr-mobile-only",
              showMobileSettings && "is-active"
            )}
            aria-label={translate("Settings")}
            aria-expanded={showMobileSettings}
            onClick={() => setShowMobileSettings((v) => !v)}
          >
            <SettingsIcon size={17} />
          </button>
          <button
            type="button"
            className="apr-icon-btn apr-ghost-btn"
            aria-label={translate(isFullscreen ? "Exit Fullscreen" : "Fullscreen")}
            title={translate(isFullscreen ? "Exit Fullscreen" : "Fullscreen")}
            onClick={toggleFullscreen}
          >
            {isFullscreen ? (
              <ExitFullscreenIcon size={17} />
            ) : (
              <FullscreenIcon size={17} />
            )}
          </button>
        </div>
      </header>

      {/* MOBILE SETTINGS PANEL */}
      {showMobileSettings && (
        <div className="apr-mobile-drawer">
          <div className="apr-drawer-row">
            <span className="apr-drawer-label">{translate("Theme")}</span>
            <div className="apr-segment">
              <button
                type="button"
                className={cx("apr-seg-btn", theme === "day" && "is-active")}
                onClick={() => setTheme("day")}
              >
                {translate("Day")}
              </button>
              <button
                type="button"
                className={cx("apr-seg-btn", theme === "sepia" && "is-active apr-sepia-active")}
                onClick={() => setTheme("sepia")}
              >
                {translate("Sepia")}
              </button>
              <button
                type="button"
                className={cx("apr-seg-btn", theme === "night" && "is-active")}
                onClick={() => setTheme("night")}
              >
                {translate("Night")}
              </button>
            </div>
          </div>

          <div className="apr-drawer-row">
            <span className="apr-drawer-label">{translate("Zoom")}</span>
            <div className="apr-segment">
              <button
                type="button"
                className="apr-icon-btn"
                aria-label={translate("Zoom out")}
                disabled={zoom <= minZoom}
                onClick={() => setZoom((prev) => prev - 0.1)}
              >
                <ZoomOutIcon size={14} />
              </button>
              <span className="apr-zoom-label">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                className="apr-icon-btn"
                aria-label={translate("Zoom in")}
                disabled={zoom >= maxZoom}
                onClick={() => setZoom((prev) => prev + 0.1)}
              >
                <ZoomInIcon size={14} />
              </button>
            </div>
          </div>

          <div className="apr-drawer-row">
            <span className="apr-drawer-label">{translate("Brightness")}</span>
            <label className="apr-brightness apr-brightness-full">
              <SunIcon size={14} />
              <input
                type="range"
                min={50}
                max={115}
                value={brightness}
                aria-label={translate("Brightness")}
                onChange={(e) => setBrightness(Number(e.target.value))}
              />
            </label>
          </div>

          <button
            type="button"
            className="apr-reset-full"
            onClick={handleResetSettings}
          >
            <ResetIcon size={14} />
            <span>{translate("Reset Settings")}</span>
          </button>
        </div>
      )}

      {/* TOP LOADING RIBBON */}
      {!loadError && (isInitialLoading || isPageFlipping) && (
        <div className="apr-ribbon" aria-hidden="true">
          <div
            className={cx(
              "apr-ribbon-fill",
              (!isInitialLoading || loadProgress.percent <= 0) &&
                "apr-progress-indeterminate"
            )}
            style={
              isInitialLoading && loadProgress.percent > 0
                ? { width: `${loadProgress.percent}%` }
                : undefined
            }
          />
        </div>
      )}

      {/* VIEWPORT */}
      <div
        ref={viewportRef}
        className={cx("apr-viewport", classNames?.viewport)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={() => {
          if (showMobileSettings) setShowMobileSettings(false);
        }}
        style={{
          filter: `brightness(${brightness}%) sepia(${sepiaFilter}%)`,
        }}
      >
        <div
          className={cx("apr-stage", isPageFlipping && "is-flipping")}
          style={{
            transform: `scale(${isPageFlipping ? 0.99 : 1}) scale(${zoom})`,
          }}
        >
          {isInitialLoading && (
            <PdfLoadingShowcase
              bookTitle={bookTitle}
              progress={loadProgress.percent}
              loadedBytes={loadProgress.loaded}
              totalBytes={loadProgress.total}
              calculatedWidth={calculatedWidth}
              isDualPageMode={isDualPageMode}
              translate={translate}
              stageText={
                isDocumentLoaded
                  ? `${translate("Rendering page")} ${pageNumber} / ${numPages}...`
                  : loadProgress.percent > 0
                    ? translate("Streaming E-Book pages...")
                    : translate("Connecting & preparing pages for instant reading...")
              }
            />
          )}

          {loadError && (
            <div className="apr-error-card" role="alert">
              <div className="apr-error-icon">
                <BookIcon size={24} />
              </div>
              <div className="apr-error-title">
                {translate("Unable to load E-Book right now")}
              </div>
              <p className="apr-error-desc">
                {translate(
                  "The file may be large or your connection was interrupted. Please try again."
                )}
              </p>
              <button
                type="button"
                className="apr-retry-btn"
                onClick={() => setRetryCount((c) => c + 1)}
              >
                <ResetIcon size={14} />
                <span>{translate("Retry Loading")}</span>
              </button>
            </div>
          )}

          {!loadError && !!fileUrl && (
            <div
              aria-hidden={isInitialLoading || undefined}
              className={cx(
                "apr-document-wrap",
                isInitialLoading && "is-hidden-loading"
              )}
            >
              <Document
                key={`${typeof fileUrl === "string" ? fileUrl : "blob"}-${retryCount}`}
                file={fileUrl}
                options={pdfOptions}
                onLoadProgress={onDocumentLoadProgress}
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={onDocumentLoadError}
                loading={null}
              >
                <div className="apr-spread">
                  {/* Primary Page */}
                  <div
                    className={cx(
                      "apr-page-frame",
                      isDualPageMode ? "apr-page-left" : "apr-page-single",
                      classNames?.page
                    )}
                  >
                    <Page
                      pageNumber={pageNumber}
                      width={calculatedWidth}
                      devicePixelRatio={optimalPixelRatio}
                      renderAnnotationLayer={false}
                      renderTextLayer={!protectContent}
                      onRenderSuccess={() => setIsCurrentPageRendered(true)}
                      loading={
                        <div
                          className="apr-page-spinner"
                          style={{ width: `${calculatedWidth}px` }}
                        >
                          <span className="apr-spinner" />
                          <span>
                            {translate("Rendering page")} {pageNumber}...
                          </span>
                        </div>
                      }
                    />
                    {watermark && (
                      <div className="apr-watermark" aria-hidden="true">
                        <span>{watermark}</span>
                      </div>
                    )}
                  </div>

                  {/* Secondary Page (Dual-Page Book Mode) */}
                  {isDualPageMode && pageNumber < numPages && (
                    <div
                      className={cx(
                        "apr-page-frame apr-page-right",
                        classNames?.page
                      )}
                    >
                      <Page
                        pageNumber={pageNumber + 1}
                        width={calculatedWidth}
                        devicePixelRatio={optimalPixelRatio}
                        renderAnnotationLayer={false}
                        renderTextLayer={!protectContent}
                        loading={
                          <div
                            className="apr-page-spinner"
                            style={{ width: `${calculatedWidth}px` }}
                          >
                            <span className="apr-spinner" />
                            <span>
                              {translate("Rendering page")} {pageNumber + 1}...
                            </span>
                          </div>
                        }
                      />
                      {watermark && (
                        <div className="apr-watermark" aria-hidden="true">
                          <span>{watermark}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Silent background preloading of adjacent pages */}
                {preloadPageNumbers.length > 0 && (
                  <div className="apr-preload-bucket" aria-hidden="true">
                    {preloadPageNumbers.map((p) => (
                      <Page
                        key={`preload-${p}`}
                        pageNumber={p}
                        width={calculatedWidth}
                        devicePixelRatio={optimalPixelRatio}
                        renderAnnotationLayer={false}
                        renderTextLayer={false}
                        loading={null}
                      />
                    ))}
                  </div>
                )}
              </Document>
            </div>
          )}
        </div>
      </div>

      {/* READING PROGRESS LINE */}
      {showReadingProgress && numPages > 0 && (
        <div
          className="apr-reading-bar"
          role="progressbar"
          aria-label={translate("Reading progress")}
          aria-valuenow={readingProgress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="apr-reading-bar-fill"
            style={{ width: `${readingProgress}%` }}
          />
        </div>
      )}

      {/* FOOTER NAVIGATION & GO-TO-PAGE */}
      <footer className={cx("apr-footer", classNames?.footer)}>
        <div className="apr-page-counter">
          {pageNumber}
          {isDualPageMode && pageNumber < numPages ? `-${pageNumber + 1}` : ""}{" "}
          / {numPages || "..."}
        </div>

        <div className="apr-nav-controls">
          <button
            type="button"
            className="apr-nav-btn"
            aria-label={translate("Previous Page")}
            title={translate("Previous Page")}
            disabled={pageNumber <= 1}
            onClick={turnBackward}
          >
            <ChevronLeftIcon size={18} />
          </button>

          <span className="apr-kbd-hint">
            {translate("Swipe or use")} <kbd>{translate("Space")}</kbd>
          </span>

          <button
            type="button"
            className="apr-nav-btn"
            aria-label={translate("Next Page")}
            title={translate("Next Page")}
            disabled={
              pageNumber >= numPages ||
              (isDualPageMode && pageNumber + 1 >= numPages)
            }
            onClick={turnForward}
          >
            <ChevronRightIcon size={18} />
          </button>
        </div>

        {enableGoToPage && (
          <form
            className="apr-goto-form"
            onSubmit={(e) => {
              e.preventDefault();
              jumpToPage(pageInput);
            }}
          >
            <label htmlFor={inputId} className="apr-goto-label">
              {translate("Go to")}
            </label>
            <input
              id={inputId}
              ref={pageInputRef}
              type="text"
              inputMode="numeric"
              pattern="[0-9০-৯٠-٩]*"
              enterKeyHint="go"
              aria-label={translate("Go to page")}
              className="apr-goto-input"
              value={pageInput}
              disabled={!numPages}
              onChange={(e) => {
                const cleaned = normalizePageDigits(e.target.value).replace(
                  /[^\d]/g,
                  ""
                );
                setPageInput(cleaned);
              }}
              onFocus={(e) => e.target.select()}
              onBlur={() => {
                if (!pageInput.trim()) setPageInput(String(pageNumber));
              }}
            />
            <span className="apr-goto-total">/ {numPages || "..."}</span>
            <button
              type="submit"
              className="apr-goto-submit"
              aria-label={translate("Go to page")}
              title={translate("Go to page")}
              disabled={!numPages}
            >
              <ArrowRightIcon size={14} />
            </button>
          </form>
        )}
      </footer>
    </div>
  );
});

export default AdvancedPDFReader;
