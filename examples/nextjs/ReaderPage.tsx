"use client";

import dynamic from "next/dynamic";
import "react-advanced-pdf-reader/styles.css";

const AdvancedPDFReader = dynamic(
  () => import("react-advanced-pdf-reader"),
  { ssr: false }
);

export default function ReaderPage() {
  return (
    <section style={{ maxWidth: 1120, margin: "32px auto", padding: "0 16px" }}>
      <AdvancedPDFReader
        fileUrl="https://example.com/book.pdf"
        bookTitle="My E-Book"
        defaultTheme="day"
        defaultViewMode="book"
        accentColor="#0172a6"
        storageKey="nextjs-book-reader"
      />
    </section>
  );
}
