import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties } from "react";
import { createId } from "../lib/id";
import { formatRelativeTime } from "../lib/format";
import { useI18n } from "../lib/i18n";
import Icon from "./Icon";
import MarkdownPreview from "./MarkdownPreview";
import "./MarkdownWorkspace.css";

type MarkdownDocument = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

interface MarkdownWorkspaceProps {
  editorFontSize: number;
  editorLineHeight: number;
}

const STORAGE_KEY = "mashiro.workspace.markdown.v1";

function createDocument(labels: { title: string; content: string }): MarkdownDocument {
  const now = new Date().toISOString();
  return {
    id: createId("document"),
    title: labels.title,
    content: labels.content,
    createdAt: now,
    updatedAt: now,
  };
}

function readDocuments(): MarkdownDocument[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(value)) return [];

    return value.filter(
      (item): item is MarkdownDocument =>
        !!item &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        typeof item.content === "string" &&
        typeof item.createdAt === "string" &&
        typeof item.updatedAt === "string",
    );
  } catch {
    return [];
  }
}

function documentTitle(document: MarkdownDocument, fallback: string): string {
  return document.title.trim() || fallback;
}

export default function MarkdownWorkspace({
  editorFontSize,
  editorLineHeight,
}: MarkdownWorkspaceProps) {
  const { t, language } = useI18n();
  const [documents, setDocuments] = useState<MarkdownDocument[]>(readDocuments);
  const [selectedId, setSelectedId] = useState<string | null>(
    () => readDocuments()[0]?.id ?? null,
  );
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [storageError, setStorageError] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  const selected = documents.find((document) => document.id === selectedId) ?? null;
  const selectedTitle = selected
    ? documentTitle(selected, t("markdown.untitled"))
    : "";
  const normalizedSearch = search.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      documents.filter((document) =>
        (document.title + " " + document.content).toLowerCase().includes(normalizedSearch),
      ),
    [documents, normalizedSearch],
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [documents]);

  function updateSelected(patch: Partial<Pick<MarkdownDocument, "title" | "content">>) {
    if (!selectedId) return;

    setDocuments((current) =>
      current.map((document) =>
        document.id === selectedId
          ? { ...document, ...patch, updatedAt: new Date().toISOString() }
          : document,
      ),
    );
  }

  function addDocument() {
    const document = createDocument({
      title: t("markdown.untitled"),
      content: t("markdown.defaultContent"),
    });
    setDocuments((current) => [document, ...current]);
    setSelectedId(document.id);
    setMode("edit");
    setSearch("");
  }

  function deleteSelected() {
    if (!selected) return;
    if (!window.confirm(t("markdown.deleteConfirm", { title: selectedTitle }))) return;

    const remaining = documents.filter((document) => document.id !== selected.id);
    setDocuments(remaining);
    setSelectedId(remaining[0]?.id ?? null);
    setMode("edit");
  }

  function exportSelected() {
    if (!selected) return;

    const blob = new Blob([selected.content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = selectedTitle.replace(/[\\/:*?"<>|]/g, "-") + ".md";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function importDocument(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const content = await file.text();
      const title = file.name.replace(/\.md$/i, "") || t("markdown.importedDocument");
      const now = new Date().toISOString();
      const document: MarkdownDocument = {
        id: createId("document"),
        title,
        content,
        createdAt: now,
        updatedAt: now,
      };

      setDocuments((current) => [document, ...current]);
      setSelectedId(document.id);
      setMode("edit");
      setSearch("");
    } catch {
      window.alert(t("markdown.importError"));
    } finally {
      event.target.value = "";
    }
  }

  const locale = language === "zh-CN" ? "zh-CN" : "en-US";

  return (
    <section
      className="markdown-workspace"
      style={
        {
          "--editor-font-size": `${editorFontSize}px`,
          "--editor-line-height": String(editorLineHeight),
        } as CSSProperties
      }
    >
      <aside className="document-sidebar">
        <div className="document-sidebar-head">
          <div>
            <span className="module-kicker">{t("markdown.kicker")}</span>
            <h2>{t("section.markdown")}</h2>
          </div>
          <button
            type="button"
            className="new-document-button"
            onClick={addDocument}
            aria-label={t("markdown.newDocument")}
            title={t("markdown.newDocument")}
          >
            <Icon name="plus" />
          </button>
        </div>

        <label className="document-search">
          <Icon name="search" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("markdown.findDocument")}
            aria-label={t("markdown.findDocument")}
            autoComplete="off"
          />
        </label>

        <div className="document-list">
          {filtered.map((document) => (
            <button
              type="button"
              key={document.id}
              className={
                "document-list-item" + (selectedId === document.id ? " is-selected" : "")
              }
              onClick={() => {
                setSelectedId(document.id);
                setMode("edit");
              }}
            >
              <span className="document-list-icon">
                <Icon name="markdown" />
              </span>
              <span className="document-list-copy">
                <strong>{documentTitle(document, t("markdown.untitled"))}</strong>
                <small>{formatRelativeTime(document.updatedAt, language)}</small>
              </span>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="document-list-empty">
              {documents.length ? t("markdown.noMatches") : t("markdown.noDocuments")}
            </div>
          )}
        </div>

        <div className="document-sidebar-footer">
          <span className="status-dot" />
          {t(documents.length === 1 ? "markdown.countOne" : "markdown.countMany", {
            count: documents.length,
          })}
        </div>
      </aside>

      <div className="document-editor-area">
        {selected ? (
          <>
            <div className="editor-toolbar">
              <div className="editor-breadcrumb">
                <span>{t("section.markdown")}</span>
                <span className="breadcrumb-separator" aria-hidden="true">
                  /
                </span>
                <strong>{selectedTitle}</strong>
              </div>

              <div className="editor-actions">
                <div className="segmented-control" role="group" aria-label={t("markdown.editorMode")}>
                  <button
                    type="button"
                    className={"segmented-button" + (mode === "edit" ? " is-active" : "")}
                    onClick={() => setMode("edit")}
                    aria-pressed={mode === "edit"}
                  >
                    {t("markdown.edit")}
                  </button>
                  <button
                    type="button"
                    className={"segmented-button" + (mode === "preview" ? " is-active" : "")}
                    onClick={() => setMode("preview")}
                    aria-pressed={mode === "preview"}
                  >
                    {t("markdown.preview")}
                  </button>
                </div>
                <span className="toolbar-divider" />
                <button
                  type="button"
                  className="editor-action-button"
                  onClick={() => importRef.current?.click()}
                  title={t("markdown.import")}
                >
                  <Icon name="folderOpen" />
                  {t("markdown.import")}
                </button>
                <button
                  type="button"
                  className="editor-action-button"
                  onClick={exportSelected}
                  title={t("markdown.export")}
                >
                  <Icon name="arrowUpRight" />
                  {t("markdown.export")}
                </button>
                <button
                  type="button"
                  className="editor-delete-button"
                  onClick={deleteSelected}
                  title={t("markdown.deleteTitle")}
                >
                  <Icon name="trash" />
                  {t("markdown.delete")}
                </button>
              </div>
            </div>

            <div className="document-title-field">
              <input
                aria-label={t("markdown.titleAria")}
                value={selected.title}
                onChange={(event) => updateSelected({ title: event.target.value })}
                placeholder={t("markdown.untitled")}
              />
              <span>{t("markdown.saved")}</span>
            </div>

            {mode === "edit" ? (
              <textarea
                className="markdown-textarea"
                aria-label={t("markdown.sourceAria")}
                value={selected.content}
                onChange={(event) => updateSelected({ content: event.target.value })}
                spellCheck={false}
                placeholder={t("markdown.sourcePlaceholder")}
              />
            ) : (
              <div className="markdown-preview-scroll">
                <MarkdownPreview source={selected.content} />
              </div>
            )}

            <div className="editor-statusbar">
              <span>{t("section.markdown")}</span>
              <span>
                {t("markdown.characters", {
                  count: selected.content.length.toLocaleString(locale),
                })}
              </span>
              <span>{t("markdown.localStorage")}</span>
            </div>
          </>
        ) : (
          <div className="markdown-welcome">
            <span className="markdown-welcome-icon">
              <Icon name="markdown" />
            </span>
            <h2>{t("markdown.welcomeTitle")}</h2>
            <p>{t("markdown.welcomeDescription")}</p>
            <div className="markdown-welcome-actions">
              <button type="button" className="button button--primary" onClick={addDocument}>
                <Icon name="plus" />
                {t("markdown.newDocument")}
              </button>
              <button
                type="button"
                className="button button--secondary"
                onClick={() => importRef.current?.click()}
              >
                <Icon name="folderOpen" />
                {t("markdown.importFile")}
              </button>
            </div>
          </div>
        )}

        <input
          ref={importRef}
          type="file"
          accept=".md,.markdown,.txt,text/markdown,text/plain"
          hidden
          onChange={importDocument}
          aria-label={t("markdown.importAria")}
        />

        {storageError && <div className="storage-warning">{t("markdown.storageFull")}</div>}
      </div>
    </section>
  );
}
