import Icon from "./Icon";
import type { IconName } from "./Icon";

interface ModulePageProps {
  icon: IconName;
  title: string;
  subtitle: string;
  status: string;
  description: string;
}

export default function ModulePage({
  icon,
  title,
  subtitle,
  status,
  description,
}: ModulePageProps) {
  return (
    <section className="page-container" aria-labelledby="module-title">
      <header className="page-header">
        <div>
          <div className="eyebrow">WORKSPACE MODULE</div>
          <div className="module-heading">
            <span className="module-heading-icon">
              <Icon name={icon} />
            </span>
            <div>
              <h1 id="module-title">{title}</h1>
              <p className="page-description">{subtitle}</p>
            </div>
          </div>
        </div>
        <span className="badge">
          <i className="status-dot status-dot--muted" />
          {status}
        </span>
      </header>

      <div className="placeholder-panel">
        <span className="placeholder-icon">
          <Icon name={icon} />
        </span>
        <h2>{title} is not available yet.</h2>
        <p>{description}</p>
        <span className="placeholder-note">
          This module is part of the Mashiro Workspace roadmap.
        </span>
      </div>
    </section>
  );
}
