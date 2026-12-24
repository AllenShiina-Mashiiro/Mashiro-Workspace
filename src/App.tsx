import { useEffect, useMemo, useState } from "react";
import "./App.css";

type Section = "overview" | "markdown" | "vault" | "projects" | "settings";

const navigation: { id: Section; label: string; icon: string; group: string }[] = [
  { id: "overview", label: "Overview", icon: "◫", group: "WORKSPACE" },
  { id: "projects", label: "Projects", icon: "▤", group: "WORKSPACE" },
  { id: "markdown", label: "Markdown", icon: "▧", group: "TOOLS" },
  { id: "vault", label: "Vault", icon: "▣", group: "TOOLS" },
  { id: "settings", label: "Settings", icon: "⚙", group: "PREFERENCES" },
];

const recentItems = [
  { title: "Getting Started", type: "Markdown", date: "Just now", icon: "M" },
  { title: "Project architecture", type: "Markdown", date: "Yesterday", icon: "M" },
  { title: "Development notes", type: "Markdown", date: "Dec 20", icon: "M" },
];

function App() {
  const [active, setActive] = useState<Section>("overview");
  const [showSplash, setShowSplash] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 1100);
    return () => window.clearTimeout(timer);
  }, []);

  const pageTitle = navigation.find((item) => item.id === active)?.label ?? "Overview";
  const filteredRecent = useMemo(
    () => recentItems.filter((item) => item.title.toLowerCase().includes(query.toLowerCase())),
    [query],
  );

  if (showSplash) {
    return (
      <main className="splash-screen">
        <div className="splash-mark">m<span>.</span></div>
        <div className="splash-name">Mashiro<span> Workspace</span></div>
        <div className="splash-progress"><i /></div>
        <p>Preparing your workspace</p>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => setActive("overview")} aria-label="Go to overview">
          <span className="brand-mark">m<span>.</span></span>
          <span className="brand-copy"><strong>Mashiro</strong><small>WORKSPACE</small></span>
        </button>

        <button className="workspace-switcher">
          <span className="workspace-avatar">A</span>
          <span className="workspace-copy"><strong>Personal workspace</strong><small>Local environment</small></span>
          <span className="switcher-chevron">⌄</span>
        </button>

        <nav className="navigation">
          {(["WORKSPACE", "TOOLS", "PREFERENCES"] as const).map((group) => (
            <div className="nav-group" key={group}>
              <div className="nav-heading">{group}</div>
              {navigation.filter((item) => item.group === group).map((item) => (
                <button
                  key={item.id}
                  className={`nav-item ${active === item.id ? "active" : ""}`}
                  onClick={() => setActive(item.id)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span>{item.label}</span>
                  {item.id === "vault" && <span className="nav-soon">LOCAL</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="storage-card">
            <div className="storage-title"><span>Local storage</span><span className="status-dot" /></div>
            <div className="storage-subtitle">Your data stays on this device.</div>
            <div className="storage-track"><i /></div>
            <div className="storage-foot"><span>Workspace ready</span><span>Local-first</span></div>
          </div>
          <div className="profile-row">
            <div className="profile-avatar">A</div>
            <div className="profile-copy"><strong>Personal</strong><small>Local user</small></div>
            <button className="more-button" aria-label="More options">···</button>
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><b>/</b><strong>{pageTitle}</strong></div>
          <div className="topbar-actions">
            <div className="local-indicator"><span className="status-dot" /> Local environment</div>
            <button className="icon-button" aria-label="Notifications">♧</button>
            <div className="top-avatar">A</div>
          </div>
        </header>

        <div className="page-content">
          {active === "overview" && (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow">YOUR PERSONAL WORKSPACE</div>
                  <h1>Good to see you.</h1>
                  <p className="page-description">A quiet place for your notes, projects, and ideas.</p>
                </div>
                <div className="date-chip"><span className="date-dot" /> All systems ready</div>
              </section>

              <section className="quick-grid">
                <button className="quick-card" onClick={() => setActive("markdown")}>
                  <div className="quick-icon markdown-icon">M</div>
                  <div className="quick-card-copy"><strong>Markdown</strong><span>Write and organize your thoughts.</span></div>
                  <span className="card-arrow">↗</span>
                </button>
                <button className="quick-card" onClick={() => setActive("vault")}>
                  <div className="quick-icon vault-icon">▣</div>
                  <div className="quick-card-copy"><strong>Vault</strong><span>Keep sensitive information secure.</span></div>
                  <span className="card-arrow">↗</span>
                </button>
                <button className="quick-card" onClick={() => setActive("projects")}>
                  <div className="quick-icon projects-icon">▤</div>
                  <div className="quick-card-copy"><strong>Projects</strong><span>Keep your work in one place.</span></div>
                  <span className="card-arrow">↗</span>
                </button>
              </section>

              <section className="content-section">
                <div className="section-heading">
                  <div><h2>Recently opened</h2><p>Your latest workspace activity.</p></div>
                  <label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search documents" /></label>
                </div>
                <div className="recent-list">
                  {filteredRecent.map((item) => (
                    <button className="recent-item" key={item.title} onClick={() => setActive("markdown")}>
                      <span className="file-icon">{item.icon}</span>
                      <span className="recent-name"><strong>{item.title}</strong><small>{item.type}</small></span>
                      <span className="recent-date">{item.date}</span>
                      <span className="recent-arrow">↗</span>
                    </button>
                  ))}
                  {filteredRecent.length === 0 && <div className="empty-state">No documents match your search.</div>}
                </div>
              </section>

              <section className="content-section">
                <div className="section-heading"><div><h2>Workspace foundation</h2><p>The essentials are taking shape.</p></div></div>
                <div className="foundation-card">
                  <div className="foundation-symbol">✳</div>
                  <div className="foundation-copy"><strong>A workspace that belongs to you.</strong><p>Mashiro is designed around local data, independent modules, and a consistent desktop experience.</p></div>
                  <span className="foundation-tag">LOCAL-FIRST</span>
                </div>
              </section>
            </>
          )}

          {active === "markdown" && <ModulePage icon="M" title="Markdown" subtitle="A focused space for writing and organizing your documents." status="In development" description="The Markdown workspace will bring local documents, editing, preview, and search together." />}
          {active === "vault" && <ModulePage icon="▣" title="Vault" subtitle="A private place for information that matters." status="Planned" description="Vault will use encrypted local storage for credentials and sensitive records. Security foundations will be implemented before storing real secrets." />}
          {active === "projects" && <ModulePage icon="▤" title="Projects" subtitle="Organize work into focused spaces." status="Planned" description="Projects will provide a home for related documents, tools, and workspace settings." />}
          {active === "settings" && <ModulePage icon="⚙" title="Settings" subtitle="Make the workspace feel right for you." status="In development" description="Application preferences, appearance, storage, and security settings will live here." />}
          <footer className="page-footer"><span>MASHIRO WORKSPACE</span><span>Version 0.1.0 · Built for your workspace</span></footer>
        </div>
      </main>
    </div>
  );
}

function ModulePage({ icon, title, subtitle, status, description }: { icon: string; title: string; subtitle: string; status: string; description: string }) {
  return (
    <section className="module-page">
      <div className="eyebrow">WORKSPACE MODULE</div>
      <div className="module-title-row"><div className="module-icon">{icon}</div><div><h1>{title}</h1><p className="page-description">{subtitle}</p></div></div>
      <div className="module-status"><span className="status-dot" /> {status}</div>
      <div className="module-placeholder"><div className="placeholder-mark">{icon}</div><h2>{title} is taking shape.</h2><p>{description}</p><span className="placeholder-note">This module is part of the Mashiro-Workspace roadmap.</span></div>
    </section>
  );
}

export default App;
