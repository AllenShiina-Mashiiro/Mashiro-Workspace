import type { Language } from "../types";
import { translate } from "./i18n";

export function formatRelativeTime(value: string, language: Language): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const elapsedSeconds = Math.max(0, Math.round((Date.now() - date.getTime()) / 1000));
  if (elapsedSeconds < 60) return translate(language, "time.justNow");

  const minutes = Math.round(elapsedSeconds / 60);
  if (minutes < 60) return translate(language, "time.minutesAgo", { count: minutes });

  const hours = Math.round(minutes / 60);
  if (hours < 24) return translate(language, "time.hoursAgo", { count: hours });

  const days = Math.round(hours / 24);
  if (days < 7) return translate(language, "time.daysAgo", { count: days });

  return date.toLocaleDateString(language === "zh-CN" ? "zh-CN" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
