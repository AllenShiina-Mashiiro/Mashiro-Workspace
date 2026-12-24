import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { APP_NAME, APP_VERSION } from "../app-info";
import { useI18n } from "../lib/i18n";
import type { TranslationKey } from "../lib/i18n";
import {
  EDITOR_FONT_SIZE,
  EDITOR_LINE_HEIGHT,
  clampEditorFontSize,
  clampEditorLineHeight,
} from "../lib/preferences";
import type { AppSettings, Density, Language } from "../types";
import BrandMark from "./BrandMark";
import Icon from "./Icon";
import type { IconName } from "./Icon";

type CategoryId = "general" | "appearance" | "editor" | "terminal" | "storage" | "about";

interface CategoryDefinition {
  id: CategoryId;
  icon: IconName;
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
  keywordsKey: TranslationKey;
}

const CATEGORIES: CategoryDefinition[] = [
  {
    id: "general",
    icon: "settings",
    titleKey: "settings.category.general",
    descriptionKey: "settings.general.description",
    keywordsKey: "settings.category.general.keywords",
  },
  {
    id: "appearance",
    icon: "appearance",
    titleKey: "settings.category.appearance",
    descriptionKey: "settings.appearance.description",
    keywordsKey: "settings.category.appearance.keywords",
  },
  {
    id: "editor",
    icon: "markdown",
    titleKey: "settings.category.editor",
    descriptionKey: "settings.editor.description",
    keywordsKey: "settings.category.editor.keywords",
  },
  {
    id: "terminal",
    icon: "terminal",
    titleKey: "settings.category.terminal",
    descriptionKey: "settings.terminal.description",
    keywordsKey: "settings.category.terminal.keywords",
  },
  {
    id: "storage",
    icon: "folder",
    titleKey: "settings.category.storage",
    descriptionKey: "settings.storage.description",
    keywordsKey: "settings.category.storage.keywords",
  },
  {
    id: "about",
    icon: "info",
    titleKey: "settings.category.about",
    descriptionKey: "settings.about.description",
    keywordsKey: "settings.category.about.keywords",
  },
];

const DENSITY_OPTIONS: Array<{
  value: Density;
  labelKey: TranslationKey;
  descriptionKey: TranslationKey;
  bars: number;
}> = [
  {
    value: "comfortable",
    labelKey: "settings.density.comfortable",
    descriptionKey: "settings.density.comfortableDescription",
    bars: 3,
  },
  {
    value: "compact",
    labelKey: "settings.density.compact",
    descriptionKey: "settings.density.compactDescription",
    bars: 4,
  },
];

const LANGUAGE_OPTIONS: Array<{ value: Language; labelKey: TranslationKey }> = [
  { value: "zh-CN", labelKey: "settings.languageZh" },
  { value: "en", labelKey: "settings.languageEn" },
];

interface SettingsDialogProps {
  settings: AppSettings;
  onApply: (settings: AppSettings) => void;
  onClose: () => void;
}

function SettingRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="settings-row">
      <div className="settings-row-copy">
        <strong>{label}</strong>
        {description && <p>{description}</p>}
      </div>
      <div className="settings-row-control">{children}</div>
    </div>
  );
}

export default function SettingsDialog({ settings, onApply, onClose }: SettingsDialogProps) {
  const { t } = useI18n();
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [category, setCategory] = useState<CategoryId>("general");
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const focusTimer = window.setTimeout(() => searchRef.current?.focus(), 30);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredCategories = useMemo(
    () =>
      CATEGORIES.filter((item) => {
        const haystack = [
          t(item.titleKey),
          t(item.descriptionKey),
          t(item.keywordsKey),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      }),
    [normalizedQuery, t],
  );

  useEffect(() => {
    if (
      filteredCategories.length > 0 &&
      !filteredCategories.some((item) => item.id === category)
    ) {
      setCategory(filteredCategories[0].id);
    }
  }, [filteredCategories, category]);

  const selectedCategory = CATEGORIES.find((item) => item.id === category) ?? null;
  const isDirty = JSON.stringify(draft) !== JSON.stringify(settings);

  function updateDraft(patch: Partial<AppSettings>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function applyDraft() {
    if (draft.language !== settings.language) setQuery("");
    onApply(draft);
  }

  function handleOk() {
    applyDraft();
    onClose();
  }

  function renderCategoryContent() {
    if (!selectedCategory) return null;

    if (selectedCategory.id === "general") {
      return (
        <>
          <SettingRow
            label={t("settings.language.label")}
            description={t("settings.language.description")}
          >
            <div className="settings-choice-grid" role="radiogroup" aria-label={t("settings.language.label")}>
              {LANGUAGE_OPTIONS.map((option) => (
                <label
                  className={
                    "settings-choice" + (draft.language === option.value ? " is-selected" : "")
                  }
                  key={option.value}
                >
                  <input
                    type="radio"
                    name="settings-language"
                    value={option.value}
                    checked={draft.language === option.value}
                    onChange={() => updateDraft({ language: option.value })}
                  />
                  <span className="settings-choice-indicator" aria-hidden="true">
                    <span />
                  </span>
                  <strong>{t(option.labelKey)}</strong>
                </label>
              ))}
            </div>
          </SettingRow>
          <div className="settings-info-row">
            <span>{t("settings.general.startupCard")}</span>
            <strong>{t("settings.general.startupCardValue")}</strong>
          </div>
        </>
      );
    }

    if (selectedCategory.id === "appearance") {
      return (
        <>
          <div className="settings-info-row">
            <span>{t("settings.appearance.theme")}</span>
            <strong>{t("settings.appearance.themeValue")}</strong>
          </div>
          <SettingRow
            label={t("settings.appearance.density")}
            description={t("settings.appearance.densityDescription")}
          >
            <div className="density-options" role="radiogroup" aria-label={t("settings.appearance.density")}>
              {DENSITY_OPTIONS.map((option) => (
                <label
                  className={
                    "density-option" +
                    (draft.density === option.value ? " is-selected" : "")
                  }
                  key={option.value}
                >
                  <input
                    type="radio"
                    name="settings-density"
                    value={option.value}
                    checked={draft.density === option.value}
                    onChange={() => updateDraft({ density: option.value })}
                  />
                  <span
                    className={`density-preview density-preview--${option.value}`}
                    aria-hidden="true"
                  >
                    {Array.from({ length: option.bars }, (_, index) => (
                      <i key={index} />
                    ))}
                  </span>
                  <span className="density-option-copy">
                    <strong>{t(option.labelKey)}</strong>
                    <small>{t(option.descriptionKey)}</small>
                  </span>
                </label>
              ))}
            </div>
          </SettingRow>
          <div className="settings-info-row">
            <span>{t("settings.appearance.scale")}</span>
            <strong>{t("settings.appearance.scaleValue")}</strong>
          </div>
          <p className="settings-note">{t("settings.appearance.note")}</p>
        </>
      );
    }

    if (selectedCategory.id === "editor") {
      return (
        <>
          <SettingRow label={t("settings.editor.fontSize")}>
            <div className="settings-slider">
              <input
                className="range-input"
                type="range"
                min={EDITOR_FONT_SIZE.min}
                max={EDITOR_FONT_SIZE.max}
                step={EDITOR_FONT_SIZE.step}
                value={draft.editorFontSize}
                aria-label={t("settings.editor.fontSize")}
                onChange={(event) =>
                  updateDraft({
                    editorFontSize: clampEditorFontSize(Number(event.target.value)),
                  })
                }
              />
              <span>{draft.editorFontSize} px</span>
            </div>
          </SettingRow>
          <SettingRow label={t("settings.editor.lineHeight")}>
            <div className="settings-slider">
              <input
                className="range-input"
                type="range"
                min={EDITOR_LINE_HEIGHT.min}
                max={EDITOR_LINE_HEIGHT.max}
                step={EDITOR_LINE_HEIGHT.step}
                value={draft.editorLineHeight}
                aria-label={t("settings.editor.lineHeight")}
                onChange={(event) =>
                  updateDraft({
                    editorLineHeight: clampEditorLineHeight(Number(event.target.value)),
                  })
                }
              />
              <span>{draft.editorLineHeight.toFixed(1)}</span>
            </div>
          </SettingRow>

          <div className="settings-preview-block">
            <span className="editor-preview-label">{t("settings.editor.preview")}</span>
            <div
              className="editor-preview"
              aria-hidden="true"
              style={
                {
                  "--preview-font-size": `${draft.editorFontSize}px`,
                  "--preview-line-height": String(draft.editorLineHeight),
                } as CSSProperties
              }
            >
              <p>
                {t("settings.editor.previewLine1")}
                <br />
                {t("settings.editor.previewLine2")}
              </p>
            </div>
          </div>
          <p className="settings-note">{t("settings.editor.note")}</p>
        </>
      );
    }

    if (selectedCategory.id === "terminal") {
      return (
        <>
          <div className="settings-info-row">
            <span>{t("settings.terminal.shell")}</span>
            <strong>{t("settings.terminal.shellValue")}</strong>
          </div>
          <div className="settings-info-row">
            <span>{t("settings.terminal.cwd")}</span>
            <strong>{t("settings.terminal.cwdValue")}</strong>
          </div>
          <p className="settings-note">{t("settings.terminal.note")}</p>
        </>
      );
    }

    if (selectedCategory.id === "storage") {
      return (
        <>
          <div className="settings-info-row">
            <span>{t("settings.storage.markdown")}</span>
            <strong>{t("settings.storage.value")}</strong>
          </div>
          <div className="settings-info-row">
            <span>{t("settings.storage.recent")}</span>
            <strong>{t("settings.storage.value")}</strong>
          </div>
          <div className="settings-info-row">
            <span>{t("settings.storage.settings")}</span>
            <strong>{t("settings.storage.value")}</strong>
          </div>
          <p className="settings-note">{t("settings.storage.note")}</p>
        </>
      );
    }

    return (
      <>
        <div className="settings-info-row">
          <span>{APP_NAME}</span>
          <strong>{t("settings.about.version")} {APP_VERSION}</strong>
        </div>
        <div className="settings-info-row">
          <span>{t("settings.about.license")}</span>
          <strong>{t("settings.about.licenseValue")}</strong>
        </div>
        <p className="settings-note">{t("settings.about.note")}</p>
      </>
    );
  }

  return (
    <div className="settings-backdrop">
      <section
        className="settings-window"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-dialog-title"
      >
        <header className="settings-titlebar">
          <div className="settings-titlebar-copy">
            <BrandMark className="brand-mark--small" />
            <h2 id="settings-dialog-title">
              {t("settings.windowTitle", { appName: APP_NAME })}
            </h2>
          </div>
          <button
            type="button"
            className="titlebar-icon"
            onClick={onClose}
            aria-label={t("app.close")}
            title={t("app.close")}
          >
            <Icon name="close" />
          </button>
        </header>

        <div className="settings-body">
          <aside className="settings-sidebar">
            <label className="settings-search">
              <Icon name="search" />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("settings.search")}
                aria-label={t("settings.search")}
                autoComplete="off"
                spellCheck={false}
              />
            </label>

            {filteredCategories.length > 0 ? (
              <nav className="settings-categories" aria-label={t("settings.navAria")}>
                {filteredCategories.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={
                      "settings-category" + (item.id === category ? " is-active" : "")
                    }
                    onClick={() => setCategory(item.id)}
                    aria-current={item.id === category ? "page" : undefined}
                  >
                    <Icon name={item.icon} />
                    <span>{t(item.titleKey)}</span>
                  </button>
                ))}
              </nav>
            ) : (
              <div className="settings-nav-empty">
                <strong>{t("settings.noResults")}</strong>
                <p>{t("settings.noResultsHint")}</p>
              </div>
            )}
          </aside>

          <div className="settings-content">
            {selectedCategory ? (
              <section className="settings-pane" aria-labelledby="settings-pane-title">
                <header className="settings-pane-head">
                  <div className="eyebrow">{t("section.settings")}</div>
                  <h1 id="settings-pane-title">{t(selectedCategory.titleKey)}</h1>
                  <p>{t(selectedCategory.descriptionKey)}</p>
                </header>
                <div className="settings-pane-body">{renderCategoryContent()}</div>
              </section>
            ) : (
              <div className="settings-pane-empty">
                <span className="settings-pane-empty-icon">
                  <Icon name="search" />
                </span>
                <h1>{t("settings.noResults")}</h1>
                <p>{t("settings.noResultsHint")}</p>
              </div>
            )}
          </div>
        </div>

        <footer className="settings-footer">
          <button type="button" className="button button--primary" onClick={handleOk}>
            {t("app.ok")}
          </button>
          <button type="button" className="button button--secondary" onClick={onClose}>
            {t("app.cancel")}
          </button>
          <button
            type="button"
            className="button button--secondary"
            onClick={applyDraft}
            disabled={!isDirty}
          >
            {t("app.apply")}
          </button>
        </footer>
      </section>
    </div>
  );
}
