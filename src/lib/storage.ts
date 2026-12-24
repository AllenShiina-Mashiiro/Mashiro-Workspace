import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import {
  clampEditorFontSize,
  clampEditorLineHeight,
  DEFAULT_SETTINGS,
  resolveLanguage,
} from "./preferences";
import type { AppSettings, Workspace } from "../types";

export const STORAGE_KEYS = {
  recentWorkspaces: "mashiro.workspace.recent.v1",
  settings: "mashiro.workspace.settings.v1",
} as const;

export const MAX_RECENT_WORKSPACES = 12;

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStored<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable or full. The Markdown module reports its own write failures.
  }
}

/**
 * Keeps a small piece of UI state in WebView localStorage. The initial value is
 * read synchronously so the app can render the correct screen without an
 * artificial startup delay.
 */
export function useStoredState<T>(key: string, load: () => T): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(load);

  useEffect(() => {
    writeStored(key, value);
  }, [key, value]);

  return [value, setValue];
}

function isWorkspace(value: unknown): value is Workspace {
  if (!value || typeof value !== "object") return false;

  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.folder === "string" &&
    typeof item.openedAt === "string" &&
    (item.rootPath === undefined || typeof item.rootPath === "string")
  );
}

export function loadRecentWorkspaces(): Workspace[] {
  const stored = readStored<unknown>(STORAGE_KEYS.recentWorkspaces, []);
  return Array.isArray(stored) ? stored.filter(isWorkspace).slice(0, MAX_RECENT_WORKSPACES) : [];
}

export function loadSettings(): AppSettings {
  const stored = readStored<unknown>(STORAGE_KEYS.settings, {});
  const record =
    stored && typeof stored === "object" ? (stored as Partial<AppSettings>) : {};

  return {
    density: record.density === "compact" ? "compact" : DEFAULT_SETTINGS.density,
    language: resolveLanguage(record.language),
    editorFontSize: clampEditorFontSize(record.editorFontSize),
    editorLineHeight: clampEditorLineHeight(record.editorLineHeight),
  };
}
