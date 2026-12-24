import Icon from "./Icon";
import { useI18n } from "../lib/i18n";
import type { Section } from "../types";

interface OverviewPageProps {
  workspaceName: string;
  onNavigate: (section: Section) => void;
}

export default function OverviewPage({ workspaceName, onNavigate }: OverviewPageProps) {
  const { t } = useI18n();

  return (
    <section className="page-container" aria-labelledby="overview-title">
      <header className="page-header">
        <div>
          <div className="eyebrow">{t("overview.eyebrow")}</div>
          <h1 id="overview-title">{workspaceName}</h1>
          <p className="page-description">{t("overview.description")}</p>
        </div>
        <span className="badge badge--ready">
          <i className="status-dot" />
          {t("app.ready")}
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
            <small>{t("overview.markdownDescription")}</small>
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
            <strong>{t("section.projects")}</strong>
            <small>{t("overview.projectsDescription")}</small>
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
            <strong>{t("section.vault")}</strong>
            <small>{t("overview.vaultDescription")}</small>
          </span>
          <Icon name="arrowUpRight" className="module-card-arrow" />
        </button>
      </div>

      <div className="overview-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>{t("overview.gettingStarted")}</h2>
              <p>{t("overview.gettingStartedDescription")}</p>
            </div>
          </div>
          <div className="callout-card">
            <span className="callout-icon">
              <Icon name="markdown" />
            </span>
            <div className="callout-copy">
              <strong>{t("overview.startMarkdownTitle")}</strong>
              <p>{t("overview.startMarkdownDescription")}</p>
            </div>
            <button
              type="button"
              className="button button--secondary"
              onClick={() => onNavigate("markdown")}
            >
              {t("overview.openMarkdown")}
            </button>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>{t("overview.workspaceStatus")}</h2>
              <p>{t("overview.workspaceStatusDescription")}</p>
            </div>
          </div>
          <ul className="status-list">
            <li>
              <span className="status-dot" />
              <span>{t("overview.statusMarkdown")}</span>
              <small>{t("app.available")}</small>
            </li>
            <li>
              <span className="status-dot" />
              <span>{t("overview.statusNativeFiles")}</span>
              <small>{t("app.available")}</small>
            </li>
            <li>
              <span className="status-dot" />
              <span>{t("overview.statusCodeViewer")}</span>
              <small>{t("app.available")}</small>
            </li>
            <li>
              <span className="status-dot" />
              <span>{t("overview.statusTerminal")}</span>
              <small>{t("app.available")}</small>
            </li>
            <li>
              <span className="status-dot status-dot--muted" />
              <span>{t("overview.statusVault")}</span>
              <small>{t("app.planned")}</small>
            </li>
          </ul>
        </section>
      </div>
    </section>
  );
}
