import { useEffect, useRef, useState } from "react";
import { APP_NAME, APP_VERSION } from "../app-info";
import { getFileIcon } from "../lib/code";
import { useI18n } from "../lib/i18n";
import type { TranslationKey } from "../lib/i18n";
import { errorText, isTauri, readProjectFile, setProjectRoot } from "../lib/tauri";
import type { FileDocument, FileEntry } from "../lib/tauri";
import type { AppSettings, Section, Workspace } from "../types";
import BrandMark from "./BrandMark";
import CodeViewer from "./CodeViewer";
import FileTree from "./FileTree";
import Icon from "./Icon";
import type { IconName } from "./Icon";
import MarkdownWorkspace from "./MarkdownWorkspace";
import ModulePage from "./ModulePage";
import OverviewPage from "./OverviewPage";
import TerminalPanel from "./TerminalPanel";

interface SectionConfig {
  icon: IconName;
  labelKey: TranslationKey;
  badgeKey?: TranslationKey;
}

const SECTION_INFO: Record<Section, SectionConfig> = {
  overview: { icon: "overview", labelKey: "section.overview" },
  markdown: { icon: "markdown", labelKey: "section.markdown" },
  projects: { icon: "projects", labelKey: "section.projects", badgeKey: "app.inDev" },
  vault: { icon: "vault", labelKey: "section.vault", badgeKey: "app.planned" },
};

const PRIMARY_SECTIONS: Section[] = ["overview", "markdown", "projects", "vault"];

interface FileTab {
  path: string;
  name: string;
  loading: boolean;
  error: string | null;
  document: FileDocument | null;
}

interface WorkbenchProps {
  workspace: Workspace | null;
  active: Section;
  onActiveChange: (section: Section) => void;
  onReturnToWelcome: () => void;
  onOpenSettings: () => void;
  settings: AppSettings;
}

export default function Workbench({
  workspace,
  active,
  onActiveChange,
  onReturnToWelcome,
  onOpenSettings,
  settings,
}: WorkbenchProps) {
  const { t } = useI18n();
  const [explorerOpen, setExplorerOpen] = useState(() =>
    window.matchMedia("(min-width: 1280px)").matches,
  );
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [projectState, setProjectState] = useState<"none" | "loading" | "ready" | "error">(
    "none",
  );
  const [projectError, setProjectError] = useState("");
  const [projectRevision, setProjectRevision] = useState(0);
  const [treeRevision, setTreeRevision] = useState(0);
  const [fileTabs, setFileTabs] = useState<FileTab[]>([]);
  const [activeFilePath, setActiveFilePath] = useState<string | null>(null);
  const openPathsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1280px)");
    const handleChange = (event: MediaQueryListEvent) => setExplorerOpen(event.matches);
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const rootPath = workspace?.rootPath;
    if (!rootPath || !isTauri()) {
      setProjectState("none");
      setProjectError("");
      return;
    }

    let cancelled = false;
    setProjectState("loading");
    setProjectError("");
    setProjectRoot(rootPath)
      .then(() => {
        if (!cancelled) setProjectState("ready");
      })
      .catch((caught) => {
        if (cancelled) return;
        setProjectState("error");
        setProjectError(errorText(caught));
      });

    return () => {
      cancelled = true;
    };
  }, [projectRevision, workspace?.id, workspace?.rootPath]);

  const activeFileTab = activeFilePath
    ? fileTabs.find((tab) => tab.path === activeFilePath) ?? null
    : null;
  const viewingFile = activeFileTab !== null;
  const sectionLabel = t(SECTION_INFO[active].labelKey);
  const activeLabel = activeFileTab ? activeFileTab.name : sectionLabel;
  const workspaceLabel = workspace?.name ?? t("workbench.personalWorkspace");
  const workspaceLocation =
    workspace?.rootPath ?? workspace?.folder ?? t("workbench.localOnlyWorkspace");
  const hasFileTree = projectState === "ready" && Boolean(workspace?.rootPath);
  const showExplorerHeading = Boolean(workspace?.rootPath) && projectState !== "none";

  function goToSection(section: Section) {
    setActiveFilePath(null);
    onActiveChange(section);
  }

  async function loadFile(path: string) {
    try {
      const document = await readProjectFile(path);
      setFileTabs((current) =>
        current.map((tab) =>
          tab.path === path
            ? { ...tab, loading: false, error: null, document }
            : tab,
        ),
      );
    } catch (caught) {
      setFileTabs((current) =>
        current.map((tab) =>
          tab.path === path
            ? { ...tab, loading: false, error: errorText(caught), document: null }
            : tab,
        ),
      );
    }
  }

  function handleOpenFile(entry: FileEntry) {
    setActiveFilePath(entry.relativePath);
    if (openPathsRef.current.has(entry.relativePath)) return;

    openPathsRef.current.add(entry.relativePath);
    setFileTabs((current) => [
      ...current,
      {
        path: entry.relativePath,
        name: entry.name,
        loading: true,
        error: null,
        document: null,
      },
    ]);
    void loadFile(entry.relativePath);
  }

  function closeFileTab(path: string) {
    openPathsRef.current.delete(path);
    setFileTabs((current) => current.filter((tab) => tab.path !== path));
    if (activeFilePath === path) setActiveFilePath(null);
  }

  return (
    <div className="workbench-shell">
      <header className="titlebar">
        <div className="titlebar-left">
          <button
            type="button"
            className="titlebar-icon"
            onClick={() => setExplorerOpen((open) => !open)}
            aria-pressed={explorerOpen}
            aria-label={
              explorerOpen ? t("titlebar.sidebarHide") : t("titlebar.sidebarShow")
            }
            title={explorerOpen ? t("titlebar.sidebarHide") : t("titlebar.sidebarShow")}
          >
            <Icon name="panelLeft" />
          </button>
          <button
            type="button"
            className="titlebar-brand"
            onClick={onReturnToWelcome}
            aria-label={t("titlebar.goWelcome")}
            title={t("titlebar.welcome")}
          >
            <BrandMark className="brand-mark--small" />
          </button>
          <button
            type="button"
            className="titlebar-workspace"
            onClick={() => goToSection("overview")}
            title={t("titlebar.workspaceOverview")}
          >
            <Icon name="projects" />
            <span>{workspaceLabel}</span>
          </button>
        </div>

        <div className="titlebar-center">{activeFileTab ? activeFileTab.name : APP_NAME}</div>

        <div className="titlebar-right">
          <span className="titlebar-status">
            <i className="status-dot" />
            {t("titlebar.local")}
          </span>
          <button
            type="button"
            className="titlebar-icon"
            onClick={onOpenSettings}
            aria-label={t("titlebar.settings")}
            title={t("titlebar.settings")}
          >
            <Icon name="settings" />
          </button>
          <button
            type="button"
            className="titlebar-icon"
            onClick={onReturnToWelcome}
            aria-label={t("titlebar.goWelcome")}
            title={t("titlebar.welcome")}
          >
            <Icon name="home" />
          </button>
        </div>
      </header>

      <div className="workbench">
        <nav className="activity-rail" aria-label={t("workbench.primaryNavigation")}>
          <div className="rail-group">
            {PRIMARY_SECTIONS.map((section) => (
              <button
                type="button"
                key={section}
                className={
                  "rail-button" +
                  (!viewingFile && active === section ? " is-active" : "")
                }
                onClick={() => goToSection(section)}
                aria-current={!viewingFile && active === section ? "page" : undefined}
                aria-label={t(SECTION_INFO[section].labelKey)}
                title={t(SECTION_INFO[section].labelKey)}
              >
                <Icon name={SECTION_INFO[section].icon} />
              </button>
            ))}
          </div>
          <div className="rail-spacer" />
          <div className="rail-group">
            <button
              type="button"
              className={"rail-button" + (terminalOpen ? " is-active" : "")}
              onClick={() => setTerminalOpen((open) => !open)}
              aria-pressed={terminalOpen}
              aria-label={t("terminal.title")}
              title={t("terminal.title")}
            >
              <Icon name="terminal" />
            </button>
            <button
              type="button"
              className="rail-button"
              onClick={onOpenSettings}
              aria-label={t("titlebar.settings")}
              title={t("titlebar.settings")}
            >
              <Icon name="settings" />
            </button>
            <button
              type="button"
              className="rail-button"
              onClick={onReturnToWelcome}
              aria-label={t("titlebar.welcome")}
              title={t("titlebar.welcome")}
            >
              <Icon name="home" />
            </button>
          </div>
        </nav>

        {explorerOpen && (
          <aside className="project-sidebar" aria-label={t("workbench.workspaceNavigation")}>
            <div className="project-sidebar-heading">
              <span>
                {showExplorerHeading ? t("sidebar.explorer") : t("sidebar.workspace")}
              </span>
              {hasFileTree ? (
                <button
                  type="button"
                  className="sidebar-icon-button"
                  onClick={() => setTreeRevision((value) => value + 1)}
                  aria-label={t("sidebar.refresh")}
                  title={t("sidebar.refresh")}
                >
                  <Icon name="refresh" />
                </button>
              ) : (
                <span className="sidebar-status">
                  <i className="status-dot" />
                  {t("sidebar.local")}
                </span>
              )}
            </div>

            <div className="project-root" title={workspace?.rootPath ?? workspace?.folder}>
              <Icon name="folder" className="project-root-icon" />
              <div className="project-root-copy">
                <strong>{workspaceLabel}</strong>
                <span title={workspace?.rootPath ?? workspace?.folder}>
                  {workspaceLocation}
                </span>
              </div>
            </div>

            {projectState === "loading" && (
              <div className="sidebar-message">
                <span className="spinner" aria-hidden="true" />
                {t("sidebar.projectLoading")}
              </div>
            )}

            {projectState === "error" && (
              <div className="sidebar-message sidebar-message-error">
                <Icon name="alert" />
                <span>{t("sidebar.projectError")}</span>
                {projectError && <small>{projectError}</small>}
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={() => setProjectRevision((value) => value + 1)}
                >
                  {t("app.retry")}
                </button>
              </div>
            )}

            {hasFileTree && (
              <FileTree
                key={treeRevision}
                activeFilePath={activeFilePath}
                onOpenFile={handleOpenFile}
              />
            )}

            {projectState === "none" && (
              <>
                <div className="project-sidebar-section-label">{t("sidebar.modules")}</div>
                <nav className="workspace-nav" aria-label={t("sidebar.modules")}>
                  {PRIMARY_SECTIONS.map((section) => (
                    <button
                      type="button"
                      key={section}
                      className={
                        "workspace-nav-item" +
                        (!viewingFile && active === section ? " is-active" : "")
                      }
                      onClick={() => goToSection(section)}
                      aria-current={!viewingFile && active === section ? "page" : undefined}
                    >
                      <Icon name={SECTION_INFO[section].icon} />
                      <span>{t(SECTION_INFO[section].labelKey)}</span>
                      {SECTION_INFO[section].badgeKey && (
                        <span className="nav-badge">
                          {t(SECTION_INFO[section].badgeKey)}
                        </span>
                      )}
                    </button>
                  ))}
                </nav>
                {!workspace?.rootPath && (
                  <p className="sidebar-hint">{t("sidebar.openFolderHint")}</p>
                )}
              </>
            )}

            <div className="project-sidebar-bottom">
              <span className="status-dot" />
              <span>{t("sidebar.localWorkspace")}</span>
            </div>
          </aside>
        )}

        <main className="main-panel">
          <div className="editor-tabs" role="tablist" aria-label={t("workbench.openPages")}>
            <div
              className={
                "editor-tab" +
                (!viewingFile && active === "overview" ? " is-active" : "")
              }
            >
              <button
                type="button"
                role="tab"
                aria-selected={!viewingFile && active === "overview"}
                className="editor-tab-main"
                onClick={() => goToSection("overview")}
              >
                <Icon name="overview" />
                <span>{t("tabs.overview")}</span>
              </button>
            </div>

            {active !== "overview" && (
              <div className={"editor-tab" + (!viewingFile ? " is-active" : "")}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={!viewingFile}
                  className="editor-tab-main"
                  onClick={() => goToSection(active)}
                >
                  <Icon name={SECTION_INFO[active].icon} />
                  <span>{sectionLabel}</span>
                </button>
                <button
                  type="button"
                  className="editor-tab-close"
                  onClick={() => goToSection("overview")}
                  aria-label={t("workbench.closeTab", { name: sectionLabel })}
                  title={t("workbench.closeTab", { name: sectionLabel })}
                >
                  <Icon name="close" />
                </button>
              </div>
            )}

            {fileTabs.map((tab) => (
              <div
                key={tab.path}
                className={
                  "editor-tab" + (activeFilePath === tab.path ? " is-active" : "")
                }
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeFilePath === tab.path}
                  className="editor-tab-main editor-file-tab"
                  onClick={() => setActiveFilePath(tab.path)}
                  title={tab.path}
                >
                  <Icon name={getFileIcon(tab.name)} />
                  <span>{tab.name}</span>
                </button>
                <button
                  type="button"
                  className="editor-tab-close"
                  onClick={() => closeFileTab(tab.path)}
                  aria-label={t("workbench.closeTab", { name: tab.name })}
                  title={t("workbench.closeTab", { name: tab.name })}
                >
                  <Icon name="close" />
                </button>
              </div>
            ))}
          </div>

          <div
            className="page-content"
            data-section={activeFileTab ? "code" : active}
            role="tabpanel"
            aria-label={activeLabel}
          >
            {activeFileTab ? (
              <CodeViewer
                fileName={activeFileTab.name}
                relativePath={activeFileTab.path}
                content={activeFileTab.document?.content ?? ""}
                loading={activeFileTab.loading}
                error={activeFileTab.error}
                binary={activeFileTab.document?.binary ?? false}
                tooLarge={activeFileTab.document?.tooLarge ?? false}
                size={activeFileTab.document?.size ?? 0}
                editorFontSize={settings.editorFontSize}
                editorLineHeight={settings.editorLineHeight}
              />
            ) : (
              <>
                {active === "overview" && (
                  <OverviewPage workspaceName={workspaceLabel} onNavigate={goToSection} />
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
                    title={t("section.vault")}
                    subtitle={t("vault.subtitle")}
                    status={t("vault.status")}
                    description={t("vault.description")}
                  />
                )}
                {active === "projects" && (
                  <ModulePage
                    icon="projects"
                    title={t("section.projects")}
                    subtitle={t("projects.subtitle")}
                    status={t("projects.status")}
                    description={t("projects.description")}
                  />
                )}
              </>
            )}
          </div>

          {terminalOpen && <TerminalPanel onClose={() => setTerminalOpen(false)} />}

          <footer className="status-bar">
            <div className="status-bar-group">
              <span className="status-bar-item">
                <Icon name="projects" />
                <span className="status-bar-text">{workspaceLabel}</span>
              </span>
              <span className="status-bar-divider" />
              <span className="status-bar-item">
                <span className="status-bar-text" title={activeFileTab?.path}>
                  {activeLabel}
                </span>
              </span>
            </div>
            <div className="status-bar-group">
              <span className="status-bar-item">
                <i className="status-dot" />
                {t("app.local")}
              </span>
              <span className="status-bar-item">
                {t("app.version", { version: APP_VERSION })}
              </span>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
