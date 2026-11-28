import React from "react";
import { BookIcon } from "./Icons";
import { formatBytes } from "../utils/pdf";

export interface LoadingShowcaseProps {
  bookTitle: string;
  progress: number;
  loadedBytes: number;
  totalBytes: number;
  calculatedWidth: number;
  isDualPageMode: boolean;
  stageText: string;
  translate: (text: string) => string;
}

export function LoadingShowcase({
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
      className={[
        "apr-skeleton-page",
        isDualPageMode && (isRight ? "apr-skeleton-right" : "apr-skeleton-left"),
      ]
        .filter(Boolean)
        .join(" ")}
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
            className={[
              "apr-progress-fill",
              !hasDeterminate && "apr-progress-indeterminate",
            ]
              .filter(Boolean)
              .join(" ")}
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
