import { useMemo, useState } from "react";
import { APP_NAME, APP_VERSION } from "../app-info";
import { formatRelativeTime } from "../lib/format";
import { useI18n } from "../lib/i18n";
import { isTauri } from "../lib/tauri";
import type { Workspace } from "../types";
import BrandMark from "./BrandMark";
import Icon from "./Icon";

interface WelcomeScreenProps {
  recent: Workspace[];
  onOpenWorkspace: (workspace: Workspace) => void;
  onRemoveRecent: (id: string) => void;
  onOpenFolder: () => void;
  onOpenMarkdown: () => void;
  onOpenSettings: () => void;
}

function getProjectInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed[0].toUpperCase() : "M";
}

export default function WelcomeScreen({
  recent,
  onOpenWorkspace,
  onRemoveRecent,
  onOpenFolder,
  onOpenMarkdown,
  onOpenSettings,
}: WelcomeScreenProps) {
  const { t, language } = useI18n();
  const desktop = isTauri();
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const searching = normalizedQuery.length > 0;
  const filtered = useMemo(
    () =>
      recent.filter(
        (item) =>
          item.name.toLowerCase().includes(normalizedQuery) ||
          item.folder.toLowerCase().includes(normalizedQuery) ||
          (item.rootPath ?? "").toLowerCase().includes(normalizedQuery),
      ),
    [recent, normalizedQuery],
  );

  let summary = t(recent.length === 1 ? "welcome.summaryOne" : "welcome.summaryMany", {
    count: recent.length,
  });
  if (recent.length === 0) {
    summary = t("welcome.summaryEmpty");
  } else if (searching) {
    summary = t(
      filtered.length === 1 ? "welcome.summaryMatchingOne" : "welcome.summaryMatchingMany",
      { count: filtered.length },
    );
  }

  const emptyDescription = desktop
    ? t("welcome.noRecentDescription")
    : t("welcome.noRecentBrowserDescription");

  return (
    <div className="welcome-screen">
      <aside className="welcome-sidebar">
        <div className="welcome-brand">
          <BrandMark />
          <div className="welcome-brand-copy">
            <strong>{APP_NAME}</strong>
            <span>{t("app.version", { version: APP_VERSION })}</span>
          </div>
        </div>

        <nav className="welcome-nav" aria-label={t("welcome.projects")}>
          <span className="welcome-nav-item is-current" aria-current="page">
            <Icon name="projects" />
            {t("welcome.projects")}
          </span>
          <button type="button" className="welcome-nav-item" onClick={onOpenMarkdown}>
            <Icon name="markdown" />
            {t("welcome.markdown")}
          </button>
          <button type="button" className="welcome-nav-item" onClick={onOpenSettings}>
            <Icon name="settings" />
            {t("welcome.settings")}
          </button>
        </nav>

        <div className="welcome-sidebar-footer">
          <span className="status-pill">
            <i className="status-dot" />
            {t("welcome.localWorkspaceTag")}
          </span>
        </div>
      </aside>

      <main className="welcome-main">
        <header className="welcome-toolbar">
          <label className="search-field welcome-search">
            <Icon name="search" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("welcome.searchProjects")}
              aria-label={t("welcome.searchProjects")}
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <div className="welcome-actions">
            <button type="button" className="button button--secondary" onClick={onOpenMarkdown}>
              <Icon name="markdown" />
              {t("welcome.newMarkdown")}
            </button>
            <button type="button" className="button button--primary" onClick={onOpenFolder}>
              <Icon name="folderOpen" />
              {t("welcome.openFolder")}
            </button>
          </div>
        </header>

        <div className="welcome-content">
          <section className="welcome-section" aria-labelledby="welcome-projects-title">
            <header className="welcome-section-head">
              <div>
                <h1 id="welcome-projects-title">{t("welcome.projects")}</h1>
                <p>{summary}</p>
              </div>
              {recent.length > 0 && (
                <span className="welcome-count">
                  {t("welcome.recentBadge", { count: recent.length })}
                </span>
              )}
            </header>

            {filtered.length > 0 && (
              <ul className="project-list" aria-label={t("welcome.projectsList")}>
                {filtered.map((item) => (
                  <li className="project-row" key={item.id}>
                    <button
                      type="button"
                      className="project-open"
                      onClick={() => onOpenWorkspace(item)}
                    >
                      <span className="project-icon">{getProjectInitial(item.name)}</span>
                      <span className="project-copy">
                        <strong>{item.name}</strong>
                        <span title={item.rootPath ?? item.folder}>
                          {item.rootPath ??
                            `${t("welcome.localFolder")} · ${item.folder}`}
                        </span>
                      </span>
                      <span className="project-meta">
                        {formatRelativeTime(item.openedAt, language)}
                      </span>
                      <Icon name="arrowUpRight" />
                    </button>
                    <button
                      type="button"
                      className="project-remove"
                      onClick={() => onRemoveRecent(item.id)}
                      aria-label={t("welcome.removeRecent", { name: item.name })}
                      title={t("welcome.removeRecentTitle")}
                    >
                      <Icon name="close" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {recent.length > 0 && filtered.length === 0 && (
              <div className="projects-empty">
                <span className="projects-empty-icon">
                  <Icon name="search" />
                </span>
                <h2>{t("welcome.noMatchesTitle")}</h2>
                <p>{t("welcome.noMatchesDescription")}</p>
                <div className="projects-empty-actions">
                  <button
                    type="button"
                    className="button button--secondary"
                    onClick={() => setQuery("")}
                  >
                    {t("welcome.clearSearch")}
                  </button>
                </div>
              </div>
            )}

            {recent.length === 0 && (
              <div className="projects-empty">
                <span className="projects-empty-icon">
                  <Icon name="folderOpen" />
                </span>
                <h2>{t("welcome.noRecentTitle")}</h2>
                <p>{emptyDescription}</p>
                <div className="projects-empty-actions">
                  <button type="button" className="button button--primary" onClick={onOpenFolder}>
                    <Icon name="folderOpen" />
                    {t("welcome.openFolder")}
                  </button>
                  <button
                    type="button"
                    className="button button--secondary"
                    onClick={onOpenMarkdown}
                  >
                    <Icon name="markdown" />
                    {t("welcome.openMarkdown")}
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        <footer className="welcome-footer">
          <span>{t("app.localFirst")}</span>
          <span>
            {t("app.name")} · {t("app.version", { version: APP_VERSION })}
          </span>
        </footer>
      </main>
    </div>
  );
}
