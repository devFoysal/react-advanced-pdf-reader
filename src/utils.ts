/**
 * Normalize Bengali (০-৯) and Arabic-Indic (٠-٩) digits to ASCII 0-9.
 */
export function normalizePageDigits(value: string | number = ""): string {
  return String(value)
    .replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - 0x09e6))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
}

/**
 * Format byte count into human-readable KB / MB string.
 */
export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * Parse raw user input and resolve a clamped, spread-aligned target page number.
 * Returns null if the input has no valid positive integer.
 */
export function resolveTargetPage(
  rawValue: string | number,
  numPages: number,
  isDualPageMode: boolean
): number | null {
  if (!numPages || numPages < 1) return null;
  const digits = normalizePageDigits(rawValue).replace(/\D+/g, "");
  if (!digits) return null;
  const parsed = Number.parseInt(digits, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return null;

  const clamped = Math.max(1, Math.min(numPages, parsed));
  if (isDualPageMode && clamped > 1 && clamped % 2 === 0) {
    return clamped - 1;
  }
  return clamped;
}

/**
 * Clamp zoom factor safely between bounds.
 */
export function clampZoom(zoom: number, minZoom = 0.75, maxZoom = 2.5): number {
  const safe = Number.isFinite(zoom) ? zoom : 1;
  return Math.round(Math.max(minZoom, Math.min(maxZoom, safe)) * 100) / 100;
}

/**
 * Compute reading progress percentage (0-100) accounting for dual-page spreads.
 */
export function computeReadingProgress(
  pageNumber: number,
  numPages: number,
  isDualPageMode: boolean
): number {
  if (!numPages || numPages <= 0) return 0;
  const furthestVisible = isDualPageMode
    ? Math.min(numPages, pageNumber + 1)
    : Math.min(numPages, pageNumber);
  return Math.max(0, Math.min(100, Math.round((furthestVisible / numPages) * 100)));
}

/**
 * Compute adjacent pages to silently pre-render for 0ms instant page flips.
 */
export function getPreloadPages(
  pageNumber: number,
  numPages: number,
  isDualPageMode: boolean
): number[] {
  if (numPages <= 1) return [];
  const candidates = isDualPageMode
    ? [pageNumber + 2, pageNumber + 3, pageNumber - 2, pageNumber - 1]
    : [pageNumber + 1, pageNumber + 2, pageNumber - 1];
  const visible = new Set(isDualPageMode ? [pageNumber, pageNumber + 1] : [pageNumber]);
  return candidates.filter((p) => p >= 1 && p <= numPages && !visible.has(p));
}
