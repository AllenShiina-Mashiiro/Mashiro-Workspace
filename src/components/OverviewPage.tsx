import Icon from "./Icon";
import type { Section } from "../types";

interface OverviewPageProps {
  workspaceName: string;
  onNavigate: (section: Section) => void;
}

export default function OverviewPage({ workspaceName, onNavigate }: OverviewPageProps) {
  return (
    <section className="page-container" aria-labelledby="overview-title">
      <header className="page-header">
        <div>
          <div className="eyebrow">WORKSPACE</div>
          <h1 id="overview-title">{workspaceName}</h1>
          <p className="page-description">
            A focused place for documents, projects, and developer tools.
          </p>
        </div>
        <span className="badge badge--ready">
          <i className="status-dot" />
          Ready
        </span>
      </header>

      <div className="module-grid">
        <button
          type="button"
          className="module-card"
          onClick={() => onNavigate("markdown")}
        >
          <span className="module-card-icon">
            <Icon name="markdown" />
          </span>
          <span className="module-card-copy">
            <strong>Markdown</strong>
            <small>Write, preview, import, and export documents.</small>
          </span>
          <Icon name="arrowUpRight" className="module-card-arrow" />
        </button>

        <button
          type="button"
          className="module-card"
          onClick={() => onNavigate("projects")}
        >
          <span className="module-card-icon module-card-icon--projects">
            <Icon name="projects" />
          </span>
          <span className="module-card-copy">
            <strong>Projects</strong>
            <small>Organize related workspaces. Native folders are planned.</small>
          </span>
          <Icon name="arrowUpRight" className="module-card-arrow" />
        </button>

        <button
          type="button"
          className="module-card"
          onClick={() => onNavigate("vault")}
        >
          <span className="module-card-icon module-card-icon--vault">
            <Icon name="vault" />
          </span>
          <span className="module-card-copy">
            <strong>Vault</strong>
            <small>Encrypted local storage for sensitive information. Planned.</small>
          </span>
          <Icon name="arrowUpRight" className="module-card-arrow" />
        </button>
      </div>

      <div className="overview-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Getting started</h2>
              <p>Continue with a tool that is available today.</p>
            </div>
          </div>
          <div className="callout-card">
            <span className="callout-icon">
              <Icon name="markdown" />
            </span>
            <div className="callout-copy">
              <strong>Start with a Markdown document</strong>
              <p>Create a note, keep ideas in plain text, and preview the formatting.</p>
            </div>
            <button
              type="button"
              className="button button--secondary"
              onClick={() => onNavigate("markdown")}
            >
              Open Markdown
            </button>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Workspace status</h2>
              <p>What is available in this build.</p>
            </div>
          </div>
          <ul className="status-list">
            <li>
              <span className="status-dot" />
              <span>Markdown editor</span>
              <small>Available</small>
            </li>
            <li>
              <span className="status-dot status-dot--muted" />
              <span>Native project files</span>
              <small>Planned</small>
            </li>
            <li>
              <span className="status-dot status-dot--muted" />
              <span>Encrypted Vault</span>
              <small>Planned</small>
            </li>
          </ul>
        </section>
      </div>
    </section>
  );
}
