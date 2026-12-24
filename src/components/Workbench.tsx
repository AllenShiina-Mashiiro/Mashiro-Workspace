import { useEffect, useState } from "react";
import BrandMark from "./BrandMark";
import Icon from "./Icon";
import type { IconName } from "./Icon";
import MarkdownWorkspace from "./MarkdownWorkspace";
import ModulePage from "./ModulePage";
import OverviewPage from "./OverviewPage";
import SettingsPage from "./SettingsPage";
import { SECTION_LABELS } from "../types";
import type { AppSettings, Section, Workspace } from "../types";

const SIDEBAR_SECTIONS: Section[] = ["overview", "markdown", "projects", "vault"];
const MODULE_ICONS: Record<Section, IconName> = {
  overview: "overview",
  markdown: "markdown",
  projects: "projects",
  vault: "vault",
  settings: "settings",
};
const MODULE_BADGES: Partial<Record<Section, string>> = {
  projects: "In dev",
  vault: "Planned",
};

interface WorkbenchProps {
  workspace: Workspace | null;
  active: Section;
  onActiveChange: (section: Section) => void;
  onReturnToWelcome: () => void;
  settings: AppSettings;
  onSettingsChange: (patch: Partial<AppSettings>) => void;
}

export default function Workbench({
  workspace,
  active,
  onActiveChange,
  onReturnToWelcome,
  settings,
  onSettingsChange,
}: WorkbenchProps) {
  const [explorerOpen, setExplorerOpen] = useState(() =>
    window.matchMedia("(min-width: 1280px)").matches,
  );

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1280px)");
    const handleChange = (event: MediaQueryListEvent) => setExplorerOpen(event.matches);
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  const activeLabel = SECTION_LABELS[active];
  const activeIcon = MODULE_ICONS[active];
  const workspaceLabel = workspace?.name ?? "Personal workspace";
  const workspaceLocation = workspace?.folder ?? "Local-only workspace";

  return (
    <div className="workbench-shell">
      <header className="titlebar">
        <div className="titlebar-left">
          <button
            type="button"
            className="titlebar-icon"
            onClick={() => setExplorerOpen((open) => !open)}
            aria-pressed={explorerOpen}
            aria-label={explorerOpen ? "Hide workspace sidebar" : "Show workspace sidebar"}
            title={explorerOpen ? "Hide workspace sidebar" : "Show workspace sidebar"}
          >
            <Icon name="panelLeft" />
          </button>
          <button
            type="button"
            className="titlebar-brand"
            onClick={onReturnToWelcome}
            aria-label="Go to welcome screen"
            title="Welcome screen"
          >
            <BrandMark className="brand-mark--small" />
          </button>
          <button
            type="button"
            className="titlebar-workspace"
            onClick={() => onActiveChange("overview")}
            title="Workspace overview"
          >
            <Icon name="projects" />
            <span>{workspaceLabel}</span>
          </button>
        </div>

        <div className="titlebar-center">Mashiro Workspace</div>

        <div className="titlebar-right">
          <span className="titlebar-status">
            <i className="status-dot" />
            Local
          </span>
          <button
            type="button"
            className={"titlebar-icon" + (active === "settings" ? " is-active" : "")}
            onClick={() => onActiveChange("settings")}
            aria-label="Settings"
            title="Settings"
          >
            <Icon name="settings" />
          </button>
          <button
            type="button"
            className="titlebar-icon"
            onClick={onReturnToWelcome}
            aria-label="Welcome screen"
            title="Welcome screen"
          >
            <Icon name="home" />
          </button>
        </div>
      </header>

      <div className="workbench">
        <nav className="activity-rail" aria-label="Primary navigation">
          <div className="rail-group">
            {SIDEBAR_SECTIONS.map((section) => (
              <button
                type="button"
                key={section}
                className={"rail-button" + (active === section ? " is-active" : "")}
                onClick={() => onActiveChange(section)}
                aria-current={active === section ? "page" : undefined}
                aria-label={SECTION_LABELS[section]}
                title={SECTION_LABELS[section]}
              >
                <Icon name={MODULE_ICONS[section]} />
              </button>
            ))}
          </div>
          <div className="rail-spacer" />
          <div className="rail-group">
            <button
              type="button"
              className={"rail-button" + (active === "settings" ? " is-active" : "")}
              onClick={() => onActiveChange("settings")}
              aria-current={active === "settings" ? "page" : undefined}
              aria-label="Settings"
              title="Settings"
            >
              <Icon name="settings" />
            </button>
            <button
              type="button"
              className="rail-button"
              onClick={onReturnToWelcome}
              aria-label="Welcome screen"
              title="Welcome screen"
            >
              <Icon name="home" />
            </button>
          </div>
        </nav>

        {explorerOpen && (
          <aside className="project-sidebar" aria-label="Workspace navigation">
            <div className="project-sidebar-heading">
              <span>Workspace</span>
              <span className="sidebar-status">
                <i className="status-dot" />
                Local
              </span>
            </div>

            <div className="project-root" title={workspace?.folder}>
              <Icon name="folder" className="project-root-icon" />
              <div className="project-root-copy">
                <strong>{workspaceLabel}</strong>
                <span>{workspaceLocation}</span>
              </div>
            </div>

            <div className="project-sidebar-section-label">Modules</div>
            <nav className="workspace-nav" aria-label="Modules">
              {SIDEBAR_SECTIONS.map((section) => (
                <button
                  type="button"
                  key={section}
                  className={
                    "workspace-nav-item" + (active === section ? " is-active" : "")
                  }
                  onClick={() => onActiveChange(section)}
                  aria-current={active === section ? "page" : undefined}
                >
                  <Icon name={MODULE_ICONS[section]} />
                  <span>{SECTION_LABELS[section]}</span>
                  {MODULE_BADGES[section] && (
                    <span className="nav-badge">{MODULE_BADGES[section]}</span>
                  )}
                </button>
              ))}
            </nav>

            <div className="project-sidebar-bottom">
              <span className="status-dot" />
              <span>Local workspace</span>
            </div>
          </aside>
        )}

        <main className="main-panel">
          <div className="editor-tabs" role="tablist" aria-label="Open pages">
            <div className={"editor-tab" + (active === "overview" ? " is-active" : "")}>
              <button
                type="button"
                role="tab"
                aria-selected={active === "overview"}
                className="editor-tab-main"
                onClick={() => onActiveChange("overview")}
              >
                <Icon name="overview" />
                <span>Overview</span>
              </button>
            </div>

            {active !== "overview" && (
              <div className="editor-tab is-active">
                <button
                  type="button"
                  role="tab"
                  aria-selected="true"
                  className="editor-tab-main"
                  onClick={() => onActiveChange(active)}
                >
                  <Icon name={activeIcon} />
                  <span>{activeLabel}</span>
                </button>
                <button
                  type="button"
                  className="editor-tab-close"
                  onClick={() => onActiveChange("overview")}
                  aria-label={`Close ${activeLabel}`}
                  title={`Close ${activeLabel}`}
                >
                  <Icon name="close" />
                </button>
              </div>
            )}
          </div>

          <div
            className="page-content"
            data-section={active}
            role="tabpanel"
            aria-label={activeLabel}
          >
            {active === "overview" && (
              <OverviewPage workspaceName={workspaceLabel} onNavigate={onActiveChange} />
            )}
            {active === "markdown" && (
              <MarkdownWorkspace
                editorFontSize={settings.editorFontSize}
                editorLineHeight={settings.editorLineHeight}
              />
            )}
            {active === "vault" && (
              <ModulePage
                icon="vault"
                title="Vault"
                subtitle="A private place for information that matters."
                status="Planned"
                description="Vault is planned to use encrypted local storage. Key management, recovery, and a clear security model must be implemented before real secrets are stored."
              />
            )}
            {active === "projects" && (
              <ModulePage
                icon="projects"
                title="Projects"
                subtitle="Organize work into focused spaces."
                status="In development"
                description="The welcome screen can remember selected folder names. Native folder access, project creation, and a real file tree are part of the next filesystem milestone."
              />
            )}
            {active === "settings" && (
              <SettingsPage settings={settings} onSettingsChange={onSettingsChange} />
            )}
          </div>

          <footer className="status-bar">
            <div className="status-bar-group">
              <span className="status-bar-item">
                <Icon name="projects" />
                <span className="status-bar-text">{workspaceLabel}</span>
              </span>
              <span className="status-bar-divider" />
              <span className="status-bar-item">{activeLabel}</span>
            </div>
            <div className="status-bar-group">
              <span className="status-bar-item">
                <i className="status-dot" />
                Local
              </span>
              <span className="status-bar-item">Version 0.1.0</span>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
