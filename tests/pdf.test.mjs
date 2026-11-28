import test from "node:test";
import assert from "node:assert/strict";
import {
  clampZoom,
  computeReadingProgress,
  formatBytes,
  getPreloadPages,
  normalizePageDigits,
  resolveTargetPage,
} from "../dist/index.mjs";

test("normalizePageDigits converts Bengali and Arabic digits to ASCII", () => {
  assert.equal(normalizePageDigits("১২৩"), "123");
  assert.equal(normalizePageDigits("٤٥"), "45");
  assert.equal(normalizePageDigits(" 42 "), " 42 ");
});

test("resolveTargetPage clamps values and aligns dual-page spreads", () => {
  // Single page mode
  assert.equal(resolveTargetPage("10", 50, false), 10);
  assert.equal(resolveTargetPage("৯৯৯", 50, false), 50);
  assert.equal(resolveTargetPage("0", 50, false), null);
  assert.equal(resolveTargetPage("abc", 50, false), null);

  // Dual page (book) mode aligns even pages to odd spread start
  assert.equal(resolveTargetPage("1", 50, true), 1);
  assert.equal(resolveTargetPage("2", 50, true), 1);
  assert.equal(resolveTargetPage("10", 50, true), 9);
  assert.equal(resolveTargetPage("11", 50, true), 11);
  assert.equal(resolveTargetPage("50", 50, true), 49);
});

test("clampZoom stays within configured bounds", () => {
  assert.equal(clampZoom(0.2, 0.75, 2.5), 0.75);
  assert.equal(clampZoom(5, 0.75, 2.5), 2.5);
  assert.equal(clampZoom(1.234, 0.75, 2.5), 1.23);
  assert.equal(clampZoom(Number.NaN, 0.75, 2.5), 1);
});

test("computeReadingProgress accounts for single and dual-page spreads", () => {
  assert.equal(computeReadingProgress(1, 10, false), 10);
  assert.equal(computeReadingProgress(1, 10, true), 20);
  assert.equal(computeReadingProgress(9, 10, true), 100);
  assert.equal(computeReadingProgress(1, 0, false), 0);
});

test("getPreloadPages returns only valid adjacent non-visible pages", () => {
  assert.deepEqual(getPreloadPages(1, 10, false), [2, 3]);
  assert.deepEqual(getPreloadPages(5, 10, true), [7, 8, 3, 4]);
  assert.deepEqual(getPreloadPages(1, 1, false), []);
});

test("formatBytes formats KB and MB cleanly", () => {
  assert.equal(formatBytes(0), "");
  assert.equal(formatBytes(512000), "500 KB");
  assert.equal(formatBytes(2.5 * 1024 * 1024), "2.5 MB");
});
