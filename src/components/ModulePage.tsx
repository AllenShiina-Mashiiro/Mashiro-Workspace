import Icon from "./Icon";
import type { IconName } from "./Icon";
import { useI18n } from "../lib/i18n";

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
  const { t } = useI18n();

  return (
    <section className="page-container" aria-labelledby="module-title">
      <header className="page-header">
        <div>
          <div className="eyebrow">{t("module.eyebrow")}</div>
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
        <h2>{t("module.unavailable", { title })}</h2>
        <p>{description}</p>
        <span className="placeholder-note">{t("module.note")}</span>
      </div>
    </section>
  );
}
