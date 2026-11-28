import test from "node:test";
import assert from "node:assert/strict";
import {
  cycleMatchIndex,
  extractTextFromItems,
  searchPageTexts,
} from "../dist/index.mjs";

test("extractTextFromItems joins and normalizes whitespace safely", () => {
  const text = extractTextFromItems([
    { str: "The   Message" },
    { str: "of" },
    {},
    { str: "Allah  " },
  ]);
  assert.equal(text, "The Message of Allah");
});

test("searchPageTexts finds case-insensitive English and Bengali Unicode matches with accurate highlights", () => {
  const pages = new Map([
    [1, "Clarity in every word. Peace begins with understanding peace."],
    [2, "সহজ বাংলায় শান্তির বাণী সবার জন্য।"],
    [3, "No hit on this page."],
  ]);

  const enMatches = searchPageTexts(pages, "PEACE");
  assert.equal(enMatches.length, 2);
  assert.equal(enMatches[0].page, 1);
  assert.equal(
    enMatches[0].snippet.slice(
      enMatches[0].highlightStart,
      enMatches[0].highlightStart + enMatches[0].highlightLength
    ).toLowerCase(),
    "peace"
  );

  const bnMatches = searchPageTexts(pages, "শান্তির");
  assert.equal(bnMatches.length, 1);
  assert.equal(bnMatches[0].page, 2);
  assert.equal(
    bnMatches[0].snippet.slice(
      bnMatches[0].highlightStart,
      bnMatches[0].highlightStart + bnMatches[0].highlightLength
    ),
    "শান্তির"
  );

  assert.deepEqual(searchPageTexts(pages, "   "), []);
});

test("cycleMatchIndex wraps cleanly forward and backward", () => {
  assert.equal(cycleMatchIndex(0, 3, 1), 1);
  assert.equal(cycleMatchIndex(2, 3, 1), 0);
  assert.equal(cycleMatchIndex(0, 3, -1), 2);
  assert.equal(cycleMatchIndex(-1, 3, 1), 0);
  assert.equal(cycleMatchIndex(-1, 3, -1), 2);
  assert.equal(cycleMatchIndex(0, 0, 1), -1);
});
