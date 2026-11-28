import React, { useRef, useState } from "react";
import AdvancedPDFReader, {
  type AdvancedPDFReaderHandle,
  type PageChangePayload,
} from "react-advanced-pdf-reader";
import "react-advanced-pdf-reader/styles.css";

export default function ReaderPlaygroundExample() {
  const readerRef = useRef<AdvancedPDFReaderHandle>(null);
  const [status, setStatus] = useState<PageChangePayload | null>(null);

  return (
    <div style={{ maxWidth: 1080, margin: "24px auto", padding: "0 16px" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        <button type="button" onClick={() => readerRef.current?.goToPage(1)}>
          First Page
        </button>
        <button type="button" onClick={() => readerRef.current?.setTheme("sepia")}>
          Sepia Mode
        </button>
        <button type="button" onClick={() => readerRef.current?.setTheme("night")}>
          Night Mode
        </button>
        <button type="button" onClick={() => readerRef.current?.toggleFullscreen()}>
          Fullscreen
        </button>
        {status && (
          <span style={{ marginLeft: "auto", fontSize: 13, color: "#64748b" }}>
            Page {status.page} / {status.numPages} ({status.progressPercent}%)
          </span>
        )}
      </div>

      <AdvancedPDFReader
        ref={readerRef}
        fileUrl="https://example.com/sample.pdf"
        bookTitle="The Message of Allah"
        accentColor="#60310e"
        defaultTheme="day"
        defaultViewMode="book"
        storageKey="demo-book-progress"
        protectContent
        watermark="Licensed Reader"
        onPageChange={setStatus}
      />
    </div>
  );
}
