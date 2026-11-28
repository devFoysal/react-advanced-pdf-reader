import React from "react";
import { SunIcon, ZoomInIcon, ZoomOutIcon } from "./Icons";
import type { ReaderTheme } from "../types";

const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(" ");

interface ThemeSwitcherProps {
  theme: ReaderTheme;
  onChange: (theme: ReaderTheme) => void;
  translate: (text: string) => string;
}

export function ThemeSwitcher({ theme, onChange, translate }: ThemeSwitcherProps) {
  return (
    <div className="apr-segment" role="group" aria-label={translate("Theme")}>
      <button
        type="button"
        className={cx("apr-seg-btn", theme === "day" && "is-active")}
        onClick={() => onChange("day")}
      >
        {translate("Day")}
      </button>
      <button
        type="button"
        className={cx(
          "apr-seg-btn",
          theme === "sepia" && "is-active apr-sepia-active"
        )}
        onClick={() => onChange("sepia")}
      >
        {translate("Sepia")}
      </button>
      <button
        type="button"
        className={cx("apr-seg-btn", theme === "night" && "is-active")}
        onClick={() => onChange("night")}
      >
        {translate("Night")}
      </button>
    </div>
  );
}

interface ZoomControlsProps {
  zoom: number;
  minZoom: number;
  maxZoom: number;
  onZoomChange: (delta: number) => void;
  translate: (text: string) => string;
  compact?: boolean;
}

export function ZoomControls({
  zoom,
  minZoom,
  maxZoom,
  onZoomChange,
  translate,
  compact = false,
}: ZoomControlsProps) {
  const iconSize = compact ? 14 : 15;
  return (
    <div className="apr-segment">
      <button
        type="button"
        className="apr-icon-btn"
        aria-label={translate("Zoom out")}
        title={translate("Zoom out")}
        disabled={zoom <= minZoom}
        onClick={() => onZoomChange(-0.1)}
      >
        <ZoomOutIcon size={iconSize} />
      </button>
      <span className="apr-zoom-label">{Math.round(zoom * 100)}%</span>
      <button
        type="button"
        className="apr-icon-btn"
        aria-label={translate("Zoom in")}
        title={translate("Zoom in")}
        disabled={zoom >= maxZoom}
        onClick={() => onZoomChange(0.1)}
      >
        <ZoomInIcon size={iconSize} />
      </button>
    </div>
  );
}

interface BrightnessControlProps {
  brightness: number;
  onChange: (value: number) => void;
  translate: (text: string) => string;
  fullWidth?: boolean;
}

export function BrightnessControl({
  brightness,
  onChange,
  translate,
  fullWidth = false,
}: BrightnessControlProps) {
  return (
    <label
      className={cx("apr-brightness", fullWidth && "apr-brightness-full")}
      title={translate("Brightness")}
    >
      <SunIcon size={fullWidth ? 14 : 15} />
      <input
        type="range"
        min={50}
        max={115}
        value={brightness}
        aria-label={translate("Brightness")}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
