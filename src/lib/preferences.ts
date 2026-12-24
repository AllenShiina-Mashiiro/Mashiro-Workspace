import type { AppSettings, Language } from "../types";

export const EDITOR_FONT_SIZE = { min: 12, max: 24, step: 1 } as const;
export const EDITOR_LINE_HEIGHT = { min: 1.4, max: 2.2, step: 0.1 } as const;

export const DEFAULT_SETTINGS: AppSettings = {
  density: "comfortable",
  language: "en",
  editorFontSize: 14,
  editorLineHeight: 1.8,
};

export function detectBrowserLanguage(): Language {
  if (typeof navigator !== "undefined" && navigator.language.toLowerCase().startsWith("zh")) {
    return "zh-CN";
  }

  return "en";
}

export function resolveLanguage(value: unknown): Language {
  if (value === "zh-CN" || value === "en") return value;
  return detectBrowserLanguage();
}

export function clampEditorFontSize(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return DEFAULT_SETTINGS.editorFontSize;
  }

  return Math.min(EDITOR_FONT_SIZE.max, Math.max(EDITOR_FONT_SIZE.min, Math.round(value)));
}

export function clampEditorLineHeight(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return DEFAULT_SETTINGS.editorLineHeight;
  }

  const rounded = Math.round(value * 10) / 10;
  return Math.min(EDITOR_LINE_HEIGHT.max, Math.max(EDITOR_LINE_HEIGHT.min, rounded));
}
