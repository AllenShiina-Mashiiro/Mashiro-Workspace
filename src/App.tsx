import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import "./App.polish.css";
import MarkdownWorkspace from "./components/MarkdownWorkspace";

type Section = "overview" | "markdown" | "vault" | "projects" | "settings";
type Workspace = { id: string; name: string; folder: string; openedAt: string };
type Density = "comfortable" | "compact";

const STORAGE_KEY = "mashiro.workspace.recent.v1";
const SETTINGS_KEY = "mashiro.workspace.settings.v1";

const navigation: { id: Section; label: string; icon: string; group: string }[] = [
  { id: "overview", label: "Overview", icon: "⌂", group: "WORKSPACE" },
  { id: "projects", label: "Projects", icon: "▤", group: "WORKSPACE" },
  { id: "markdown", label: "Markdown", icon: "M", group: "TOOLS" },
  { id: "vault", label: "Vault", icon: "▣", group: "TOOLS" },
  { id: "settings", label: "Settings", icon: "⚙", group: "PREFERENCES" },
];

function readStored<T,>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [initialized, setInitialized] = useState(false);
  const [screen, setScreen] = useState<"welcome" | "workspace">("welcome");
  const [active, setActive] = useState<Section>("overview");
  const [recent, setRecent] = useState<Workspace[]>([]);
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace | null>(null);
  const [search, setSearch] = useState("");
  const [density, setDensity] = useState<Density>("comfortable");
  const folderInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    // Keep the branded startup screen visible long enough to feel intentional,
    // while local preferences are restored before entering the welcome screen.
    const startedAt = Date.now();
    setRecent(readStored<Workspace[]>(STORAGE_KEY, []));
    const settings = readStored<{ density?: Density }>(SETTINGS_KEY, {});
    if (settings.density) setDensity(settings.density);
    const remaining = Math.max(0, 900 - (Date.now() - startedAt));
    const timer = window.setTimeout(() => {
      if (active) setInitialized(true);
    }, remaining);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (initialized) localStorage.setItem(STORAGE_KEY, JSON.stringify(recent));
  }, [initialized, recent]);

  useEffect(() => {
    if (initialized) localStorage.setItem(SETTINGS_KEY, JSON.stringify({ density }));
  }, [initialized, density]);

  const filteredRecent = useMemo(
    () => recent.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()) || item.folder.toLowerCase().includes(search.toLowerCase())),
    [recent, search],
  );

  function openWorkspace(workspace: Workspace) {
    const updated = { ...workspace, openedAt: new Date().toISOString() };
    setRecent((items) => [updated, ...items.filter((item) => item.id !== workspace.id)].slice(0, 12));
    setCurrentWorkspace(updated);
    setActive("overview");
    setScreen("workspace");
  }

  function handleFolderSelect(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (!files?.length) return;
    const firstPath = files[0].webkitRelativePath || files[0].name;
    const folder = firstPath.split("/")[0] || "Selected folder";
    const workspace: Workspace = {
      id: folder.toLowerCase() + "-" + Date.now(),
      name: folder,
      folder,
      openedAt: new Date().toISOString(),
    };
    openWorkspace(workspace);
    event.target.value = "";
  }

  function returnToWelcome() {
    setScreen("welcome");
    setCurrentWorkspace(null);
  }

  const pageTitle = navigation.find((item) => item.id === active)?.label ?? "Overview";

  if (!initialized) {
    return (
      <main className="splash-screen">
        <div className="splash-brand"><span className="brand-mark">m<span>.</span></span><strong>Mashiro Workspace</strong></div>
        <div className="splash-progress"><i /></div>
        <p>Loading local preferences…</p>
      </main>
    );
  }

  if (screen === "welcome") {
    return (
      <main className="welcome-screen">
        <header className="welcome-topbar">
          <button className="brand brand-button" onClick={() => setScreen("welcome")} aria-label="Mashiro Workspace home">
            <span className="brand-mark">m<span>.</span></span>
            <span className="brand-copy"><strong>Mashiro</strong><small>WORKSPACE</small></span>
          </button>
          <div className="welcome-top-actions"><span className="welcome-version">Version 0.1.0</span><button className="subtle-button" onClick={() => { setActive("settings"); setScreen("workspace"); }}>Preferences</button></div>
        </header>

        <section className="welcome-main">
          <div className="welcome-intro">
            <div className="eyebrow">A LOCAL-FIRST DESKTOP WORKSPACE</div>
            <h1>Make room for<br /><span>what matters.</span></h1>
            <p>Your notes, projects, and tools — gathered in one calm, focused space.</p>
            <div className="welcome-actions">
              <button className="primary-action" onClick={() => folderInput.current?.click()}><span>＋</span> Open folder</button>
              <button className="secondary-action" onClick={() => { setCurrentWorkspace(null); setActive("markdown"); setScreen("workspace"); }}>Open Markdown</button>
              <input ref={(node) => { folderInput.current = node; node?.setAttribute("webkitdirectory", ""); }} className="hidden-folder-input" type="file" multiple onChange={handleFolderSelect} />
            </div>
            <div className="welcome-hint">Choose a folder to add it to your recent workspace list.</div>
          </div>

          <section className="recent-panel">
            <div className="recent-panel-heading"><div><h2>Recent workspaces</h2><p>Pick up where you left off.</p></div><span className="recent-count">{recent.length.toString().padStart(2, "0")}</span></div>
            <label className="launcher-search"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search workspaces" /></label>
            <div className="launcher-list">
              {filteredRecent.map((item) => (
                <button className="launcher-item" key={item.id} onClick={() => openWorkspace(item)}>
                  <span className="launcher-project-icon">{item.name.slice(0, 1).toUpperCase()}</span>
                  <span className="launcher-project-copy"><strong>{item.name}</strong><small>{item.folder}</small></span>
                  <span className="launcher-open">Open ↗</span>
                </button>
              ))}
              {filteredRecent.length === 0 && <div className="launcher-empty"><span className="empty-folder">▱</span><strong>{recent.length ? "No matching workspaces" : "No recent workspaces yet"}</strong><p>{recent.length ? "Try another search term." : "Open a folder to add your first workspace here."}</p></div>}
            </div>
            <div className="recent-panel-footer"><span className="status-dot" /> Recent locations are stored on this device</div>
          </section>
        </section>

        <footer className="welcome-footer"><span>MASHIRO WORKSPACE</span><span>Independent by design · Local-first by default</span></footer>
      </main>
    );
  }

  return (
    <div className={"app-shell density-" + density}>
      <header className="titlebar">
        <button className="titlebar-brand" onClick={returnToWelcome} title="Back to welcome screen"><span className="brand-mark small-mark">m<span>.</span></span></button>
        <button className="titlebar-menu" onClick={returnToWelcome}>☰</button>
        <span className="titlebar-workspace">{currentWorkspace?.name ?? "Personal workspace"} <span>⌄</span></span>
        <div className="titlebar-center">{currentWorkspace?.name ?? "Mashiro Workspace"}</div>
        <div className="titlebar-right"><span className="titlebar-status"><i /> Local</span><button className="titlebar-icon" onClick={() => setActive("settings")} title="Settings">⚙</button><button className="titlebar-icon" onClick={returnToWelcome} title="Welcome screen">⌂</button></div>
      </header>

      <div className="workbench">
        <aside className="activity-rail">
          <button className="rail-button selected" title="Project"><span>▣</span></button>
          <button className="rail-button" title="Search" onClick={() => setActive("markdown")}><span>⌕</span></button>
          <button className="rail-button" title="Settings" onClick={() => setActive("settings")}><span>⚙</span></button>
          <div className="rail-spacer" />
          <button className="rail-button" title="Back to welcome" onClick={returnToWelcome}><span>↩</span></button>
        </aside>

        <aside className="project-sidebar">
          <div className="project-sidebar-heading"><span>PROJECT</span><button title="More project actions">···</button></div>
          <button className="project-root"><span className="tree-chevron">⌄</span><span className="folder-symbol">▰</span><strong>{currentWorkspace?.name ?? "Personal workspace"}</strong></button>
          <div className="project-tree-note">Workspace overview</div>
          <button className={"tree-module " + (active === "markdown" ? "tree-active" : "")} onClick={() => setActive("markdown")}><span className="tree-file">M</span> Markdown</button>
          <button className={"tree-module " + (active === "vault" ? "tree-active" : "")} onClick={() => setActive("vault")}><span className="tree-file vault-file">▣</span> Vault <small>PLANNED</small></button>
          <div className="project-sidebar-bottom"><span className="status-dot" /> Local workspace</div>
        </aside>

        <main className="main-panel">
          <div className="editor-tabs">
            <button className={"editor-tab " + (active === "overview" ? "tab-active" : "")} onClick={() => setActive("overview")}>⌂ Overview</button>
            {active !== "overview" && <button className="editor-tab tab-active">{navigation.find((item) => item.id === active)?.icon} {pageTitle}</button>}
            <div className="tab-spacer" /><button className="tab-action" onClick={returnToWelcome} title="Open welcome screen">⌂</button>
          </div>
          <div className="page-content">
            {active === "overview" && (
              <section className="dashboard-page">
                <div className="dashboard-heading"><div><div className="eyebrow">WORKSPACE OVERVIEW</div><h1>{currentWorkspace?.name ?? "Your workspace"}</h1><p className="page-description">A focused place for your notes, projects, and ideas.</p></div><span className="workspace-state"><i /> Ready</span></div>
                <div className="dashboard-grid">
                  <button className="dashboard-card" onClick={() => setActive("markdown")}><span className="dashboard-card-icon markdown-card-icon">M</span><span><strong>Markdown</strong><small>Write, edit, and preview documents.</small></span><b>↗</b></button>
                  <button className="dashboard-card" onClick={() => setActive("vault")}><span className="dashboard-card-icon vault-card-icon">▣</span><span><strong>Vault</strong><small>Secure storage is on the roadmap.</small></span><b>↗</b></button>
                  <button className="dashboard-card" onClick={() => setActive("projects")}><span className="dashboard-card-icon projects-card-icon">▤</span><span><strong>Projects</strong><small>Organize related workspaces.</small></span><b>↗</b></button>
                </div>
                <section className="dashboard-section"><div className="section-title"><div><h2>Getting started</h2><p>Continue with the tools available today.</p></div></div><div className="getting-started-card"><div className="getting-started-mark">M</div><div><strong>Start with a Markdown document</strong><p>Create a note, keep your ideas in plain text, and preview your formatting.</p></div><button className="text-action" onClick={() => setActive("markdown")}>Open Markdown ↗</button></div></section>
                <section className="dashboard-section"><div className="section-title"><div><h2>Workspace status</h2><p>What is available in this build.</p></div></div><div className="status-list"><div><span className="status-dot" /><strong>Markdown editor</strong><small>Available</small></div><div><span className="status-dot muted-dot" /><strong>Native project files</strong><small>Planned</small></div><div><span className="status-dot muted-dot" /><strong>Encrypted Vault</strong><small>Planned</small></div></div></section>
              </section>
            )}
            {active === "markdown" && <MarkdownWorkspace />}
            {active === "vault" && <ModulePage icon="▣" title="Vault" subtitle="A private place for information that matters." status="Planned" description="Vault will use encrypted local storage. Security design, key management, and recovery behavior must be implemented before storing real secrets." />}
            {active === "projects" && <ModulePage icon="▤" title="Projects" subtitle="Organize work into focused spaces." status="In development" description="The welcome screen can remember selected folder names. Native folder access, project creation, and a real file tree are the next filesystem milestone." />}
            {active === "settings" && <SettingsPage density={density} setDensity={setDensity} />}
            <footer className="page-footer"><span>MASHIRO WORKSPACE</span><span>Version 0.1.0 · Local-first desktop workspace</span></footer>
          </div>
        </main>
      </div>
    </div>
  );
}

function ModulePage({ icon, title, subtitle, status, description }: { icon: string; title: string; subtitle: string; status: string; description: string }) {
  return <section className="module-page"><div className="eyebrow">WORKSPACE MODULE</div><div className="module-title-row"><div className="module-icon">{icon}</div><div><h1>{title}</h1><p className="page-description">{subtitle}</p></div></div><div className="module-status"><span className="status-dot" /> {status}</div><div className="module-placeholder"><div className="placeholder-mark">{icon}</div><h2>{title} is taking shape.</h2><p>{description}</p><span className="placeholder-note">This module is part of the Mashiro-Workspace roadmap.</span></div></section>;
}

function SettingsPage({ density, setDensity }: { density: Density; setDensity: (value: Density) => void }) {
  return <section className="settings-page"><div className="eyebrow">PREFERENCES</div><h1>Settings</h1><p className="page-description">Adjust the workspace to your working style.</p><div className="settings-group"><div className="settings-group-heading"><strong>Appearance</strong><span>Interface density</span></div><div className="density-options"><button className={density === "comfortable" ? "density-option chosen" : "density-option"} onClick={() => setDensity("comfortable")}><span className="density-preview comfortable-preview"><i /><i /><i /></span><strong>Comfortable</strong><small>More breathing room</small></button><button className={density === "compact" ? "density-option chosen" : "density-option"} onClick={() => setDensity("compact")}><span className="density-preview compact-preview"><i /><i /><i /><i /></span><strong>Compact</strong><small>More content on screen</small></button></div></div><div className="settings-group"><div className="settings-group-heading"><strong>Storage</strong><span>Current prototype behavior</span></div><div className="settings-info-row"><span>Markdown documents</span><strong>WebView localStorage</strong></div><div className="settings-info-row"><span>Recent workspaces</span><strong>WebView localStorage</strong></div><p className="settings-note">Native filesystem access and SQLite storage have not been connected yet.</p></div></section>;
}

export default App;
